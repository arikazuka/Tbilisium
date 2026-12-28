import axios from 'axios';
import { BASE_URL } from '@/utils/constants';

export const apiClient = axios.create({
    baseURL: BASE_URL,
});

// Axios Request Interceptor
// This runs BEFORE EVERY SINGLE REQUEST automatically:
apiClient.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Only when a login has expired. A wrong password also answers 401, and there the message must stay visible.
            if (typeof window !== 'undefined' && localStorage.getItem('token')) {
                localStorage.removeItem('token'); // Clear token
                window.location.reload();          // Reset app state
            }
        }
        return Promise.reject(error);
    }
);