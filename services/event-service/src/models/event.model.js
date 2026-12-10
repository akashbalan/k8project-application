// services/event-service/src/models/event.model.js

const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
    // Link to the Identity Service User who created the event.
    // We store this as a simple String (UUID/ObjectID equivalent) since 
    // the actual User object lives in a different database/service.
    organizer_id: {
        type: String,
        required: [true, 'Event must have an organizer ID.'],
        index: true // Index for fast lookup by organizer
    },
    title: {
        type: String,
        required: [true, 'Event title is required.'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters.']
    },
    description: {
        type: String,
        required: true,
        maxlength: [1000, 'Description cannot exceed 1000 characters.']
    },
    date: {
        type: Date,
        required: [true, 'Event date is required.']
    },
    location: {
        type: String,
        required: [true, 'Event location/venue is required.'],
        trim: true
    },
    ticket_price: {
        type: Number,
        required: [true, 'Ticket price is required.'],
        min: [0, 'Price cannot be negative.']
    },
    capacity: {
        type: Number,
        required: [true, 'Event capacity is required.'],
        min: [1, 'Capacity must be at least 1.']
    },
    // Simple placeholder for available tickets (can be updated by the Booking Service later)
    tickets_available: {
        type: Number,
        default: 0
    },
    created_at: {
        type: Date,
        default: Date.now
    },
    // NEW FIELD: Seating type decision
    seating_type: {
        type: String,
        enum: ['STATIC', 'DYNAMIC'], // STATIC = assigned seats (e.g., A1, B2), DYNAMIC = capacity (e.g., General Admission)
        required: [true, 'Seating type is required.'],
        default: 'DYNAMIC' 
    },
    
    // NEW FIELD: Used only for STATIC seating
    seating_map: {
        type: Object, // Stores the full layout (e.g., { "A1": "AVAILABLE", "A2": "AVAILABLE", ... })
        default: {} 
    }
});

// Set tickets_available to match capacity before saving
EventSchema.pre('save', function(next) {
    if (this.isNew) {
        this.tickets_available = this.capacity;
    }
    next();
});

const Event = mongoose.model('Event', EventSchema);

module.exports = Event;