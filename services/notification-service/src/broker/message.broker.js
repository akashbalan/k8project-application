// services/notification-service/src/broker/message.broker.js

const Redis = require('ioredis');

// Connect to Redis
// const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const redis = new Redis(process.env.REDIS_URL);

const BOOKING_CHANNEL = 'booking-events';

/**
 * Subscribes a consumer function to the specified channel.
 * @param {function} listener - The function that processes the incoming message.
 */
const subscribe = (listener) => {
    redis.subscribe(BOOKING_CHANNEL, (err, count) => {
        if (err) console.error('[Broker] Failed to subscribe: %s', err.message);
        else console.log(`[Broker] Subscribed to ${BOOKING_CHANNEL}. Count: ${count}`);
    });

    redis.on('message', (channel, message) => {
        if (channel === BOOKING_CHANNEL) {
            const parsedMessage = JSON.parse(message);
            listener(parsedMessage);
        }
    });
};

module.exports = { subscribe, BOOKING_CHANNEL };