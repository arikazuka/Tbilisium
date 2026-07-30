import axios from 'axios'
import { BASE_URL } from '@/utils/constants'

export const apiClient = axios.create({
    baseURL: BASE_URL,

})

apiClient.defaults.headers.common['Authorization'] = `Bearer ${localStorage.getItem('token')}`
