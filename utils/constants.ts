export const BASE_URL = 'https://ecommerce-practice-gamma.vercel.app'

export const apiEndpoints = {
    login: '/auth/login',
    register: '/auth/register',
    getProducts: '/products',
    addToCart: '/cart/items'
}

export const statusCodeRegex = /^4\d{2}$/