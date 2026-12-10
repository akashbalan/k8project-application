// services/booking-service/src/controllers/message.broker.js
const Redis = require('ioredis');

// Connect to Redis
// const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const redis = new Redis(process.env.REDIS_URL);

const BOOKING_CHANNEL = 'booking-events';

/**
 * Publishes a message to the Redis channel.
 * @param {string} type - The type of event (e.g., 'BOOKING_CONFIRMED').
 * @param {object} payload - The data related to the event.
 */
const publish = async (type, payload) => {
    const message = JSON.stringify({ type, payload, timestamp: new Date().toISOString() });
    await redis.publish(BOOKING_CHANNEL, message);
    console.log(`[Broker] Published to ${BOOKING_CHANNEL}: ${type}`);
};

module.exports = { publish, BOOKING_CHANNEL };