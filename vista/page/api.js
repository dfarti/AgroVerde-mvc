/**
 * API CLIENT - AgroVerde
 * Cliente para comunicarse con la API REST del backend
 */

const API_BASE_URL = window.location.origin + '/api';

// Obtener token del localStorage
const getToken = () => {
  return localStorage.getItem('token');
};

// Función genérica para hacer peticiones
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    },
    ...options
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Error en la petición');
    }
    
    return data;
  } catch (error) {
    console.error('Error en API request:', error);
    throw error;
  }
};

// API de Autenticación
export const authAPI = {
  login: (email, password, uniqueId = null) => 
    apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password, uniqueId }
    }),
  
  register: (userData) => 
    apiRequest('/auth/register', {
      method: 'POST',
      body: userData
    }),
  
  logout: () => 
    apiRequest('/auth/logout', {
      method: 'POST'
    }),
  
  forgotPassword: (email) => 
    apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: { email }
    }),
  
  getMe: () => 
    apiRequest('/auth/me', {
      method: 'GET'
    })
};

// API de Productos
export const productsAPI = {
  getAll: (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return apiRequest(`/products?${queryParams}`, {
      method: 'GET'
    });
  },
  
  getById: (id) => 
    apiRequest(`/products/${id}`, {
      method: 'GET'
    }),
  
  create: (productData) => 
    apiRequest('/products', {
      method: 'POST',
      body: productData
    }),
  
  update: (id, updates) => 
    apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: updates
    }),
  
  approve: (id) => 
    apiRequest(`/products/${id}/approve`, {
      method: 'POST'
    }),
  
  reject: (id) => 
    apiRequest(`/products/${id}/reject`, {
      method: 'POST'
    }),
  
  delete: (id) => 
    apiRequest(`/products/${id}`, {
      method: 'DELETE'
    })
};

// API de Pedidos
export const ordersAPI = {
  getAll: () => 
    apiRequest('/orders', {
      method: 'GET'
    }),
  
  getById: (id) => 
    apiRequest(`/orders/${id}`, {
      method: 'GET'
    }),
  
  create: (orderData) => 
    apiRequest('/orders', {
      method: 'POST',
      body: orderData
    }),
  
  changeStatus: (id, status) => 
    apiRequest(`/orders/${id}/status`, {
      method: 'PUT',
      body: { status }
    }),
  
  cancel: (id, reason = '') => 
    apiRequest(`/orders/${id}/cancel`, {
      method: 'POST',
      body: { reason }
    })
};

// API de Carrito
export const cartAPI = {
  get: () => 
    apiRequest('/cart', {
      method: 'GET'
    }),
  
  addItem: (productId, quantity) => 
    apiRequest('/cart/items', {
      method: 'POST',
      body: { productId, quantity }
    }),
  
  removeItem: (productId) => 
    apiRequest(`/cart/items/${productId}`, {
      method: 'DELETE'
    }),
  
  updateQuantity: (productId, quantity) => 
    apiRequest(`/cart/items/${productId}`, {
      method: 'PUT',
      body: { quantity }
    }),
  
  clear: () => 
    apiRequest('/cart', {
      method: 'DELETE'
    })
};

// API de Usuarios (solo admin)
export const usersAPI = {
  getAll: () => 
    apiRequest('/users', {
      method: 'GET'
    }),
  
  getById: (id) => 
    apiRequest(`/users/${id}`, {
      method: 'GET'
    }),
  
  update: (id, updates) => 
    apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: updates
    }),
  
  delete: (id) => 
    apiRequest(`/users/${id}`, {
      method: 'DELETE'
    }),
  
  getByRole: (role) => 
    apiRequest(`/users/role/${role}`, {
      method: 'GET'
    })
};

// API de Perfil
export const profileAPI = {
  get: () => 
    apiRequest('/profile', {
      method: 'GET'
    }),
  
  update: (updates) => 
    apiRequest('/profile', {
      method: 'PUT',
      body: updates
    }),
  
  changePassword: (currentPassword, newPassword, confirmPassword) => 
    apiRequest('/profile/password', {
      method: 'PUT',
      body: { currentPassword, newPassword, confirmPassword }
    }),
  
  getOrders: () => 
    apiRequest('/profile/orders', {
      method: 'GET'
    }),
  
  getStatistics: () => 
    apiRequest('/profile/statistics', {
      method: 'GET'
    })
};

// API de Reportes (solo admin)
export const reportsAPI = {
  getGeneral: () => 
    apiRequest('/reports/general', {
      method: 'GET'
    }),
  
  getSellerReports: (sellerId) => 
    apiRequest(`/reports/seller/${sellerId}`, {
      method: 'GET'
    }),
  
  getProductsByCategory: () => 
    apiRequest('/reports/products-by-category', {
      method: 'GET'
    })
};

// Exportar todo como objeto único
const API = {
  auth: authAPI,
  products: productsAPI,
  orders: ordersAPI,
  cart: cartAPI,
  users: usersAPI,
  profile: profileAPI,
  reports: reportsAPI
};

// Para uso en navegador (disponible globalmente)
if (typeof window !== 'undefined') {
  window.API = API;
}

// Exportar para módulos ES6
export default API;
export { authAPI, productsAPI, ordersAPI, cartAPI, usersAPI, profileAPI, reportsAPI };

