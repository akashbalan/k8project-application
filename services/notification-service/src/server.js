// services/notification-service/src/server.js
const dotenv = require('dotenv');

const envFile =
  process.env.NODE_ENV === 'production'
    ? '.env.production'
    : '.env.development';

dotenv.config({ path: envFile });
const express = require('express');
const mongoose = require('mongoose');
// const dotenv = require('dotenv');
const { startWorker } = require('./workers/notification.worker');

// dotenv.config();

const app = express();
const PORT = process.env.PORT || 3004;
const MONGO_URI = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_CLUSTER_HOST}/${process.env.DB_NAME}?retryWrites=true&w=majority&appName=Cluster0`;

// Middleware
app.use(express.json());

// Database Connection
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Notification Service connected to MongoDB');
        // --- CRITICAL STEP: START THE WORKER AFTER DB CONNECTS ---
        startWorker(); 
    })
    .catch(err => {
        console.error('Notification Service DB connection error:', err);
        process.exit(1);
    });

// The Notification Service generally doesn't expose API routes, 
// but we add a health check.
app.get('/health', (req, res) => {
    res.status(200).send({ 
        service: 'Notification Service', 
        status: 'Operational (Worker Running)',
        db_status: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected' 
    });
});

app.listen(PORT, () => {
    console.log(`Notification Service running on port ${PORT}.`);
});