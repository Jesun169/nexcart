const API_BASE_URL = 'http://localhost:5000/api/v1';

const getHeaders = () => {
  const token = localStorage.getItem('nexcart_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export const api = {
  // Auth & User Application
  login: async (email, password) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  register: async (userData) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return res.json();
  },

  getProfile: async () => {
    const res = await fetch(`${API_BASE_URL}/auth/profile`, { headers: getHeaders() });
    return res.json();
  },

  requestSellerStatus: async (storeName, description) => {
    const res = await fetch(`${API_BASE_URL}/users/request-seller`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ storeName, description })
    });
    return res.json();
  },

  // Products
  getProducts: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/products?${queryString}`);
    return res.json();
  },

  getProductById: async (id) => {
    const res = await fetch(`${API_BASE_URL}/products/${id}`);
    return res.json();
  },

  createProduct: async (productData) => {
    const res = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(productData)
    });
    return res.json();
  },

  updateProduct: async (id, productData) => {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(productData)
    });
    return res.json();
  },

  deleteProduct: async (id) => {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Orders
  createOrder: async (orderData) => {
    const res = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(orderData)
    });
    return res.json();
  },

  getUserOrders: async () => {
    const res = await fetch(`${API_BASE_URL}/orders`, { headers: getHeaders() });
    return res.json();
  },

  getOrderById: async (id) => {
    const res = await fetch(`${API_BASE_URL}/orders/${id}`, { headers: getHeaders() });
    return res.json();
  },

  updateOrderStatus: async (id, status, note) => {
    const res = await fetch(`${API_BASE_URL}/orders/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status, note })
    });
    return res.json();
  },

  // Seller
  getSellerDashboard: async () => {
    const res = await fetch(`${API_BASE_URL}/sellers/dashboard`, { headers: getHeaders() });
    return res.json();
  },

  getSellerInventory: async () => {
    const res = await fetch(`${API_BASE_URL}/sellers/inventory`, { headers: getHeaders() });
    return res.json();
  },

  // Admin
  getAdminOverview: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/overview`, { headers: getHeaders() });
    return res.json();
  },

  getUsers: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/users`, { headers: getHeaders() });
    return res.json();
  },

  updateUserRole: async (userId, role) => {
    const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/role`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ role })
    });
    return res.json();
  },

  approveSeller: async (sellerId, action) => {
    const res = await fetch(`${API_BASE_URL}/admin/sellers/${sellerId}/approve`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ action })
    });
    return res.json();
  },

  getAuditLogs: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/audit-logs`, { headers: getHeaders() });
    return res.json();
  },

  // Reviews
  addReview: async (reviewData) => {
    const res = await fetch(`${API_BASE_URL}/reviews`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(reviewData)
    });
    return res.json();
  },

  getProductReviews: async (productId) => {
    const res = await fetch(`${API_BASE_URL}/reviews/product/${productId}`);
    return res.json();
  },

  // AI & Recommendations
  queryAi: async (query) => {
    const res = await fetch(`${API_BASE_URL}/ai/query`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ query })
    });
    return res.json();
  },

  getRecommendations: async () => {
    const res = await fetch(`${API_BASE_URL}/recommendations`, { headers: getHeaders() });
    return res.json();
  },

  getNotifications: async () => {
    const res = await fetch(`${API_BASE_URL}/notifications`, { headers: getHeaders() });
    return res.json();
  },

  getCoupons: async () => {
    const res = await fetch(`${API_BASE_URL}/coupons`);
    return res.json();
  }
};
