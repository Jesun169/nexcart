const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

let tokenGetter = null;

export const setTokenGetter = (fn) => {
  tokenGetter = fn;
};

const getHeaders = async () => {
  let token = null;
  if (tokenGetter) {
    try {
      token = await tokenGetter();
    } catch {
      token = null;
    }
  }
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const request = async (path, options = {}) => {
  const headers = await getHeaders();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers || {}) },
  });
  return res.json();
};

export const api = {
  /* ── Auth & User ── */
  getProfile: () => request('/auth/profile'),

  requestSellerStatus: (storeName, description) =>
    request('/users/request-seller', {
      method: 'POST',
      body: JSON.stringify({ storeName, description }),
    }),

  /* ── Products ── */
  getProducts: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return request(`/products?${queryString}`);
  },

  getCategories: () => request('/categories'),

  getProductById: (id) => request(`/products/${id}`),

  createProduct: (productData) =>
    request('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    }),

  updateProduct: (id, productData) =>
    request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    }),

  deleteProduct: (id) =>
    request(`/products/${id}`, { method: 'DELETE' }),

  /* ── Orders ── */
  createOrder: (orderData) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    }),

  getUserOrders: () => request('/orders'),

  getOrderById: (id) => request(`/orders/${id}`),

  updateOrderStatus: (id, status, note) =>
    request(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, note }),
    }),

  /* ── Seller ── */
  getSellerDashboard: () => request('/sellers/dashboard'),
  getSellerInventory: () => request('/sellers/inventory'),

  /* ── Admin ── */
  getAdminOverview: () => request('/admin/overview'),
  getUsers: () => request('/admin/users'),

  updateUserRole: (userId, role) =>
    request(`/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    }),

  approveSeller: (sellerId, action) =>
    request(`/admin/sellers/${sellerId}/approve`, {
      method: 'PUT',
      body: JSON.stringify({ action }),
    }),

  getAuditLogs: () => request('/admin/audit-logs'),

  /* ── Reviews ── */
  addReview: (reviewData) =>
    request('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    }),

  getProductReviews: (productId) => request(`/reviews/product/${productId}`),

  /* ── AI & Recommendations ── */
  queryAi: (query) =>
    request('/ai/query', {
      method: 'POST',
      body: JSON.stringify({ query }),
    }),

  getRecommendations: () => request('/recommendations'),
  getNotifications: () => request('/notifications'),
  getCoupons: () => request('/coupons'),
};