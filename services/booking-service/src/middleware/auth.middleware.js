// services/booking-service/src/middleware/auth.middleware.js

const axios = require('axios');

// Get the URL for the Identity Service from environment variables
// const IDENTITY_API_URL = process.env.IDENTITY_API_URL || 'http://localhost:3000'; 
const IDENTITY_API_URL = process.env.IDENTITY_API_URL


const authenticate = async (req, res, next) => {
    let token;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer')) {
        token = authHeader.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ msg: 'Access denied. No token provided.' });
    }

    try {
        // Call the Identity Service's validation endpoint
        const validationResponse = await axios.post(
            `${IDENTITY_API_URL}/auth/validate`, 
            { token: token } 
        );

        if (validationResponse.data.isValid === true) {
            // Attach validated user info to the request object
            req.user = validationResponse.data.user; 
            next(); 
        } else {
            return res.status(401).json({ msg: 'Access denied. Invalid token.' });
        }

    } catch (error) {
        console.error('Booking Auth Middleware Error:', error.message);
        // Handle token validation failures (e.g., token expired, not found)
        const status = error.response ? error.response.status : 500;
        const msg = error.response && error.response.data.msg ? error.response.data.msg : 'Internal server error during authentication.';

        return res.status(status).json({ msg: msg });
    }
};

module.exports = { authenticate };