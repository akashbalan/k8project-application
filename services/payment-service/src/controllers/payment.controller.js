// services/payment-service/src/controllers/payment.controller.js (UPDATED for Cashfree)
const { Cashfree } = require('cashfree-pg');

const axios = require('axios');
const crypto = require('crypto');
const Payment = require('../models/payment.model');
// The official Cashfree SDK is used for cleaner API calls
// const { Cashfree } = require('cashfree-sdk'); 
// const { Cashfree } = require('cashfree-pg');


// Base URL depends on the environment
const CASHFREE_BASE_URL = process.env.CASHFREE_ENV === 'PROD' 
    ? 'https://api.cashfree.com/pg' 
    : 'https://sandbox.cashfree.com/pg';

const BOOKING_API_URL = process.env.BOOKING_API_URL;
// const PAYMENT_RETURN_BASE_URL =
//   process.env.PAYMENT_RETURN_BASE_URL || 'http://localhost:8080/api/v1/payments';
const PAYMENT_RETURN_BASE_URL =process.env.PAYMENT_RETURN_BASE_URL ;
// const FRONTEND_BASE_URL =
//   process.env.FRONTEND_BASE_URL || 'http://localhost:5173';
const FRONTEND_BASE_URL =process.env.FRONTEND_BASE_URL ;

// const initializeCashfree = () => {
//     Cashfree.XClientId = process.env.CASHFREE_APP_ID;
//     Cashfree.XClientSecret = process.env.CASHFREE_SECRET_KEY;
//     Cashfree.XEnvironment = process.env.CASHFREE_ENV === 'PROD' ? 'PRODUCTION' : 'SANDBOX';
// };
// Cashfree.PGConfig = {
//   appId: process.env.CASHFREE_APP_ID,
//   secretKey: process.env.CASHFREE_SECRET_KEY,
//   environment:
//     process.env.CASHFREE_ENV === 'PROD'
//       ? 'PRODUCTION'
//       : 'SANDBOX'
// };
// console.log('Cashfree PG loaded:', !!Cashfree.PG);

Cashfree.XClientId = process.env.CASHFREE_APP_ID;
Cashfree.XClientSecret = process.env.CASHFREE_SECRET_KEY;
// Cashfree.XEnvironment = process.env.CASHFREE_ENV === 'PROD' 
//     ? "PRODUCTION" 
//     : "SANDBOX";
Cashfree.XEnvironment = process.env.CASHFREE_ENV === 'PROD' 
    ? Cashfree.Environment.PRODUCTION 
    : Cashfree.Environment.SANDBOX;
/**
 * 1. Creates a Cashfree Order ID for a pending booking.
 */
const createCashfreeOrder = async (req, res) => {
    // initializeCashfree();

    // Check for API keys
    if (!Cashfree.XClientId || !Cashfree.XClientSecret) {
        return res.status(500).json({ msg: 'Cashfree API keys are missing in server configuration.' });
    }

    // REMOVED 'amount' from req.body. We do not trust the client.
    const { booking_id, currency = 'INR', customer_phone } = req.body;
    
    // Safety check: Ensure user is authenticated
    if (!req.user) {
        return res.status(401).json({ msg: 'User not authenticated.' });
    }

    const user_id = req.user.id;
    const user_email = req.user.email; // Assuming email is available on req.user
    // Use phone from body, or fallback to user object if it exists
    const rawPhone = customer_phone || req.user.phone;

    if (!booking_id || !rawPhone) {
        return res.status(400).json({ msg: 'Missing required fields: booking_id or customer_phone.' });
    }

    // Sanitize phone: remove non-digits to prevent Cashfree errors
    const phone = String(rawPhone).replace(/\D/g, '');
    
    let amountStr;
    let amount;

    try {
        // --- Step 0: Fetch Booking Details from Booking Service (Source of Truth) ---
        const bookingResponse = await axios.get(`${BOOKING_API_URL}/${booking_id}`);
        const booking = bookingResponse.data;

        // Security Check: Ensure the user paying is the one who made the booking
        if (booking.user_id !== user_id) {
            return res.status(403).json({ msg: 'Unauthorized: You can only pay for your own bookings.' });
        }

        amount = booking.total_price;
        amountStr = parseFloat(amount).toFixed(2);

    } catch (error) {
        console.error('Error fetching booking details:', error.message);
        return res.status(400).json({ msg: 'Invalid booking ID or Booking Service unavailable.' });
    }
    
    // Generate a unique order ID for Cashfree (using booking ID prefix)
    const cf_order_id = `ORDER_${booking_id.toUpperCase()}_${Date.now()}`;

    try {
        // --- Step 1: Create Cashfree Order using the SDK ---
        const orderData = {
            order_id: cf_order_id,
            order_amount: amountStr,
            order_currency: currency,
            customer_details: {
                customer_id: user_id.toString(), // Ensure it is a string
                customer_email: user_email || 'guest@example.com',
                customer_phone: phone
            },
            // The URL Cashfree will redirect the client to after payment
            // order_meta: {
            //     return_url: `http://localhost:8080/api/v1/payments/cashfree-return?order_id=${cf_order_id}`
            // },
            order_meta: {
                return_url: `${PAYMENT_RETURN_BASE_URL}/cashfree-return?order_id=${cf_order_id}`
            },
            // Store booking ID for internal reconciliation
            order_tags: {
                booking_id: booking_id 
            }
        };

        // const response = await Cashfree.PG.Order.create(orderData);
        // const response = await Cashfree.PGCreateOrder(orderData);
        // const response = await Cashfree.PGFetchCreateOrder("2023-08-01",orderData);
        const response = await Cashfree.PGCreateOrder("2023-08-01", orderData);

        const order = response.data;
        
        if (response.status !== 200 || !order || !order.cf_order_id) {
            console.error('Cashfree Order Creation Failed:', order ? order.message : 'No response data');
            return res.status(500).json({ msg: 'Cashfree order creation failed.', details: order ? order.message : 'Unknown error' });
        }

        // --- Step 2: Record PENDING Order in Payment Service DB ---
        // Use findOneAndUpdate to handle retries (prevents E11000 duplicate key error)
        await Payment.findOneAndUpdate(
            { booking_id: booking_id },
            {
                amount: amount,
                cashfree_order_id: order.cf_order_id,
                status: 'pending'
            },
            { upsert: true, new: true }
        );

        // --- Step 3: Send back the necessary details for client payment ---
        res.status(201).json({
            msg: 'Cashfree Order created. Proceed to payment gateway.',
            order_id: order.order_id,
            cf_order_id: order.cf_order_id,
            payment_session_id: order.payment_session_id, // Key for client SDK integration
            amount: amountStr
        });

    } catch (error) {
        console.error('Error creating Cashfree Order:', error.response ? error.response.data : error.message);
        res.status(500).json({ 
            msg: 'Server error during Cashfree order creation.',
            details: error.response ? error.response.data : error.message 
        });
    }
};

/**
 * 2. Final verification using Cashfree's Order Status API.
 * This is typically triggered by a webhook or a redirect URL call.
 */
const verifyPaymentStatus = async (req, res) => {
    // Safely access req.body in case it is undefined (e.g. GET request without body parser)
    const order_id = (req.body && req.body.order_id) || req.query.order_id; 

    if (!order_id) {
        return res.status(400).json({ msg: 'Missing order_id for verification.' });
    }
    
    try {
        // Fetch order details
        const response = await Cashfree.PGFetchOrder("2023-08-01", order_id);    

        // Log this to your terminal to see the EXACT structure if it fails again
        // console.log("Cashfree Response Data:", response.data);

        const orderDetails = response.data;

        if (!orderDetails) {
            return res.status(404).json({ msg: 'Order details not found in Cashfree response.' });
        }

        const paymentStatus = orderDetails.order_status;
        const booking_id = orderDetails.order_tags ? orderDetails.order_tags.booking_id : null; 
        const cf_order_id = orderDetails.cf_order_id; // Internal Cashfree ID stored in DB

        if (paymentStatus === 'PAID') {
            // UPDATED: In v4, the unique Cashfree reference is usually 'cf_order_id' 
            // but we must check if it exists first.
            const transactionId = orderDetails.cf_payment_id || cf_order_id;

            await Payment.findOneAndUpdate(
                { cashfree_order_id: cf_order_id },
                { 
                    status: 'succeeded',
                    transaction_id: transactionId 
                }
            );

            // Notify Booking Service
            if (booking_id) {
                try {
                    await axios.post(`${BOOKING_API_URL}/confirm`, {
                        booking_id: booking_id,
                        payment_intent_id: transactionId
                    });
                } catch (err) {
                    console.error(`Booking confirm failed for ${booking_id}:`, err.message);
                }
            }
            // 🔴 THIS WAS MISSING
            // if (req.query.order_id) {
            //     return res.redirect(
            //         `http://localhost:5173/payment/verify?order_id=${order_id}`
            //     );
            // }
            if (req.query.order_id) {
                return res.redirect(
                     `${FRONTEND_BASE_URL}/payment/verify?order_id=${order_id}`
                );
            }
            return res.status(200).json({ 
                msg: 'Payment successful and booking confirmed.', 
                status: 'PAID',
                order_id: order_id 
            });

        } else {
            await Payment.findOneAndUpdate({ cashfree_order_id: cf_order_id }, { status: 'failed' });
            return res.status(200).json({ 
                msg: `Payment status is ${paymentStatus}`, 
                status: paymentStatus 
            });
        }

    } catch (error) {
        console.error('Cashfree Verification Error:', error.response ? error.response.data : error.message);
        res.status(500).json({ msg: 'Server error during verification.' });
    }
};



module.exports = {
    createCashfreeOrder,
    verifyPaymentStatus
};