/**
 * Centralized Axios API Client
 */
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach bearer token if user authenticated
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('classio_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: extract error messages cleanly
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (!error.response) {
      return Promise.reject({
        code: 'NETWORK_ERROR',
        message: 'সার্ভারে সংযোগ করা যাচ্ছে না (Connection Refused)। ব্যাকএন্ড সার্ভার চালু আছে কি না নিশ্চিত করুন।',
      });
    }
    const errorResponse = error.response?.data?.error || {
      code: 'API_ERROR',
      message: error.response?.data?.message || error.message || 'An unexpected error occurred.',
    };
    return Promise.reject(errorResponse);
  }
);

export default api;
