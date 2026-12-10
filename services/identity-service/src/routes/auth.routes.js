// services/identity-service/src/routes/auth.routes.js

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

// POST /api/v1/identity/register
router.post('/register', authController.register);

// POST /api/v1/identity/organizer/register (For ORGANIZER)
router.post('/organizer/register', authController.registerOrganizer); // <-- NEW ROUTE

// POST /api/v1/identity/login
router.post('/login', authController.login);

router.post('/auth/validate', authController.validateToken); // <--- ADD THIS LINE

router.get('/auth/user/:id', authController.getUserById);

module.exports = router;