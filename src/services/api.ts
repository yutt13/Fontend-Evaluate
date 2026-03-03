import axios from 'axios';

// Base API configuration
const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Backend is running on port 5000
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to attach token if not already handled by Context
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle global errors like 401 Unauthorized
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && error.response.status === 401) {
            // Token might be expired
            // In a real app we would clear storage and redirect, but we'll let components handle it to avoid circular deps
            console.warn("Unauthorized request", error);
        }
        return Promise.reject(error);
    }
);

export default api;
