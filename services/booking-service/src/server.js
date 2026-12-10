const dotenv = require('dotenv');

const envFile =
  process.env.NODE_ENV === 'production'
    ? '.env.production'
    : '.env.development';

dotenv.config({ path: envFile });
const express = require('express');
const mongoose = require('mongoose');
// require('dotenv').config();

// Configuration Imports
const connectDB = require('./config/database');
// const bookingRoutes = require('./routes/booking.routes'); // Will be added later
const bookingRoutes = require('./routes/booking.routes'); // <-- NEW: Import the routes
const app = express();
const PORT = process.env.PORT || 3002;

// --- Middlewares ---
app.use(express.json()); // Body parser for JSON requests

// 1. Database Connection
connectDB();

app.get('/dbhealth', (req, res) => {
    // Simple check: Mongoose connection status
    const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';
    res.status(200).send({ 
        service: 'Booking Service', 
        status: 'Operational', 
        dbStatus: dbStatus 
    });
});
// Routes (e.g., /bookings/reserve, /bookings/confirm)
// const bookingRoutes = require('./routes/booking.routes');
// app.use('/api/v1/bookings', bookingRoutes);

app.get('/health', (req, res) => {
    res.status(200).send({ status: 'Booking Service running' });
});

app.use('/', bookingRoutes); // <-- NEW: Use the booking routes at the root

app.listen(PORT, () => {
    console.log(`Booking Service is running on port ${PORT}`);
});