// services/payment-service/src/routes/payment.routes.js (UPDATED)

const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { authenticate } = require('../middleware/auth.middleware'); 

// 1. Route to initiate the transaction: Creates a Cashfree Order (protected)
router.post('/create-order', authenticate, paymentController.createCashfreeOrder); 

// 2. Route used by Cashfree (via redirect) or by client to check final status
router.get('/cashfree-return', paymentController.verifyPaymentStatus); // Public GET route for redirect
router.post('/verify-status', paymentController.verifyPaymentStatus); // Optional: Manual POST status check

module.exports = router;