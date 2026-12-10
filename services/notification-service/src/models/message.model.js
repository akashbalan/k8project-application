// services/notification-service/src/models/message.model.js
const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    event_type: {
        type: String,
        required: true,
        enum: ['BOOKING_CONFIRMED', 'EVENT_REMINDER', 'PASSWORD_RESET', 'BOOKING_CANCELED']
    },
    entity_id: { // Booking ID, User ID, etc.
        type: String,
        required: true,
    },
    recipient: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['SENT', 'FAILED', 'PENDING'],
        default: 'PENDING'
    },
    channel: {
        type: String,
        enum: ['email', 'sms'],
        required: true
    },
    error_message: {
        type: String,
        required: false
    }
}, {
    timestamps: true
});

MessageSchema.index({ event_type: 1, entity_id: 1 }, { unique: true });

module.exports = mongoose.model('Message', MessageSchema);