export const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

export const apiEndpoints = {
    login: '/auth/login',
    register: '/auth/register',
    getProfile: '/auth/me',
    updateProfile: '/auth/me',
    changePassword: '/auth/change-password',
    upload: '/upload',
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
    getCategories: '/categories',
    getBrands: '/brands',
    getRecommended: '/products/recommended',
    preferences: '/preferences',

    // Admin panel
    adminStats: '/admin/stats',
    adminProducts: '/admin/products',
    adminProduct: (id: string) => `/admin/products/${id}`,
    adminCategories: '/admin/categories',
    adminCategory: (id: string) => `/admin/categories/${id}`,
    adminOrders: '/admin/orders',
    adminOrderStatus: (id: string) => `/admin/orders/${id}/status`,
    adminUsers: '/admin/users',
    adminUser: (id: string) => `/admin/users/${id}`,
    adminCoupons: '/admin/coupons',
    adminCoupon: (code: string) => `/admin/coupons/${code}`,
}

export const statusCodeRegex = /^4\d{2}$/