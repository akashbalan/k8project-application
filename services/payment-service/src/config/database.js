// services/event-service/src/config/database.js

const mongoose = require('mongoose');

// The MONGO_URI is loaded from the .env file
// const MONGO_URI = process.env.MONGO_URI;

/**
 * Connects the Event Service to the MongoDB database.
 */
const connectDB = async () => {
    
    // Check if the secure, separate variables are available
    if (!process.env.DB_USER || !process.env.DB_PASSWORD || !process.env.DB_CLUSTER_HOST) {
        console.error('CRITICAL: MongoDB connection variables (DB_USER, DB_PASSWORD, DB_CLUSTER_HOST) are missing in .env');
        process.exit(1); 
    }
    
    // Construct the secure MONGO_URI using process.env variables
    // This is safer than setting the full string directly in the .env file.
    const MONGO_URI = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_CLUSTER_HOST}/${process.env.DB_NAME}?retryWrites=true&w=majority&appName=${process.env.DB_APPNAME || 'Cluster0'}`;


    try {
        const conn = await mongoose.connect(MONGO_URI);

        console.log(`payment Service: MongoDB Connected to: ${conn.connection.host}`);
    } catch (err) {
        console.error(`payment Service: MongoDB Connection Error: ${err.message}`);
        // Exit process with failure
        process.exit(1);
    }
};

module.exports = connectDB;