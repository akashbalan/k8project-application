const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
    // Link to the booking in the Booking Service
    booking_id: {
        type: String,
        required: true,
        unique: true
    },
    // The amount processed (stored as a float/double)
    amount: {
        type: Number,
        required: true
    },
    // The initial ID received from Cashfree when the order was created (cf_order_id)
    cashfree_order_id: {
        type: String,
        required: true,
        unique: true 
    },
    // The final ID received from Cashfree after the payment is successfully completed (cf_payment_id)
    // cashfree_payment_id: {
    //     type: String,
    //     required: false, // Optional initially, filled upon success
    //     unique: true
    // },
    cashfree_payment_id: {
        type: String,
        // required: false, // Optional initially, filled upon success
        default: null
    },
    // Status of the payment itself (e.g., succeeded, failed, pending)
    status: {
        type: String,
        enum: ['succeeded', 'failed', 'pending'],
        default: 'pending'
    },
    // Optional: Raw data from Cashfree for auditing purposes
    raw_response: {
        type: Object
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Payment', PaymentSchema);