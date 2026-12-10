import client from './client';

// The Gateway prefix for this service
const EVENT_PATH = '/events'; 

export const getAllEvents = async (searchTerm = '') => {
  // Matches: GET http://localhost:8080/api/v1/events/list?search=...
  const params = searchTerm ? { search: searchTerm } : {};
  const response = await client.get(`${EVENT_PATH}/list`, { params });
  return response.data.events;
};

export const getEventById = async (id) => {
  // Matches: GET http://localhost:8080/api/v1/events/:id
  const response = await client.get(`${EVENT_PATH}/${id}`);
  return response.data.event;
};

export const createEvent = async (eventData) => {
  // Matches: POST http://localhost:8080/api/v1/events/create
  const response = await client.post(`${EVENT_PATH}/create`, eventData);
  return response.data;
};

export const getOrganizerEvents = async () => {
  // Matches: GET http://localhost:8080/api/v1/events/organizer/my-events
  const response = await client.get(`${EVENT_PATH}/organizer/my-events`);
  return response.data.events;
};

export const deleteEvent = async (eventId) => {
  const response = await client.delete(`${EVENT_PATH}/${eventId}`);
  return response.data;
};
