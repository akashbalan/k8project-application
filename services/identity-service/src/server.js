const dotenv = require('dotenv');

const envFile =
  process.env.NODE_ENV === 'production'
    ? '.env.production'
    : '.env.development';

dotenv.config({ path: envFile });
const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/database'); // Use the Mongoose connector
const authRoutes = require('./routes/auth.routes'); // <-- Import the new routes
// require('dotenv').config();
const app = express();
const PORT = process.env.PORT ||3000;

app.use(express.json());

// 1. Database Connection
connectDB();

// Routes (e.g., /auth/register, /auth/login, /auth/validate)
// const authRoutes = require('./routes/auth.routes');
// app.use('/api/v1/identity', authRoutes);

// app.use('/api/v1/identity', authRoutes); // <-- All authentication routes will start with this prefix

app.get('/health', (req, res) => {
    res.status(200).send({ status: 'Identity Service running' });
});


app.use('/', authRoutes); // <-- CHANGE: Removed the prefix here

app.get('/dbhealth', (req, res) => {
    // Simple check: Mongoose connection status
    const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';
    res.status(200).send({ status: 'Identity Service running', dbStatus: dbStatus });
});



app.listen(PORT, () => {
    console.log(`Identity Service is running on port ${PORT}`);
});
