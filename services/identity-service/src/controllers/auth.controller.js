// services/identity-service/src/controllers/auth.controller.js

const userService = require('../services/user.service');

// Handles user registration request
exports.register = async (req, res) => {
    try {
        const { first_name, last_name, email, password, role } = req.body;

        // Basic input validation
        if (!first_name || !email || !password) {
            return res.status(400).json({ msg: 'Please enter all required fields: first name, email, and password.' });
        }

        // 1. Call the business logic from the service layer
        const newUser = await userService.registerUser(first_name, last_name, email, password, role);

        // 2. Respond with success
        res.status(201).json({ 
            msg: 'User registered successfully. Please log in.',
            user: {
                id: newUser.user_id,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (error) {
        // Handle specific errors from the service layer (e.g., user exists)
        if (error.message.includes('User already exists')) {
            return res.status(409).json({ msg: error.message });
        }
        console.error('Registration error:', error);
        res.status(500).json({ msg: 'Server error during registration.' });
    }
};

// Handles user login request
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ msg: 'Please provide both email and password.' });
        }
        
        // 1. Call the business logic from the service layer
        const { token, role, user_id } = await userService.loginUser(email, password);

        // 2. Respond with success (sending back the JWT token)
        res.status(200).json({ 
            msg: 'Login successful.',
            token: token,
            user: { 
                id: user_id, 
                role: role 
            }
        });

    } catch (error) {
        // Handle specific errors from the service layer (e.g., invalid credentials)
        if (error.message.includes('Invalid credentials')) {
            return res.status(401).json({ msg: error.message });
        }
        console.error('Login error:', error);
        res.status(500).json({ msg: 'Server error during login.' });
    }
};

// ... existing register and login functions ...

// Handles Organizer registration request
exports.registerOrganizer = async (req, res) => {
    try {
        const { first_name, last_name, email, password , role} = req.body;
        
        // Validation (basic)
        if (!first_name || !email || !password) {
            return res.status(400).json({ msg: 'Please enter all required fields.' });
        }

        // Call the service with the 'ORGANIZER' role
        const newOrganizer = await userService.registerUser(first_name, last_name, email, password, 'ORGANIZER');

        res.status(201).json({ 
            msg: 'Organizer registered successfully.',
            user: {
                id: newOrganizer.user_id,
                email: newOrganizer.email,
                role: newOrganizer.role
            }
        });
    } catch (error) {
        if (error.message.includes('User already exists')) {
            return res.status(409).json({ msg: error.message });
        }
        console.error('Organizer registration error:', error);
        res.status(500).json({ msg: 'Server error during organizer registration.' });
    }


};

// services/identity-service/src/controllers/auth.controller.js (Add this new export)

const jwt = require('jsonwebtoken');

// ... (Existing register, registerOrganizer, login functions) ...

// 4. Token Validation Logic (Used by other microservices)
exports.validateToken = async (req, res) => {
    // 1. Get the token from the request body (as sent by the Event Service middleware)
    const { token } = req.body; 

    if (!token) {
        return res.status(401).json({ 
            isValid: false, 
            msg: 'Token required for validation.' 
        });
    }

    try {
        // 2. Verify the token using the secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_default_secret');

        // 3. Token is valid. Return the embedded user information.
        return res.status(200).json({
            isValid: true,
            user: {
                id: decoded.user.id,
                role: decoded.user.role
            },
            msg: 'Token validated successfully.'
        });

    } catch (err) {
        // Token is invalid (expired, wrong signature, etc.)
        return res.status(401).json({
            isValid: false,
            msg: 'Invalid or expired token.',
            error: err.name // Helpful for debugging (e.g., JsonWebTokenError, TokenExpiredError)
        });
    }
};

// // Example controller function
// exports.getUserById = async (req, res) => {
//     console.log("getUserById called with ID:", req.params.id);
//     const User = require('../models/user.model');
//     try {
//         console.log("Looking for user with ID:", req.params.id);
//         const user = await User.findById(req.params.id).select('email');
//         console.log("User found:", user);
//         if (!user) return res.status(404).json({ msg: 'User not found' });
//         res.json(user);
//     } catch (err) {
//         res.status(500).json({ msg: 'Server error' });
//     }
// };

exports.getUserById = async (req, res) => {
    console.log("getUserById called with string user_id:", req.params.id);
    const User = require('../models/user.model');
    try {
        // Change findById to findOne and target the 'user_id' field
        const user = await User.findOne({ user_id: req.params.id }).select('email');
        
        console.log("User document found:", user);
        
        if (!user) {
            return res.status(404).json({ msg: 'User not found in Identity database' });
        }
        
        res.json(user);
    } catch (err) {
        console.error("Error in getUserById:", err);
        res.status(500).json({ msg: 'Server error' });
    }
};