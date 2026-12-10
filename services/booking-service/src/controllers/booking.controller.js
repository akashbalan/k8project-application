const axios = require('axios');
const Booking = require('../models/booking.model');
const mongoose = require('mongoose');
const { publish } = require('../broker/message.broker'); //changed

// const EVENT_API_URL = process.env.EVENT_API_URL || 'http://localhost:3001';
// const IDENTITY_API_URL = process.env.IDENTITY_API_URL || 'http://localhost:3000'; //changed
const EVENT_API_URL = process.env.EVENT_API_URL
const IDENTITY_API_URL = process.env.IDENTITY_API_URL
/**
 * Creates a new booking with PENDING status, handling both STATIC and DYNAMIC event types.
 */
const createBooking = async (req, res) => {
    // req.user is available via the authenticate middleware
    const { event_id, seats, ticket_count: reqTicketCount } = req.body;
    const user_id = req.user.id;
    let requested_seats = seats || []; //changes from const to let 
    // If seats are selected (Static), count them. If not (Dynamic), use the requested count.
    const ticket_count = requested_seats.length > 0 ? requested_seats.length : (reqTicketCount || 0);

    if (!event_id) {
        return res.status(400).json({ msg: 'Missing required field: event_id.' });
    }

    try {
        // --- Step 1: Verify Event Existence, Price, and Type from Event Service ---
        const eventResponse = await axios.get(`${EVENT_API_URL}/${event_id}`);
        const event = eventResponse.data.event;

        if (!event) { return res.status(404).json({ msg: 'Event not found.' }); }
        
        const seatingType = event.seating_type;
        const ticketPrice = event.ticket_price;
        
        // --- Validation based on Seating Type ---
        if (seatingType === 'STATIC' && ticket_count === 0) {
            return res.status(400).json({ msg: 'Static seating requires specific seats to be selected.' });
        }
        if (seatingType === 'DYNAMIC' && ticket_count === 0) {
             return res.status(400).json({ msg: 'Dynamic seating requires at least one ticket count in the seats array.' });
        }

        const totalPrice = ticketPrice * ticket_count;


        // --- DYNAMIC Seating Logic (Capacity Check) ---
        if (seatingType === 'DYNAMIC') {
            
            // 1. Check Capacity: Sum confirmed/pending bookings and check against event capacity
            const totalBookedTickets = await Booking.aggregate([
                { $match: { event_id, status: { $in: ['PENDING', 'CONFIRMED'] } } },
                { $group: { _id: null, total: { $sum: '$ticket_count' } } }
            ]);
            
            const currentSold = totalBookedTickets[0] ? totalBookedTickets[0].total : 0;
            const capacityAvailable = event.capacity - currentSold;
            
            if (ticket_count > capacityAvailable) {
                 return res.status(409).json({ msg: `Insufficient capacity remaining. Available: ${capacityAvailable}.` });
            }

            // Seats array will be empty for DYNAMIC bookings
            // req.body.seats = []; 
            requested_seats = [];
        } 
        
        // --- STATIC Seating Logic (Seat Conflict Check) ---
        else if (seatingType === 'STATIC') {
            
            // 1. Check Seat Conflict: Check if any requested seat is already booked
            const existingBookings = await Booking.find({ 
                event_id: event_id, 
                status: { $in: ['PENDING', 'CONFIRMED'] },
                seats: { $in: requested_seats } // Check if ANY item in 'seats' array matches the requested seats
            });

            if (existingBookings.length > 0) {
                // Determine the exact conflicting seats for a detailed error message
                const conflictingSeats = existingBookings
                    .map(b => b.seats)
                    .flat()
                    .filter(seat => requested_seats.includes(seat));
                    
                return res.status(409).json({ msg: `The following seats are already reserved: ${[...new Set(conflictingSeats)].join(', ')}` });
            }
        }
        
        // --- Step 2: Create the PENDING Booking Record ---
        const newBooking = new Booking({
            event_id,
            user_id,
            seats: requested_seats, // Populated for STATIC, empty for DYNAMIC
            ticket_count,
            total_price: totalPrice,
            status: 'PENDING', // Awaiting payment confirmation
        });

        const booking = await newBooking.save();

        res.status(202).json({
            msg: `Booking created for ${seatingType} event. Status: PENDING. Proceed to payment.`,
            booking
        });

    } catch (error) {
        if (error.response && error.response.status === 404) {
            return res.status(404).json({ msg: 'Event not found.' });
        }
        console.error('Error creating booking:', error.message);
        res.status(500).json({ msg: 'Server error while processing booking.' });
    }
};

/**
 * Lists all confirmed bookings for the authenticated user.
 */
const getMyBookings = async (req, res) => {
    // ... (Your existing getMyBookings implementation goes here) ...
    try {
        const user_id = req.user.id;
        
        const bookings = await Booking.find({ 
            user_id, 
            status: { $in: ['PENDING', 'CONFIRMED'] }
        }).sort({ created_at: -1 });
        
        res.status(200).json({
            count: bookings.length,
            bookings
        });
        
    } catch (error) {
        console.error('Error fetching user bookings:', error);
        res.status(500).json({ msg: 'Server error while fetching bookings.' });
    }
};

/**
 * Confirms a booking. Called by Payment Service upon successful payment.
 */
const confirmBooking = async (req, res) => {
    console.log("entered1")
    const { booking_id, payment_intent_id } = req.body;
    console.log("entered2")

    if (!booking_id) {
        return res.status(400).json({ msg: 'Missing booking_id.' });
    }

    try {
        // 1. Convert string ID to Mongoose ObjectId to be safe
        console.log("entered3")
        const validId = mongoose.Types.ObjectId.isValid(booking_id) 
            ? new mongoose.Types.ObjectId(booking_id) 
            : booking_id;

        const booking = await Booking.findById(validId);
        console.log("entered4")

        if (!booking) {
            console.error(`[Confirm] Booking NOT FOUND for ID: ${booking_id}`);
            return res.status(404).json({ msg: 'Booking not found.' });
        }
        console.log("entered5")
        console.log("entered5 - Status is currently:", booking.status);

        if (booking.status === 'CONFIRMED') {
            return res.status(200).json({ msg: 'Booking is already confirmed.', booking });
        }
        console.log("entered6")

        // 2. UPDATE STATUS FIRST
        booking.status = 'CONFIRMED';
        // booking.payment_id = payment_intent_id; // Store this if you have the field
        console.log("entered7")
        await booking.save();
        console.log(`✅ Database Updated: Booking ${booking_id} is now CONFIRMED`);

        // 3. TRIGGER NOTIFICATION (Fire and Forget)
        // We do this in a separate try/catch so a 404 here doesn't roll back the DB save
        try {
            console.log("entered8")
            const eventRes = await axios.get(`${EVENT_API_URL}/${booking.event_id}`);
            const event = eventRes.data.event || eventRes.data;
            console.log("entered8.5")

            const userRes = await axios.get(`${IDENTITY_API_URL}/auth/user/${booking.user_id}`);
            console.log("entered8.7")
            const userEmail = userRes.data.email || (userRes.data.user && userRes.data.user.email);
            console.log("entered9")

            const payload = {
                bookingId: booking._id,
                userEmail: userEmail,
                eventDetails: event,
                seats: booking.seats,
                ticketCount: booking.ticket_count
            };
            console.log("entered10")
            await publish('BOOKING_CONFIRMED', payload);
            console.log("entered11")
            console.log(`✅ Notification Triggered: Booking confirmation event published for Booking ID: ${booking_id}`);
        } catch (err) {
            console.error('⚠️ DB updated, but Notification failed:', err.message);
            // We don't return an error to the user here because the payment was successful
        }

        return res.status(200).json({ msg: 'Booking confirmed successfully.', booking });

    } catch (error) {
        console.error('❌ Error during confirmBooking:', error.message);
        res.status(500).json({ msg: 'Server error while confirming booking.' });
    }
};

const getBookingDetails = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ msg: 'Booking not found.' });
        res.json(booking);
    } catch (error) {
        res.status(500).json({ msg: 'Server error.' });
    }
};

/**
 * Get all bookings for a specific event (Organizer View).
 */
const getEventBookings = async (req, res) => {
    try {
        const { eventId } = req.params;
        console.log(`Fetching bookings for event: ${eventId}`);
        // Use _id for sorting (descending) as it contains the timestamp and is always present
        const bookings = await Booking.find({ event_id: eventId }).sort({ _id: -1 });
        res.status(200).json(bookings);
    } catch (error) {
        console.error('Error fetching event bookings:', error);
        res.status(500).json({ msg: 'Server error fetching bookings', error: error.message });
    }
};

module.exports = {
    createBooking,
    getMyBookings,
    confirmBooking,
    getBookingDetails,
    getEventBookings
};