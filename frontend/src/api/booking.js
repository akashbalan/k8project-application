import client from './client';

// The Gateway prefix for the Booking Service
const BOOKING_PATH = '/bookings';

export const createBooking = async (bookingData) => {
  /* Matches: POST http://localhost:8080/api/v1/bookings/create
     Make sure your backend router has: router.post('/create', ...)
  */
  const response = await client.post(`${BOOKING_PATH}/create`, bookingData);
  return response.data; 
};

export const getMyBookings = async () => {
  /* Matches: GET http://localhost:8080/api/v1/bookings/my-bookings
     Make sure your backend router has: router.get('/my-bookings', ...)
  */
  const response = await client.get(`${BOOKING_PATH}/my-bookings`);
  return response.data.bookings;
};

export const getEventBookings = async (eventId) => {
  const response = await client.get(`${BOOKING_PATH}/event/${eventId}`);
  return response.data;
};