import client from './client'; //axios instance with baseURL and interceptors

export const registerUser = async (formData) => {
  // Logic to hit your specific microservice endpoints
  const endpoint = formData.role === 'ORGANIZER' 
    ? '/identity/organizer/register' 
    : '/identity/register';
    
  const response = await client.post(endpoint, formData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await client.post('/identity/login', credentials);
  return response.data; // Expected: { user: { user_id, email, role... }, token }
};



// 1️⃣ What is this file?

// This file is an API service layer for authentication.

// Its job is:

// Talk to the backend

// Hide HTTP details from your UI

// Return clean data to components

// So your React components do not use axios directly.

// This is good architecture ✅