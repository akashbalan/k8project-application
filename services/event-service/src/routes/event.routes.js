// services/event-service/src/routes/event.routes.js

const express = require('express');
const router = express.Router();
const eventController = require('../controllers/event.controller');
const { authenticate, authorizeOrganizer } = require('../middleware/auth.middleware');

// --- PUBLIC ROUTES (No Token Required) ---

// GET /list (Gateway routes this to /list, which is equivalent to /)
// GET /api/v1/events/list (Client URL) -> http://localhost:3001/list
router.get('/list', eventController.listEvents); 

// --- PROTECTED ROUTES (Organizer) ---
// IMPORTANT: Place this BEFORE /:id so "organizer" isn't treated as an ID
router.get('/organizer/my-events', authenticate, authorizeOrganizer, eventController.getOrganizerEvents);

// GET /:id
// GET /api/v1/events/:id (Client URL) -> http://localhost:3001/:id
router.get('/:id', eventController.getEventDetails);


// --- PROTECTED ROUTES (Requires Organizer Role) ---

// POST /create
// POST /api/v1/events/create (Client URL) -> http://localhost:3001/create
router.post('/create', authenticate, authorizeOrganizer, eventController.createEvent);

// DELETE /:id
router.delete('/:id', authenticate, authorizeOrganizer, eventController.deleteEvent);

module.exports = router;