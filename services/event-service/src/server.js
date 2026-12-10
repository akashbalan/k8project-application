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
const eventRoutes = require('./routes/event.routes'); // <-- NEW: Import the routes

const app = express();
const PORT = process.env.PORT || 3001;

// --- Middlewares ---
app.use(express.json());

connectDB();


app.get('/health', (req, res) => {
    res.status(200).send({ status: 'Event Service running' });
});
// 2. Base Routes 
// All requests forwarded by the Gateway start at the root here.
app.use('/', eventRoutes); // <-- NEW: Use the event routes at the root

// Routes (e.g., /events, /events/:id, /events/layout)
// const eventRoutes = require('./routes/event.routes');
// app.use('/api/v1/events', eventRoutes);



app.listen(PORT, () => {
    console.log(`Event Service is running on port ${PORT}`);
});