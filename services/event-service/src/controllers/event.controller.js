// services/event-service/src/controllers/event.controller.js

const Event = require('../models/event.model');

// --- 1. Create Event (Protected - Organizer Only) ---
const createEvent = async (req, res) => {
    // Check if the user is an organizer (safety check)
    if (!req.user || req.user.role.toLowerCase()  !== 'organizer') {
        return res.status(403).json({ msg: 'Forbidden. Only organizers can create events.' });
    }

    try {
        // Destructure fields, including the new seating fields
        const { 
            seating_type, 
            capacity, 
            seating_map, // Client can optionally send a seating map
            ...rest 
        } = req.body;
        
        // Default to DYNAMIC if not provided
        const final_seating_type = seating_type || 'DYNAMIC';
        let final_seating_map = {};

        // Conditional logic for STATIC seating
        if (final_seating_type === 'STATIC') {
            // Static seating requires a seating map definition
            if (!seating_map || typeof seating_map !== 'object' || Object.keys(seating_map).length === 0) {
                 return res.status(400).json({ msg: 'Static seating requires a non-empty seating map definition.' });
            }
            final_seating_map = seating_map;
            
            // For STATIC seating, capacity should match the total number of defined seats
            // (Optional: You might enforce this or let the organizer decide the total capacity)
            // If enforcing: capacity = Object.keys(seating_map).length;
        }

        // Create the new event object
        const newEvent = new Event({
            ...rest,
            seating_type: final_seating_type,
            capacity,
            seating_map: final_seating_map, // Include the map (empty for DYNAMIC, populated for STATIC)
            organizer_id: req.user.id // Use the validated user ID from the middleware
        });

        const event = await newEvent.save();
        
        // Respond with 201 Created and the new event data
        res.status(201).json({ 
            msg: `Event created successfully. Seating Type: ${final_seating_type}`,
            event
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ msg: 'Validation failed.', errors: messages });
        }
        console.error('Error creating event:', error);
        res.status(500).json({ msg: 'Server error while creating event.' });
    }
};

// // --- 1. Create Event (Protected - Organizer Only) ---
// const createEvent = async (req, res) => {
//     // Check if the user is an organizer (already done by the middleware, but good to be explicit)
//     if (!req.user || req.user.role !== 'organizer') {
//         // This is a safety check, middleware should handle 403
//         return res.status(403).json({ msg: 'Forbidden. Only organizers can create events.' });
//     }
    
//     try {
//         // The organizer_id comes from the validated JWT token
//         const newEvent = new Event({
//             ...req.body,
//             organizer_id: req.user.id // Use the validated user ID from the middleware
//         });

//         const event = await newEvent.save();
        
//         // Respond with 201 Created and the new event data
//         res.status(201).json({ 
//             msg: 'Event created successfully.',
//             event
//         });

//     } catch (error) {
//         if (error.name === 'ValidationError') {
//             const messages = Object.values(error.errors).map(val => val.message);
//             return res.status(400).json({ msg: 'Validation failed.', errors: messages });
//         }
//         console.error('Error creating event:', error);
//         res.status(500).json({ msg: 'Server error while creating event.' });
//     }
// };

// --- 2. List All Events (Public) ---
const listEvents = async (req, res) => {
    try {
        const { search } = req.query;
        let query = {};

        // If search term exists, filter by title or location (case-insensitive)
        if (search) {
            query = {
                $or: [
                    { title: { $regex: search, $options: 'i' } },
                    { location: { $regex: search, $options: 'i' } }
                ]
            };
        }

        // Fetch all events, sorting by date
        const events = await Event.find(query).sort({ date: 1 });

        res.status(200).json({
            count: events.length,
            events
        });

    } catch (error) {
        console.error('Error listing events:', error);
        res.status(500).json({ msg: 'Server error while fetching events.' });
    }
};

// --- 3. Get Event Details (Public) ---
const getEventDetails = async (req, res) => {
    try {
        const eventId = req.params.id;
        
        const event = await Event.findById(eventId);
        
        if (!event) {
            return res.status(404).json({ msg: 'Event not found.' });
        }
        
        res.status(200).json({ event });
        
    } catch (error) {
        // Handle case where the ID format is invalid (e.g., not a valid MongoDB ObjectID)
        if (error.kind === 'ObjectId') {
             return res.status(404).json({ msg: 'Event not found.' });
        }
        console.error('Error fetching event details:', error);
        res.status(500).json({ msg: 'Server error while fetching event details.' });
    }
};

// --- 4. Get Organizer's Events (Protected) ---
const getOrganizerEvents = async (req, res) => {
    try {
        // req.user.id comes from the authenticate middleware
        const events = await Event.find({ organizer_id: req.user.id }).sort({ date: 1 });
        
        res.status(200).json({
            count: events.length,
            events
        });
    } catch (error) {
        console.error('Error fetching organizer events:', error);
        res.status(500).json({ msg: 'Server error.' });
    }
};

// --- 5. Delete Event (Protected - Organizer Only) ---
const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({ msg: 'Event not found' });
        }

        // Ensure the user deleting the event is the one who created it
        if (event.organizer_id !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized to delete this event' });
        }

        await Event.findByIdAndDelete(req.params.id);

        res.status(200).json({ msg: 'Event removed' });
    } catch (error) {
        console.error('Error deleting event:', error);
        res.status(500).json({ msg: 'Server error' });
    }
};


module.exports = {
    createEvent,
    listEvents,
    getEventDetails,
    getOrganizerEvents,
    deleteEvent
};