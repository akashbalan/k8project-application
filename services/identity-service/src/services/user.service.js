// services/identity-service/src/services/user.service.js

const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. User Registration Logic
exports.registerUser = async (first_name, last_name, email, password, role = 'ATTENDEE') => {
    try {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new Error('User already exists with this email.');
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        // Create the new user
        const newUser = new User({
            first_name: first_name,
            last_name: last_name,
            email,
            password_hash,
            role,
        });

        await newUser.save();
        
        // Return only essential info (excluding hash)
        return { 
            user_id: newUser.user_id, 
            email: newUser.email, 
            role: newUser.role 
        };

    } catch (error) {
        // Log error and re-throw
        console.error('Error registering user:', error);
        throw error;
    }
};

// 2. User Login Logic
exports.loginUser = async (email, password) => {
    const user = await User.findOne({ email });
    if (!user) {
        throw new Error('Invalid credentials.');
    }

    // Compare stored hash with provided password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
        throw new Error('Invalid credentials.');
    }

    // Generate JWT Token
    const payload = {
        user: {
            id: user.user_id,
            role: user.role,
        }
    };

    // Note: JWT_SECRET must be set in your .env
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'your_default_secret', { expiresIn: '1h' });

    return { token, role: user.role, user_id: user.user_id };
};