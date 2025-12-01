// Sistema de persistencia de datos con localStorage

// Claves de localStorage
const STORAGE_KEYS = {
  USERS: 'agroverde_users',
  CURRENT_USER: 'agroverde_current_user',
  PRODUCTS: 'agroverde_products',
  ORDERS: 'agroverde_orders',
  CARTS: 'agroverde_carts', // Carritos por usuario
};

// ============= USUARIOS =============

// Usuarios iniciales del sistema
const INITIAL_USERS = [
  { 
    id: '1', 
    email: 'comprador@agroverde.com', 
    password: '123456', 
    uniqueId: 'ADM-001', 
    name: 'Juan Pérez', 
    phone: '555-1234', 
    address: 'Calle Principal 123, Ciudad', 
    role: 'administrador' 
  },
  { 
    id: '2', 
    email: 'vendedor@agroverde.com', 
    password: '123456', 
    uniqueId: 'VEN-001', 
    name: 'María González', 
    phone: '555-5678', 
    address: 'Avenida Central 456, Ciudad', 
    role: 'vendedor' 
  },
  { 
    id: '3', 
    email: 'cliente@gmail.com', 
    password: '123456', 
    name: 'Carlos Ramírez', 
    phone: '555-9999', 
    address: 'Calle 789, Ciudad', 
    role: 'cliente' 
  }
];

function getUsers() {
  const stored = localStorage.getItem(STORAGE_KEYS.USERS);
  if (!stored) {
    // Inicializar con usuarios por defecto
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    return INITIAL_USERS;
  }
  return JSON.parse(stored);
}

function saveUser(user) {
  const users = getUsers();
  const index = users.findIndex(u => u.id === user.id);
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function findUserByCredentials(email, password, uniqueId) {
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) return null;
  
  // Si es dominio @agroverde.com, validar ID único
  if (email.toLowerCase().endsWith('@agroverde.com')) {
    if (!uniqueId || user.uniqueId !== uniqueId) {
      return null;
    }
  }
  
  return user;
}

function getCurrentUser() {
  const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return stored ? JSON.parse(stored) : null;
}

function setCurrentUser(user) {
  if (user) {
    // No guardar la contraseña en el usuario actual
    const { password, ...userWithoutPassword } = user;
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userWithoutPassword));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
}

function updateCurrentUserProfile(updatedUser) {
  // Actualizar en la lista de usuarios
  saveUser(updatedUser);
  // Actualizar el usuario actual
  setCurrentUser(updatedUser);
}

// ============= PRODUCTOS =============

const INITIAL_PRODUCTS = [
  {
    id: "1",
    name: "Tomates Frescos",
    category: "Verduras",
    price: 25,
    unit: "kg",
    stock: 150,
    description: "Tomates rojos frescos de cosecha local, perfectos para ensaladas y salsas.",
    seller: "Finca La Esperanza",
    origin: "Valle del Cauca",
    image: "https://images.unsplash.com/photo-1761070852353-c33a65a2aaec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHRvbWF0b2VzJTIwaGFydmVzdHxlbnwxfHx8fDE3NjM1ODQ3ODB8MA&ixlib=rb-4.1.0&q=80&w=1080",
    sellerId: "2",
  },
  {
    id: "2",
    name: "Maíz Amarillo",
    category: "Granos",
    price: 18,
    unit: "kg",
    stock: 200,
    description: "Maíz amarillo de excelente calidad, ideal para consumo humano y animal.",
    seller: "Cultivos El Sembrador",
    origin: "Antioquia",
    image: "https://images.unsplash.com/photo-1649251037465-72c9d378acb6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3JuJTIwaGFydmVzdCUyMGZpZWxkfGVufDF8fHx8MTc2MzU4NDc4MHww&ixlib=rb-4.1.0&q=80&w=1080",
    sellerId: "2",
  },
  {
    id: "3",
    name: "Lechuga Orgánica",
    category: "Verduras",
    price: 15,
    unit: "unidad",
    stock: 80,
    description: "Lechuga fresca cultivada sin pesticidas, certificación orgánica.",
    seller: "Huerta Verde",
    origin: "Cundinamarca",
    image: "https://images.unsplash.com/photo-1590531711560-43d7a9bc4e6c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMGxldHR1Y2UlMjB2ZWdldGFibGVzfGVufDF8fHx8MTc2MzU4NDc4MXww&ixlib=rb-4.1.0&q=80&w=1080",
    sellerId: "2",
  },
  {
    id: "4",
    name: "Papas Criollas",
    category: "Tubérculos",
    price: 22,
    unit: "kg",
    stock: 120,
    description: "Papas criollas colombianas de primera calidad, recién cosechadas.",
    seller: "Finca Los Andes",
    origin: "Boyacá",
    image: "https://images.unsplash.com/photo-1566068875111-71e356e0e6d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb3RhdG9lcyUyMGhhcnZlc3R8ZW58MXx8fHwxNzYzNTIwMzM0fDA&ixlib=rb-4.1.0&q=80&w=1080",
    sellerId: "2",
  },
  {
    id: "5",
    name: "Zanahorias",
    category: "Verduras",
    price: 12,
    unit: "kg",
    stock: 100,
    description: "Zanahorias frescas de excelente tamaño y color.",
    seller: "Agrícola San José",
    origin: "Nariño",
    image: "https://images.unsplash.com/photo-1603462903957-566630607cc7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXJyb3RzJTIwZnJlc2glMjB2ZWdldGFibGVzfGVufDF8fHx8MTc2MzU0NzE5Mnww&ixlib=rb-4.1.0&q=80&w=1080",
    sellerId: "2",
  },
  {
    id: "6",
    name: "Fresas Premium",
    category: "Frutas",
    price: 35,
    unit: "kg",
    stock: 50,
    description: "Fresas de exportación, dulces y jugosas.",
    seller: "Frutales del Norte",
    origin: "Norte de Santander",
    image: "https://images.unsplash.com/photo-1616690602454-882bbb363daa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHJhd2JlcnJpZXMlMjBmcmVzaCUyMGZydWl0fGVufDF8fHx8MTc2MzU4NDc4Mnww&ixlib=rb-4.1.0&q=80&w=1080",
    sellerId: "2",
  },
];

function getProducts() {
  const stored = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    return INITIAL_PRODUCTS;
  }
  return JSON.parse(stored);
}

function saveProduct(product) {
  const products = getProducts();
  const index = products.findIndex(p => p.id === product.id);
  if (index >= 0) {
    products[index] = product;
  } else {
    products.push(product);
  }
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

function deleteProduct(productId) {
  const products = getProducts();
  const filtered = products.filter(p => p.id !== productId);
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filtered));
}

// ============= CARRITOS =============

function getUserCart(userId) {
  const stored = localStorage.getItem(STORAGE_KEYS.CARTS);
  const carts = stored ? JSON.parse(stored) : {};
  return carts[userId] || [];
}

function saveUserCart(userId, cart) {
  const stored = localStorage.getItem(STORAGE_KEYS.CARTS);
  const carts = stored ? JSON.parse(stored) : {};
  carts[userId] = cart;
  localStorage.setItem(STORAGE_KEYS.CARTS, JSON.stringify(carts));
}

function clearUserCart(userId) {
  saveUserCart(userId, []);
}

// ============= PEDIDOS =============

const INITIAL_ORDERS = [
  {
    id: "ORD-1000001",
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "delivered",
    total: 175,
    items: [
      { product: INITIAL_PRODUCTS[0], quantity: 5 },
      { product: INITIAL_PRODUCTS[5], quantity: 2 },
    ],
    paymentMethod: "Tarjeta de Crédito",
    userId: "3",
  },
  {
    id: "ORD-1000002",
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "shipped",
    total: 66,
    items: [
      { product: INITIAL_PRODUCTS[1], quantity: 2 },
      { product: INITIAL_PRODUCTS[4], quantity: 2.5 },
    ],
    paymentMethod: "Transferencia Bancaria",
    userId: "3",
  },
  {
    id: "ORD-1000003",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: "processing",
    total: 94,
    items: [
      { product: INITIAL_PRODUCTS[3], quantity: 3 },
      { product: INITIAL_PRODUCTS[4], quantity: 2.5 },
    ],
    paymentMethod: "PSE",
    userId: "3",
  },
  {
    id: "ORD-1000004",
    date: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    status: "pending",
    total: 45,
    items: [{ product: INITIAL_PRODUCTS[2], quantity: 3 }],
    paymentMethod: "Pago Contra Entrega",
    userId: "3",
  },
];

function getOrders() {
  const stored = localStorage.getItem(STORAGE_KEYS.ORDERS);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
    return INITIAL_ORDERS;
  }
  return JSON.parse(stored);
}

function getUserOrders(userId) {
  const allOrders = getOrders();
  return allOrders.filter(order => order.userId === userId);
}

function saveOrder(order) {
  const orders = getOrders();
  const index = orders.findIndex(o => o.id === order.id);
  if (index >= 0) {
    orders[index] = order;
  } else {
    orders.push(order);
  }
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

function updateOrderStatus(orderId, status) {
  const orders = getOrders();
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = status;
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }
}

// ============= UTILIDADES =============

function clearAllData() {
  localStorage.removeItem(STORAGE_KEYS.USERS);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
  localStorage.removeItem(STORAGE_KEYS.ORDERS);
  localStorage.removeItem(STORAGE_KEYS.CARTS);
}

function initializeStorage() {
  // Asegurarse de que existan los datos iniciales
  getUsers();
  getProducts();
  getOrders();
}

