export const BASE_URL = 'https://ecommerce-practice-gamma.vercel.app'

export const apiEndpoints = {
    login: '/auth/login',
    register: '/auth/register',
    getProducts: '/products',
    addToCart: '/cart/items',
    addToWishlist: (id: number | string) => `/wishlist/${id}`,
    removeWishlist: (id: number | string) => `/wishlist/${id}`,
    getProduct: (id: number | string) => `/products/${id}`,
    getWishlist: '/wishlist',
    getCart: '/cart',
    clearCart: '/cart',
    updateCartItem: (itemId: number | string) => `/cart/items/${itemId}`,
    removeCartItem: (itemId: number | string) => `/cart/items/${itemId}`,
    applyCoupon: '/cart/coupon',
    removeCoupon: '/cart/coupon',
    getCoupons: '/coupons',
}

export const statusCodeRegex = /^4\d{2}$/