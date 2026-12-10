// services/booking-service/src/routes/booking.routes.js

const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticate } = require('../middleware/auth.middleware');

// All booking routes require authentication

// POST /create (Create a new booking)
// POST /api/v1/bookings/create (Client URL)
router.post('/create', authenticate, bookingController.createBooking);

// GET /my-bookings (List a user's own bookings)
// GET /api/v1/bookings/my-bookings (Client URL)
router.get('/my-bookings', authenticate, bookingController.getMyBookings); 

// GET /event/:eventId (Get all bookings for a specific event)
router.get('/event/:eventId', authenticate, bookingController.getEventBookings);

// POST /confirm (Internal: Called by Payment Service after successful payment)
// Note: This does not use 'authenticate' as it is a server-to-server call.
router.post('/confirm', bookingController.confirmBooking);

// GET /:id (Get booking details)
// Used by Payment Service to fetch the correct amount.
router.get('/:id', bookingController.getBookingDetails);


module.exports = router;