// services/notification-service/src/workers/notification.worker.js

require('dotenv').config(); // Ensure env vars are loaded if worker runs standalone
const nodemailer = require('nodemailer');
const Message = require('../models/message.model');
const { BOOKING_CHANNEL, subscribe } = require('../broker/message.broker');

// --- Nodemailer Setup ---
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

/**
 * Sends a confirmation email for a confirmed booking.
 * @param {object} payload - Booking confirmation data.
 */
const sendBookingConfirmation = async (payload) => {
    const { bookingId, userEmail, eventDetails, seats, ticketCount } = payload;
    
    // Check for existing message to prevent duplicates (using the unique index)
    try {
        await Message.create({
            event_type: 'BOOKING_CONFIRMED',
            entity_id: bookingId,
            recipient: userEmail,
            channel: 'email',
            status: 'PENDING'
        });
    } catch (e) {
        // If the unique index throws an error, it means we already sent it.
        if (e.code === 11000) {
            console.warn(`[Worker] Duplicate confirmation for Booking ID: ${bookingId}. Skipping email.`);
            return;
        }
        throw e;
    }
    
    // --- Compose Email ---
    const emailBody = `
        <h1>Booking Confirmed!</h1>
        <p>Dear Customer,</p>
        <p>Your booking for the event **${eventDetails.title}** has been confirmed.</p>
        <p><strong>Booking ID:</strong> ${bookingId}</p>
        <p><strong>Event Date:</strong> ${new Date(eventDetails.date).toDateString()}</p>
        <p><strong>Location:</strong> ${eventDetails.location}</p>
        <p><strong>Tickets:</strong> ${ticketCount} (${seats.length > 0 ? seats.join(', ') : 'General Admission'})</p>
        <p>Thank you for your purchase!</p>
    `;

    try {
        await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: userEmail,
            subject: `Confirmation: Your Tickets for ${eventDetails.title}`,
            html: emailBody,
        });

        // Update audit log status
        await Message.updateOne({ entity_id: bookingId }, { status: 'SENT' });
        console.log(`[Worker] Sent confirmation email for Booking ID: ${bookingId} to ${userEmail}`);

    } catch (error) {
        console.error(`[Worker] FAILED to send email for Booking ID ${bookingId}:`, error);
        await Message.updateOne({ entity_id: bookingId }, { status: 'FAILED', error_message: error.message });
    }
};

/**
 * Main function to start the message worker.
 */
const startWorker = () => {
    console.log(`[Worker] Notification Worker started. Listening on channel: ${BOOKING_CHANNEL}`);
    
    // Subscribe to the channel defined in the broker
    subscribe((message) => {
        const { type, payload } = message;
        
        if (type === 'BOOKING_CONFIRMED') {
            sendBookingConfirmation(payload);
        }
        // Add more logic here for other types like 'BOOKING_CANCELED'
    });
};

module.exports = {
    startWorker
};