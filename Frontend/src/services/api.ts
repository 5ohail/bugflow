import axios from 'axios';
import { getStoredUser } from '../utils/localStorage';

const API = axios.create({
  baseURL: (import.meta.env.VITE_API_URL as string) || 'http://localhost:5000/api',
});

// Automatically add the JWT token to headers if it exists in localStorage
API.interceptors.request.use((req) => {
  const user = getStoredUser();
  if (user && user.token && req.headers) {
    req.headers.Authorization = `Bearer ${user.token}`;
  }
  return req;
});

export default API;
