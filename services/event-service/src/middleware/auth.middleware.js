// services/event-service/src/middleware/auth.middleware.js

const axios = require('axios');

// Get the URL for the Identity Service from environment variables
// This should be the same as the one defined in your API Gateway's .env file: http://localhost:3000
// const IDENTITY_API_URL = process.env.IDENTITY_API_URL || 'http://localhost:3000'; 
const IDENTITY_API_URL = process.env.IDENTITY_API_URL

// NOTE: We need to make sure this variable is loaded, so we'll need to define it in event-service/.env

const authenticate = async (req, res, next) => {
    // 1. Get token from headers
    let token;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer')) {
        // Token is usually sent as: "Bearer <token>"
        token = authHeader.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ msg: 'Access denied. No token provided.' });
    }

    try {
        // 2. Call the Identity Service's validation endpoint
        // This is a direct inter-service call, bypassing the API Gateway
        const validationResponse = await axios.post(
            `${IDENTITY_API_URL}/auth/validate`, 
            { token: token } // Send the token in the body for validation
        );

        // Check if the Identity Service returned a valid user object
        if (validationResponse.data.isValid === true) {
            // 3. Attach validated user info to the request object
            // This information will be used by the controller (e.g., to get the organizer_id)
            req.user = validationResponse.data.user; 
            next(); // Move to the next middleware or controller
        } else {
            return res.status(401).json({ msg: 'Access denied. Invalid token.' });
        }

    } catch (error) {
        // Check for specific error status from the Identity Service (e.g., 401)
        if (error.response && error.response.status === 401) {
             return res.status(401).json({ msg: 'Access denied. Token validation failed.' });
        }
        
        console.error('Authentication Middleware Error:', error.message);
        return res.status(500).json({ msg: 'Internal server error during authentication.' });
    }
};

/**
 * Authorization Middleware: Ensures the user has the 'organizer' role.
 * Must be used AFTER the authenticate middleware.
 */
const authorizeOrganizer = (req, res, next) => {
    console.log('ROLE FROM TOKEN:', req.user.role); 
    // req.user is available thanks to the 'authenticate' middleware
    if (req.user && req.user.role && req.user.role.toLowerCase() === 'organizer') {
        next();
    } else {
        return res.status(403).json({ msg: 'Forbidden. Only organizers can perform this action.' });
    }
};

module.exports = { authenticate, authorizeOrganizer };