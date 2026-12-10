//This is your central Axios configuration. It ensures that every time you call your backend, the JWT token is automatically attached if it exists.

import axios from 'axios';
// Read base URL from environment
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error('VITE_API_BASE_URL is not defined');
}


// Create an instance of axios
// const client = axios.create({
//   // Since you have multiple services, we'll use a relative path or 
//   // point to your Gateway. If testing locally without a gateway:
// //   baseURL: 'http://localhost:3000/api/v1', // Identity service as default
//     baseURL: 'http://localhost:8080/api/v1',
// });
const client = axios.create({
  baseURL: API_BASE_URL,
  // withCredentials: true // optional, keep if using cookies
});

// Interceptor to add the Auth token to every request
//Interceptors let you run code automatically before or after every request/response.
//Request interceptors → run BEFORE request is sent
//Response interceptors → run AFTER response is received
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle responses and log errors globally
client.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response ? error.response.data : error.message);
    return Promise.reject(error);
  }
);

export default client;
