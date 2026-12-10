// services/api-gateway/src/server.js
const dotenv = require('dotenv');

const envFile =
  process.env.NODE_ENV === 'production'
    ? '.env.production'
    : '.env.development';

dotenv.config({ path: envFile });
const express = require('express');
const cors = require('cors'); // <--- Import cors

const proxy = require('express-http-proxy');
// require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

// Allow requests from your frontend
app.use(cors({
    // origin: 'http://localhost:5173',
    origin: process.env.CORS_URL, // Your frontend URL (Vite default)
    credentials: true // Allow cookies/headers if needed
}));

app.use(express.json());

// --- Define Service Target URLs ---
const IDENTITY_URL = process.env.IDENTITY_API_URL; // http://localhost:3000
const EVENT_URL = process.env.EVENT_API_URL;       // http://localhost:3001
const BOOKING_URL = process.env.BOOKING_API_URL; // <-- NEW URL DEFINITION
const PAYMENT_URL = process.env.PAYMENT_API_URL;
const NOTIFICATION_URL = process.env.NOTIFICATION_API_URL;
// ----------------------------------------------------
// ROUTING RULES
// ----------------------------------------------------

// 1. IDENTITY SERVICE ROUTING (Handles authentication: login, register, organizer register)
// Prefix: /api/v1/identity
app.use('/api/v1/identity', proxy(IDENTITY_URL, {
    // This function resolves the path. It takes the full original URL path 
    // (e.g., /api/v1/identity/login) and removes the prefix, 
    // so the Identity Service only sees /login.
    proxyReqPathResolver: (req) => req.originalUrl.replace('/api/v1/identity', ''),
    
    // Optional: Add logging to see where traffic is going
    proxyReqOptDecorator: (proxyReqOpts, originalReq) => {
        console.log(`[GW] Proxying IDENTITY request to: ${IDENTITY_URL}${originalReq.originalUrl.replace('/api/v1/identity', '')}`);
        return proxyReqOpts;
    }
}));

// 2. EVENT SERVICE ROUTING (Handles event creation, listing, details)
// Prefix: /api/v1/events
app.use('/api/v1/events', proxy(EVENT_URL, {
    proxyReqPathResolver: (req) => req.originalUrl.replace('/api/v1/events', ''),
    proxyReqOptDecorator: (proxyReqOpts, originalReq) => {
        console.log(`[GW] Proxying EVENT request to: ${EVENT_URL}${originalReq.originalUrl.replace('/api/v1/events', '')}`);
        return proxyReqOpts;
    }
}));


app.use('/api/v1/bookings', proxy(BOOKING_URL, {
    // Strips the prefix '/api/v1/bookings' before forwarding
    proxyReqPathResolver: (req) => req.originalUrl.replace('/api/v1/bookings', ''),
    proxyReqOptDecorator: (proxyReqOpts, originalReq) => {
        console.log(`[GW] Proxying BOOKING request to: ${BOOKING_URL}${originalReq.originalUrl.replace('/api/v1/bookings', '')}`);
        return proxyReqOpts;
    }
}));

app.use('/api/v1/payments', proxy(PAYMENT_URL, {
    // Payment service mounts routes at /payments, so we map /api/v1/payments -> /payments
    proxyReqPathResolver: (req) => req.originalUrl.replace('/api/v1/payments', '/payments'),
    proxyReqOptDecorator: (proxyReqOpts, originalReq) => {
        const newPath = originalReq.originalUrl.replace('/api/v1/payments', '/payments');
        console.log(`[GW] Proxying PAYMENT request to: ${PAYMENT_URL}${newPath}`);
        return proxyReqOpts;
    }
}));

app.use('/api/v1/notifications', proxy(NOTIFICATION_URL, {
    proxyReqPathResolver: (req) => req.originalUrl.replace('/api/v1/notifications', ''),
    proxyReqOptDecorator: (proxyReqOpts, originalReq) => {
        console.log(`[GW] Proxying NOTIFICATION request to: ${NOTIFICATION_URL}${originalReq.originalUrl.replace('/api/v1/notifications', '')}`);
        return proxyReqOpts;
    }
}));

// --- HEALTH CHECK and Default Handlers ---
app.get('/health', (req, res) => {
    res.status(200).send({ 
        service: 'API Gateway', 
        status: 'Operational',
        port: PORT 
    });
});

// Catch-all 404 handler for routes not matched
app.use((req, res) => {
    res.status(404).send({ msg: `API Endpoint not found: ${req.path}` });
});


app.listen(PORT, () => {
    console.log(`API Gateway running on port ${PORT}.`);
});