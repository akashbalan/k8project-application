// services/identity-service/src/models/user.model.js

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    // MongoDB generates the default _id field (ObjectId)
    
    // We explicitly define a UUID field for cross-service referencing (Optional but good practice)
    user_id: {
        type: String,
        required: true,
        unique: true,
        default: () => new mongoose.Types.UUID().toString().replace(/-/g, '')
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
    },
    password_hash: {
        type: String,
        required: true,
    },
    first_name: {
        type: String,
        required: true,
    },
    last_name: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['ATTENDEE', 'ORGANIZER'],
        default: 'ATTENDEE',
    },
    is_active: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true, // Creates createdAt and updatedAt fields
});

module.exports = mongoose.model('User', UserSchema);