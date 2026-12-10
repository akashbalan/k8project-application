const dotenv = require('dotenv');

const envFile =
  process.env.NODE_ENV === 'production'
    ? '.env.production'
    : '.env.development';

dotenv.config({ path: envFile });
// require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/database'); // Use the Mongoose connector
const paymentRoutes = require('./routes/payment.routes');
const app = express();
const PORT = process.env.PORT ||3003;

app.use(express.json());

// 1. Database Connection
connectDB();

// Routes (e.g., /payments/checkout, /payments/webhook)

app.use('/payments', paymentRoutes); // API routes starting with /payments

app.get('/health', (req, res) => {
    res.status(200).send({ status: 'Payment Service running' });
});
app.get('/dbhealth', (req, res) => {
    // Simple check: Mongoose connection status
    const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';
    res.status(200).send({ status: 'payment Service running', dbStatus: dbStatus });
});



app.listen(PORT, () => {
    console.log(`Payment Service is running on port ${PORT}`);
    console.log(`- BOOKING_API_URL: ${process.env.BOOKING_API_URL || 'MISSING'}`);
    console.log(`- IDENTITY_API_URL: ${process.env.IDENTITY_API_URL || 'MISSING'}`);
});