import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1', // Use relative path to leverage Vite proxy
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
