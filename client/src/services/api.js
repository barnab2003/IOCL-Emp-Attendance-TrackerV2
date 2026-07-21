import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Adjust for production
  withCredentials: true, // CRITICAL: This allows HTTP-only cookies to be sent
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;