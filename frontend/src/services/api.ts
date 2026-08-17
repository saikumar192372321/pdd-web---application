import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('vsn_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('vsn_token');
      localStorage.removeItem('vsn_user');
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/admin')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  adminLogin: (data: any) => api.post('/auth/admin-login', data),
  getMe: () => api.get('/auth/me'),
};

// Products
export const productsAPI = {
  getAll: (params?: any) => api.get('/products', { params }),
  getById: (id: number) => api.get(`/products/${id}`),
  getAdmin: () => api.get('/products/admin'),
  create: (data: any) => api.post('/products', data),
  update: (id: number, data: any) => api.put(`/products/${id}`, data),
  delete: (id: number) => api.delete(`/products/${id}`),
};

// Categories
export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  getAdmin: () => api.get('/categories/admin'),
  create: (data: any) => api.post('/categories', data),
  update: (id: number, data: any) => api.put(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
};

// Cart
export const cartAPI = {
  get: () => api.get('/cart'),
  addItem: (data: { product_id: number; quantity: number }) => api.post('/cart/items', data),
  updateItem: (id: number, quantity: number) => api.put(`/cart/items/${id}`, { quantity }),
  removeItem: (id: number) => api.delete(`/cart/items/${id}`),
  clear: () => api.delete('/cart'),
};

// Orders
export const ordersAPI = {
  create: (data: any) => api.post('/orders', data),
  getUserOrders: () => api.get('/orders'),
  getById: (id: number) => api.get(`/orders/${id}`),
  cancel: (id: number) => api.put(`/orders/${id}/cancel`),
  getAdmin: () => api.get('/orders/admin'),
  updateStatus: (id: number, data: any) => api.put(`/orders/${id}/status`, data),
};

// Wishlist
export const wishlistAPI = {
  get: () => api.get('/wishlist'),
  add: (product_id: number) => api.post('/wishlist', { product_id }),
  remove: (productId: number) => api.delete(`/wishlist/${productId}`),
  check: (productId: number) => api.get(`/wishlist/check/${productId}`),
};

// Reviews
export const reviewsAPI = {
  getByProduct: (productId: number) => api.get(`/reviews/product/${productId}`),
  create: (data: any) => api.post('/reviews', data),
  update: (id: number, data: any) => api.put(`/reviews/${id}`, data),
  delete: (id: number) => api.delete(`/reviews/${id}`),
  getAdmin: (params?: any) => api.get('/reviews/admin', { params }),
  moderate: (id: number, status: string) => api.put(`/reviews/${id}/moderate`, { status }),
};

// Users
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: any) => api.put('/users/profile', data),
  changePassword: (data: any) => api.put('/users/profile/password', data),
  getAdmin: (params?: any) => api.get('/users/admin', { params }),
  getAdminById: (id: number) => api.get(`/users/admin/${id}`),
  toggleStatus: (id: number, status: string) => api.put(`/users/admin/${id}/status`, { status }),
};

// Addresses
export const addressesAPI = {
  getAll: () => api.get('/addresses'),
  add: (data: any) => api.post('/addresses', data),
  update: (id: number, data: any) => api.put(`/addresses/${id}`, data),
  delete: (id: number) => api.delete(`/addresses/${id}`),
  setDefault: (id: number) => api.put(`/addresses/${id}/default`),
};

// Coupons
export const couponsAPI = {
  validate: (data: { code: string; subtotal: number }) => api.post('/coupons/validate', data),
  getAdmin: () => api.get('/coupons/admin'),
  create: (data: any) => api.post('/coupons', data),
  update: (id: number, data: any) => api.put(`/coupons/${id}`, data),
  delete: (id: number) => api.delete(`/coupons/${id}`),
};

// Notifications
export const notificationsAPI = {
  get: () => api.get('/notifications'),
  markRead: (id: number) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

// Admin
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getSalesReport: (params?: any) => api.get('/admin/reports/sales', { params }),
  getInventoryReport: () => api.get('/admin/reports/inventory'),
  getTopProducts: (params?: any) => api.get('/admin/reports/top-products', { params }),
};

export default api;
