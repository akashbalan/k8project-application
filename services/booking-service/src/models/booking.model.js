const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    event_id: {
        type: String,
        required: [true, 'Booking must be linked to an event.'],
        index: true 
    },
    user_id: {
        type: String,
        required: [true, 'Booking must be linked to a user.'],
        index: true 
    },
    // Used for STATIC seating (e.g., ['A1', 'A2', 'B5']). Empty for DYNAMIC.
    seats: {
        type: [String], 
        default: []
    },
    ticket_count: {
        type: Number,
        required: true,
        min: [1, 'Must book at least one ticket.']
    },
    total_price: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'FAILED'],
        default: 'PENDING'
    },
    payment_intent_id: { 
        type: String,
        default: null
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

const Booking = mongoose.model('Booking', BookingSchema);

module.exports = Booking;