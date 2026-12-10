// services/identity-service/src/config/database.js (Updated for Secure MongoDB Atlas Connection)

const mongoose = require('mongoose');
require('dotenv').config();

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
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Atlas connection established successfully.');
    } catch (error) {
        console.error('Unable to connect to the database:', error.message);
        // Exit process if connection fails
        process.exit(1); 
    }
};

module.exports = connectDB;