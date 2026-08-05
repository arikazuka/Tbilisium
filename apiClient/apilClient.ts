import axios from 'axios';
import { BASE_URL } from '@/utils/constants';

export const apiClient = axios.create({
    baseURL: BASE_URL,
});

// Check if window exists so Next.js server side rendering doesn't crash
if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
}