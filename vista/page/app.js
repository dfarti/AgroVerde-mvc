// Aplicación principal - Sistema de gestión de comercio agrícola

// Estado global de la aplicación
const AppState = {
  currentView: 'login',
  user: null,
  cart: [],
  selectedProduct: null,
  selectedOrderId: null,
  orders: [],
  products: [],
  showChat: false
};

// Mapeo de vistas a archivos HTML
// Estructura MVC: Los componentes HTML están en vista/page/components/
const VIEW_TO_HTML = {
  'login': 'vista/page/components/auth/Login.html',
  'register': 'vista/page/components/auth/Register.html',
  'forgot-password': 'vista/page/components/auth/ForgotPassword.html',
  'client-dashboard': 'vista/page/components/dashboard/ClientDashboard.html',
  'seller-dashboard': 'vista/page/components/dashboard/SellerDashboard.html',
  'admin-dashboard': 'vista/page/components/dashboard/AdminDashboard.html',
  'catalog': 'vista/page/components/products/ProductCatalog.html',
  'product-detail': 'vista/page/components/products/ProductDetail.html',
  'cart': 'vista/page/components/cart/Cart.html',
  'checkout': 'vista/page/components/checkout/Checkout.html',
  'profile': 'vista/page/components/profile/Profile.html',
  'order-history': 'vista/page/components/profile/OrderHistory.html',
  'order-detail': 'vista/page/components/profile/OrderDetail.html',
  'register-product': 'vista/page/components/products/RegisterProduct.html',
  'my-products': 'vista/page/components/seller/MyProducts.html',
  'received-orders': 'vista/page/components/seller/ReceivedOrders.html',
  'sales-history': 'vista/page/components/seller/SalesHistory.html',
  'user-management': 'vista/page/components/admin/UserManagement.html',
  'product-management': 'vista/page/components/admin/ProductManagement.html',
  'order-management': 'vista/page/components/admin/OrderManagement.html',
  'reports': 'vista/page/components/admin/Reports.html'
};

// Cache de HTML cargados
const htmlCache = {};

// Cargar componente HTML
async function loadHTMLComponent(view) {
  const htmlPath = VIEW_TO_HTML[view];
  if (!htmlPath) {
    console.warn(`No se encontró archivo HTML para la vista: ${view}, usando función render`);
    return null; // Retornar null para usar función render como fallback
  }
  
  // Verificar cache
  if (htmlCache[view]) {
    return htmlCache[view];
  }
  
  try {
    const response = await fetch(htmlPath);
    if (!response.ok) {
      throw new Error(`Error al cargar ${htmlPath}: ${response.status}`);
    }
    const html = await response.text();
    htmlCache[view] = html;
    return html;
  } catch (error) {
    console.error(`Error al cargar componente HTML:`, error);
    return null; // Retornar null para usar función render como fallback
  }
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
  initializeStorage();
  
  // Verificar si hay un usuario en sesión
  const currentUser = getCurrentUser();
  if (currentUser) {
    AppState.user = currentUser;
    
    // Cargar el carrito del usuario
    const userCart = getUserCart(currentUser.id);
    AppState.cart = userCart;
    
    // Cargar los pedidos del usuario
    const userOrders = getUserOrders(currentUser.id);
    AppState.orders = userOrders;
    
    // Cargar productos
    const allProducts = getProducts();
    AppState.products = allProducts;
    
    // Redirigir al dashboard según el rol
    if (currentUser.role === 'administrador') {
      AppState.currentView = 'admin-dashboard';
    } else if (currentUser.role === 'vendedor') {
      AppState.currentView = 'seller-dashboard';
    } else {
      AppState.currentView = 'client-dashboard';
    }
  } else {
    // Si no hay usuario, cargar los productos para el catálogo público
    const allProducts = getProducts();
    AppState.products = allProducts;
  }
  
  setupEventListeners();
  setupClickableItems();
  render();
});

// Configurar elementos clickeables con borde verde
function setupClickableItems() {
  // Usar delegación de eventos para manejar todos los clics
  document.addEventListener('click', (e) => {
    // Buscar el elemento clickeable más cercano
    const clickableItem = e.target.closest('.clickable-item');
    
    if (clickableItem) {
      // Remover la clase 'active' de todos los elementos clickeables
      document.querySelectorAll('.clickable-item.active').forEach(item => {
        item.classList.remove('active');
      });
      
      // Agregar la clase 'active' al elemento clickeado
      clickableItem.classList.add('active');
    } else {
      // Si se hace clic fuera de un elemento clickeable, remover todos los estados activos
      document.querySelectorAll('.clickable-item.active').forEach(item => {
        item.classList.remove('active');
      });
    }
  });
  
  // También manejar el evento cuando se renderiza nueva vista
  setTimeout(() => {
    // Agregar clase clickable-item a elementos comunes que deberían ser clickeables
    document.querySelectorAll('button, .btn, .card, .list-group-item, .nav-link').forEach(item => {
      if (!item.classList.contains('clickable-item')) {
        item.classList.add('clickable-item');
      }
    });
  }, 100);
}

// Configurar event listeners
function setupEventListeners() {
  // Logo click
  const logo = document.getElementById('logo');
  if (logo) {
    logo.addEventListener('click', () => {
      const dashboardView = getDashboardView();
      navigateTo(dashboardView || 'catalog');
    });
  }
  
  // Cart button
  const cartButton = document.getElementById('cart-button');
  if (cartButton) {
    cartButton.addEventListener('click', () => navigateTo('cart'));
  }
  
  // Profile button
  const profileButton = document.getElementById('profile-button');
  if (profileButton) {
    profileButton.addEventListener('click', () => navigateTo('profile'));
  }
  
  // Logout button
  const logoutButton = document.getElementById('logout-button');
  if (logoutButton) {
    logoutButton.addEventListener('click', handleLogout);
  }
  
  // Support chat button
  const supportChatButton = document.getElementById('support-chat-button');
  const supportChatWindow = document.getElementById('support-chat-window');
  const closeSupportChat = document.getElementById('close-support-chat');
  const sendSupportMessage = document.getElementById('send-support-message');
  const supportChatInput = document.getElementById('support-chat-input');
  const supportChatMessages = document.getElementById('support-chat-messages');
  
  if (supportChatButton) {
    supportChatButton.addEventListener('click', () => {
      if (supportChatWindow) {
        const isVisible = supportChatWindow.style.display !== 'none';
        supportChatWindow.style.display = isVisible ? 'none' : 'block';
      }
    });
  }
  
  if (closeSupportChat) {
    closeSupportChat.addEventListener('click', () => {
      if (supportChatWindow) supportChatWindow.style.display = 'none';
    });
  }
  
  if (sendSupportMessage && supportChatInput && supportChatMessages) {
    sendSupportMessage.addEventListener('click', () => {
      const message = supportChatInput.value.trim();
      if (message) {
        if (!AppState.user) {
          alert('Inicia sesión para usar el chat');
          return;
        }
        
        // Agregar mensaje del usuario
        const userMessage = document.createElement('div');
        userMessage.className = 'mb-2 text-end';
        userMessage.innerHTML = `<p class="mb-0 small bg-success text-white p-2 rounded d-inline-block">${message}</p>`;
        supportChatMessages.appendChild(userMessage);
        
        // Limpiar input
        supportChatInput.value = '';
        
        // Simular respuesta automática
        setTimeout(() => {
          const supportMessage = document.createElement('div');
          supportMessage.className = 'mb-2';
          supportMessage.innerHTML = `<p class="mb-0 small text-muted">Soporte: Gracias por tu mensaje. Un agente se pondrá en contacto contigo pronto.</p>`;
          supportChatMessages.appendChild(supportMessage);
          supportChatMessages.scrollTop = supportChatMessages.scrollHeight;
        }, 1000);
        
        supportChatMessages.scrollTop = supportChatMessages.scrollHeight;
      }
    });
    
    supportChatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        sendSupportMessage.click();
      }
    });
  }
}

// Navegación
function navigateTo(view) {
  AppState.currentView = view;
  render();
}

// Hacer navigateTo accesible globalmente
window.navigateTo = navigateTo;

// ============= FUNCIONES DE MENSAJES =============

function showError(message) {
  // Crear o actualizar alerta de error
  let errorAlert = document.getElementById('global-error-alert');
  if (!errorAlert) {
    errorAlert = document.createElement('div');
    errorAlert.id = 'global-error-alert';
    errorAlert.className = 'alert alert-danger alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3';
    errorAlert.style.zIndex = '9999';
    errorAlert.style.maxWidth = '500px';
    document.body.appendChild(errorAlert);
  }
  
  errorAlert.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  `;
  
  // Auto-ocultar después de 5 segundos
  setTimeout(() => {
    if (errorAlert) {
      const bsAlert = new bootstrap.Alert(errorAlert);
      bsAlert.close();
    }
  }, 5000);
}

function showSuccess(message) {
  // Crear o actualizar alerta de éxito
  let successAlert = document.getElementById('global-success-alert');
  if (!successAlert) {
    successAlert = document.createElement('div');
    successAlert.id = 'global-success-alert';
    successAlert.className = 'alert alert-success alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3';
    successAlert.style.zIndex = '9999';
    successAlert.style.maxWidth = '500px';
    document.body.appendChild(successAlert);
  }
  
  successAlert.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  `;
  
  // Auto-ocultar después de 3 segundos
  setTimeout(() => {
    if (successAlert) {
      const bsAlert = new bootstrap.Alert(successAlert);
      bsAlert.close();
    }
  }, 3000);
}

// Hacer funciones globales
window.showError = showError;
window.showSuccess = showSuccess;

// Renderizado principal
async function render() {
  const mainContent = document.getElementById('main-content');
  const header = document.getElementById('header');
  const chatButton = document.getElementById('chat-button');
  const watermark = document.getElementById('watermark');
  
  if (!mainContent) return;
  
  // Validar acceso a vistas según rol
  if (AppState.currentView === 'cart' || AppState.currentView === 'checkout') {
    if (!AppState.user || AppState.user.role !== 'cliente') {
      showError('Solo los clientes pueden acceder al carrito de compras');
      if (AppState.user) {
        navigateTo('client-dashboard');
      } else {
        navigateTo('login');
      }
      return;
    }
  }
  
  // Mostrar/ocultar header según si hay usuario
  const supportChatButton = document.getElementById('support-chat-button');
  const cartButton = document.getElementById('cart-button');
  
  // Mostrar watermark siempre en todas las interfaces
  if (watermark) {
    watermark.style.display = 'block';
  }
  
  if (AppState.user) {
    if (header) header.style.display = 'block';
    if (supportChatButton) supportChatButton.style.display = 'flex';
    renderHeader();
    // Asegurar que el botón del carrito se muestre correctamente para clientes
    if (cartButton && AppState.user.role === 'cliente') {
      cartButton.style.display = 'flex';
      cartButton.style.alignItems = 'center';
      cartButton.style.justifyContent = 'center';
    } else if (cartButton) {
      cartButton.style.display = 'none';
    }
  } else {
    if (header) header.style.display = 'none';
    if (supportChatButton) supportChatButton.style.display = 'none';
    // Ocultar botón del carrito cuando no hay usuario
    if (cartButton) cartButton.style.display = 'none';
  }
  
  // Intentar cargar HTML del componente
  let html = await loadHTMLComponent(AppState.currentView);
  
  // Si no se pudo cargar HTML, usar función render como fallback
  if (!html) {
    html = renderView();
  }
  
  // Renderizar vista actual
  mainContent.innerHTML = html;
  
  // Poblar datos dinámicos en el HTML cargado
  populateHTML(AppState.currentView);
  
  // Actualizar badge del carrito
  updateCartBadge();
  
  // Configurar formularios después de renderizar
  setTimeout(() => {
    // Reconfigurar elementos clickeables después de renderizar
    setupClickableItems();
    
    if (AppState.currentView === 'login') {
      setupLoginForm();
    } else if (AppState.currentView === 'register') {
      setupRegisterForm();
    } else if (AppState.currentView === 'forgot-password') {
      setupForgotPasswordForm();
    } else if (AppState.currentView === 'catalog') {
      setupProductCatalogFilters();
    } else if (AppState.currentView === 'profile') {
      setupProfileForm();
    } else if (AppState.currentView === 'register-product') {
      setupRegisterProductForm();
    }
  }, 0);
}

// Poblar HTML con datos dinámicos
function populateHTML(view) {
  switch(view) {
    case 'client-dashboard':
      populateClientDashboard();
      break;
    case 'seller-dashboard':
      populateSellerDashboard();
      break;
    case 'admin-dashboard':
      populateAdminDashboard();
      break;
    case 'catalog':
      populateProductCatalog();
      break;
    case 'product-detail':
      populateProductDetail();
      break;
    case 'cart':
      populateCart();
      break;
    case 'checkout':
      populateCheckout();
      break;
    case 'profile':
      populateProfile();
      break;
    case 'order-history':
      populateOrderHistory();
      break;
    case 'order-detail':
      populateOrderDetail();
      break;
    case 'my-products':
      populateMyProducts();
      break;
    case 'received-orders':
      populateReceivedOrders();
      break;
    case 'sales-history':
      populateSalesHistory();
      break;
    case 'user-management':
      populateUserManagement();
      break;
    case 'product-management':
      populateProductManagement();
      break;
    case 'order-management':
      populateOrderManagement();
      break;
    case 'reports':
      populateReports();
      break;
  }
}

// Renderizar header
function renderHeader() {
  const navigation = document.getElementById('navigation');
  const cartButton = document.getElementById('cart-button');
  
  if (!navigation) return;
  
  // Determinar el color según el rol
  const colorClass = AppState.user.role === 'administrador' 
    ? 'text-green-600' 
    : AppState.user.role === 'vendedor' 
      ? 'text-blue-600' 
      : 'text-green-600';
  
  // Renderizar navegación según el rol
  let navHTML = '';
  
  if (AppState.user.role === 'administrador') {
    navHTML = `
      <button onclick="navigateTo('admin-dashboard')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'admin-dashboard' ? 'text-success fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
        Dashboard
      </button>
      <button onclick="navigateTo('user-management')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'user-management' ? 'text-success fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
        Usuarios
      </button>
      <button onclick="navigateTo('product-management')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'product-management' ? 'text-success fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
        Productos
      </button>
      <button onclick="navigateTo('order-management')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'order-management' ? 'text-success fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
        Pedidos
      </button>
      <button onclick="navigateTo('reports')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'reports' ? 'text-success fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
        Reportes
      </button>
    `;
    
    if (cartButton) cartButton.style.display = 'none';
  } else if (AppState.user.role === 'vendedor') {
    navHTML = `
      <button onclick="navigateTo('seller-dashboard')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'seller-dashboard' ? 'text-primary fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
        Dashboard
      </button>
      <button onclick="navigateTo('my-products')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'my-products' ? 'text-primary fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
        Mis Productos
      </button>
      <button onclick="navigateTo('register-product')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'register-product' ? 'text-primary fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
        Registrar Producto
      </button>
      <button onclick="navigateTo('received-orders')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'received-orders' ? 'text-primary fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
        Pedidos Recibidos
      </button>
      <button onclick="navigateTo('sales-history')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'sales-history' ? 'text-primary fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
        Historial de Ventas
      </button>
    `;
    
    if (cartButton) cartButton.style.display = 'none';
  } else {
    // Cliente
    navHTML = `
      <button onclick="navigateTo('client-dashboard')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'client-dashboard' ? 'text-success fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
        Dashboard
      </button>
      <button onclick="navigateTo('catalog')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'catalog' || AppState.currentView === 'product-detail' ? 'text-success fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
        Catálogo
      </button>
      <button onclick="navigateTo('order-history')" class="btn btn-link text-decoration-none d-flex align-items-center gap-2 clickable-item ${AppState.currentView === 'order-history' ? 'text-success fw-bold' : 'text-dark'}">
        <svg class="icon icon-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        Mis Pedidos
      </button>
    `;
    
    // Mostrar botón del carrito para clientes
    if (cartButton) {
      cartButton.style.display = 'flex';
      cartButton.style.alignItems = 'center';
      cartButton.style.justifyContent = 'center';
    }
  }
  
  navigation.innerHTML = navHTML;
  
  // Asegurar que todos los botones de navegación tengan la clase clickable-item
  setTimeout(() => {
    if (navigation) {
      navigation.querySelectorAll('button').forEach(btn => {
        if (!btn.classList.contains('clickable-item')) {
          btn.classList.add('clickable-item');
        }
      });
    }
  }, 0);
}

// Actualizar badge del carrito
function updateCartBadge() {
  const cartBadge = document.getElementById('cart-badge');
  const cartButton = document.getElementById('cart-button');
  
  if (!cartBadge || !cartButton) return;
  
  // Solo actualizar si el usuario es cliente
  if (!AppState.user || AppState.user.role !== 'cliente') {
    cartBadge.style.display = 'none';
    return;
  }
  
  const cartItemCount = AppState.cart.reduce((sum, item) => sum + item.quantity, 0);
  
  if (cartItemCount > 0) {
    cartBadge.textContent = cartItemCount;
    cartBadge.style.display = 'flex';
    cartBadge.style.alignItems = 'center';
    cartBadge.style.justifyContent = 'center';
  } else {
    cartBadge.style.display = 'none';
  }
}

// Obtener vista del dashboard
function getDashboardView() {
  if (!AppState.user) return null;
  
  if (AppState.user.role === 'administrador') {
    return 'admin-dashboard';
  } else if (AppState.user.role === 'vendedor') {
    return 'seller-dashboard';
  } else {
    return 'client-dashboard';
  }
}

// Renderizar vista actual
function renderView() {
  switch (AppState.currentView) {
    case 'login':
      return renderLogin();
    case 'register':
      return renderRegister();
    case 'forgot-password':
      return renderForgotPassword();
    case 'client-dashboard':
      return AppState.user ? renderClientDashboard() : '';
    case 'seller-dashboard':
      return AppState.user ? renderSellerDashboard() : '';
    case 'admin-dashboard':
      return renderAdminDashboard();
    case 'catalog':
      return renderProductCatalog();
    case 'product-detail':
      return AppState.selectedProduct ? renderProductDetail() : '';
    case 'cart':
      return renderCart();
    case 'checkout':
      return renderCheckout();
    case 'profile':
      return AppState.user ? renderProfile() : '';
    case 'order-history':
      return renderOrderHistory();
    case 'order-detail':
      return ''; // Se carga desde HTML
    case 'register-product':
      return AppState.user ? renderRegisterProduct() : '';
    case 'my-products':
      return AppState.user ? renderMyProducts() : '';
    case 'received-orders':
      return AppState.user ? renderReceivedOrders() : '';
    case 'sales-history':
      return AppState.user ? renderSalesHistory() : '';
    case 'user-management':
      return renderUserManagement();
    case 'product-management':
      return renderProductManagement();
    case 'order-management':
      return renderOrderManagement();
    case 'reports':
      return renderReports();
    default:
      return '';
  }
}

// ============= HANDLERS =============

function handleLogin(userData) {
  AppState.user = userData;
  setCurrentUser(userData);
  
  // Cargar el carrito del usuario
  const userCart = getUserCart(userData.id);
  AppState.cart = userCart;
  
  // Cargar los pedidos del usuario
  const userOrders = getUserOrders(userData.id);
  AppState.orders = userOrders;
  
  // Cargar productos
  const allProducts = getProducts();
  AppState.products = allProducts;
  
  // Redirigir según el rol
  if (userData.role === 'administrador') {
    navigateTo('admin-dashboard');
  } else if (userData.role === 'vendedor') {
    navigateTo('seller-dashboard');
  } else {
    navigateTo('client-dashboard');
  }
}

function handleRegister(userData) {
  AppState.user = userData;
  setCurrentUser(userData);
  
  // Cargar productos
  const allProducts = getProducts();
  AppState.products = allProducts;
  
  // Redirigir según el rol
  if (userData.role === 'administrador') {
    navigateTo('admin-dashboard');
  } else if (userData.role === 'vendedor') {
    navigateTo('seller-dashboard');
  } else {
    navigateTo('client-dashboard');
  }
}

function handleLogout() {
  try {
    // Limpiar el usuario actual del localStorage
    setCurrentUser(null);
    
    // Limpiar estados locales
    AppState.user = null;
    AppState.cart = [];
    AppState.orders = [];
    AppState.currentView = 'login';
    
    render();
  } catch (error) {
    alert('No se pudo cerrar sesión. Intenta nuevamente.');
  }
}

function handleAddToCart(product, quantity) {
  // Validar que solo clientes puedan agregar al carrito
  if (!AppState.user) {
    showError('Debes iniciar sesión para agregar productos al carrito');
    navigateTo('login');
    return false;
  }
  
  if (AppState.user.role !== 'cliente') {
    showError('Solo los clientes pueden agregar productos al carrito');
    return false;
  }
  
  // Validar cantidad
  if (!quantity || quantity <= 0) {
    showError('La cantidad debe ser mayor a cero');
    return false;
  }
  
  if (quantity > product.stock) {
    showError(`Cantidad no disponible. Stock disponible: ${product.stock}`);
    return false;
  }
  
  const existingItem = AppState.cart.find(item => item.product.id === product.id);
  
  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;
    if (newQuantity > product.stock) {
      showError(`Cantidad no disponible. Stock disponible: ${product.stock}`);
      return false;
    }
    AppState.cart = AppState.cart.map(item =>
      item.product.id === product.id
        ? { ...item, quantity: newQuantity }
        : item
    );
  } else {
    AppState.cart = [...AppState.cart, { product, quantity }];
  }
  
  // Guardar carrito en localStorage
  saveUserCart(AppState.user.id, AppState.cart);
  
  updateCartBadge();
  showSuccess('Producto agregado al carrito');
  return true;
}

function handleRemoveFromCart(productId) {
  // Validar que solo clientes puedan modificar el carrito
  if (!AppState.user || AppState.user.role !== 'cliente') {
    showError('Solo los clientes pueden modificar el carrito');
    return;
  }
  
  const item = AppState.cart.find(item => item.product.id === productId);
  if (!item) {
    showError('Elemento no encontrado en el carrito');
    return;
  }
  
  AppState.cart = AppState.cart.filter(item => item.product.id !== productId);
  
  // Guardar carrito en localStorage
  saveUserCart(AppState.user.id, AppState.cart);
  
  updateCartBadge();
  showSuccess('Producto eliminado del carrito');
  render();
}

function handleUpdateQuantity(productId, quantity) {
  // Validar que solo clientes puedan modificar el carrito
  if (!AppState.user || AppState.user.role !== 'cliente') {
    showError('Solo los clientes pueden modificar el carrito');
    return false;
  }
  
  const item = AppState.cart.find(item => item.product.id === productId);
  if (!item) {
    showError('Elemento no encontrado en el carrito');
    return false;
  }
  
  if (!quantity || quantity <= 0) {
    handleRemoveFromCart(productId);
    return true;
  }
  
  if (quantity > item.product.stock) {
    showError(`Cantidad no disponible. Stock disponible: ${item.product.stock}`);
    return false;
  }
  
  AppState.cart = AppState.cart.map(item =>
    item.product.id === productId
      ? { ...item, quantity }
      : item
  );
  
  // Guardar carrito en localStorage
  saveUserCart(AppState.user.id, AppState.cart);
  
  updateCartBadge();
  render();
  return true;
}

function handleProductClick(product) {
  AppState.selectedProduct = product;
  navigateTo('product-detail');
}

function handleProductClickById(productId) {
  const product = AppState.products.find(p => p.id === productId);
  if (product) {
    handleProductClick(product);
  }
}

function handleCheckout(paymentMethod) {
  // Validar que solo clientes puedan realizar compras
  if (!AppState.user) {
    showError('Debes iniciar sesión para realizar una compra');
    navigateTo('login');
    return;
  }
  
  if (AppState.user.role !== 'cliente') {
    showError('Solo los clientes pueden realizar compras');
    return;
  }
  
  // Validar que el carrito no esté vacío
  if (!AppState.cart || AppState.cart.length === 0) {
    showError('El carrito está vacío');
    navigateTo('cart');
    return;
  }
  
  // Validar método de pago
  if (!paymentMethod) {
    showError('Debes seleccionar un método de pago');
    return;
  }
  
  // Validar stock de todos los productos
  for (const item of AppState.cart) {
    if (item.quantity > item.product.stock) {
      showError(`El producto "${item.product.name}" no tiene suficiente stock disponible`);
      navigateTo('cart');
      return;
    }
  }
  
  const newOrder = {
    id: `ORD-${Date.now()}`,
    date: new Date().toISOString(),
    status: 'pending',
    total: AppState.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    items: [...AppState.cart],
    paymentMethod,
    userId: AppState.user.id
  };
  
  // Guardar el pedido en localStorage
  saveOrder(newOrder);
  
  // Actualizar el estado local
  AppState.orders = [newOrder, ...AppState.orders];
  
  // Actualizar stock de productos
  AppState.cart.forEach(item => {
    const product = AppState.products.find(p => p.id === item.product.id);
    if (product) {
      product.stock -= item.quantity;
      saveProduct(product);
    }
  });
  
  // Limpiar el carrito
  AppState.cart = [];
  clearUserCart(AppState.user.id);
  
  updateCartBadge();
  showSuccess('Compra registrada exitosamente');
  navigateTo('order-history');
}

function handleUpdateProfile(updatedUser) {
  AppState.user = updatedUser;
  updateCurrentUserProfile(updatedUser);
  render();
}

// ============= RENDERIZADO DE VISTAS =============

// Login
function renderLogin() {
  return `
    <div class="min-h-screen flex">
      <div class="hidden lg:block lg:w-1/2 relative bg-cover bg-center" style="background-image: url('https://images.unsplash.com/photo-1618254676841-71055a17efc2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHZlZ2V0YWJsZXMlMjBmYXJtJTIwZmllbGR8ZW58MXx8fHwxNzY0MjI0ODk0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral')">
        <div class="absolute inset-0 bg-gradient-to-br from-green-900/90 to-emerald-900/90 flex flex-col items-center justify-center p-12 text-white">
          <svg class="w-20 h-20 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
          </svg>
          <h1 class="text-4xl mb-4 text-center">Bienvenido a Agroverde</h1>
          <p class="text-xl text-center text-green-100 max-w-md">
            La plataforma líder en comercio electrónico de productos agrícolas frescos y de calidad
          </p>
          <div class="mt-12 space-y-4 text-green-100">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 bg-green-600/30 rounded-full flex items-center justify-center">✓</div>
              <p>Productos frescos directamente del campo</p>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 bg-green-600/30 rounded-full flex items-center justify-center">✓</div>
              <p>Conectamos agricultores con compradores</p>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 bg-green-600/30 rounded-full flex items-center justify-center">✓</div>
              <p>Pagos seguros y entrega garantizada</p>
            </div>
          </div>
        </div>
      </div>
      <div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div class="w-full max-w-md">
          <div class="mb-8 text-center">
            <img src="src/assets/22ae1254a2fab07b790369d7d41cd2cd4041568a.png" alt="Agroverde" class="h-12 mx-auto mb-6">
            <h2 class="text-green-600 mb-2">Iniciar Sesión</h2>
            <p class="text-gray-600">Ingresa tus credenciales para continuar</p>
          </div>
          <form id="login-form" class="space-y-5">
            <div id="login-error" class="hidden p-4 bg-red-50 border border-red-200 rounded-lg text-red-800"></div>
            <div class="space-y-2">
              <label for="login-email" class="block text-sm font-medium">Correo electrónico</label>
              <input id="login-email" type="email" placeholder="tu@correo.com" class="w-full h-11 px-3 border border-gray-300 rounded-md" required>
            </div>
            <div id="unique-id-container" class="space-y-2 hidden">
              <label for="login-unique-id" class="block text-sm font-medium">ID Único</label>
              <input id="login-unique-id" type="text" placeholder="Ej: ADM-001, VEN-001" class="w-full h-11 px-3 border border-gray-300 rounded-md">
              <p class="text-gray-600 text-sm">Este campo es requerido para cuentas @agroverde.com</p>
            </div>
            <div class="space-y-2">
              <label for="login-password" class="block text-sm font-medium">Contraseña</label>
              <input id="login-password" type="password" placeholder="••••••••" class="w-full h-11 px-3 border border-gray-300 rounded-md" required>
            </div>
            <div class="flex justify-end">
              <button type="button" onclick="navigateTo('forgot-password')" class="text-green-600 hover:underline">¿Olvidaste tu contraseña?</button>
            </div>
            <button type="submit" class="w-full h-11 bg-green-600 hover:bg-green-700 text-white rounded-md">Iniciar Sesión</button>
            <div class="text-center">
              <span class="text-gray-600">¿No tienes cuenta? </span>
              <button type="button" onclick="navigateTo('register')" class="text-green-600 hover:underline">Regístrate aquí</button>
            </div>
            <div class="mt-6 p-5 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200">
              <p class="text-green-800 mb-3"><strong>Usuarios de prueba:</strong></p>
              <div class="space-y-3">
                <div class="bg-white p-3 rounded border border-green-100">
                  <p class="text-green-700">👤 <strong>Administrador</strong></p>
                  <p>📧 comprador@agroverde.com</p>
                  <p>🔑 123456</p>
                  <p>🆔 ADM-001</p>
                </div>
                <div class="bg-white p-3 rounded border border-blue-100">
                  <p class="text-blue-700">👤 <strong>Vendedor</strong></p>
                  <p>📧 vendedor@agroverde.com</p>
                  <p>🔑 123456</p>
                  <p>🆔 VEN-001</p>
                </div>
                <div class="bg-white p-3 rounded border border-gray-100">
                  <p class="text-gray-700">👤 <strong>Cliente</strong></p>
                  <p>📧 cliente@gmail.com</p>
                  <p>🔑 123456</p>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

// Setup login form
function setupLoginForm() {
  const form = document.getElementById('login-form');
  const emailInput = document.getElementById('login-email');
  const uniqueIdContainer = document.getElementById('unique-id-container');
  const errorDiv = document.getElementById('login-error');
  
  if (!form || !emailInput) return;
  
  // Detectar dominio @agroverde.com
  emailInput.addEventListener('input', (e) => {
    const email = e.target.value.toLowerCase();
    if (email.endsWith('@agroverde.com')) {
      if (uniqueIdContainer) uniqueIdContainer.classList.remove('d-none');
    } else {
      if (uniqueIdContainer) uniqueIdContainer.classList.add('d-none');
    }
  });
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const uniqueIdInput = document.getElementById('login-unique-id');
    const uniqueId = uniqueIdInput ? uniqueIdInput.value : '';
    
    const isAgroverdeDomain = email.toLowerCase().endsWith('@agroverde.com');
    
    if (!email || !password) {
      if (errorDiv) {
        errorDiv.textContent = 'Faltan campos por completar';
        errorDiv.classList.remove('d-none');
      }
      return;
    }
    
    if (isAgroverdeDomain && !uniqueId) {
      if (errorDiv) {
        errorDiv.textContent = 'Debes ingresar tu ID único';
        errorDiv.classList.remove('d-none');
      }
      return;
    }
    
    // Usar API REST para login (si está disponible)
    if (typeof API !== 'undefined' && API.auth) {
      // Usar API (método moderno con Node.js)
      API.auth.login(email, password, isAgroverdeDomain ? uniqueId : null)
        .then(result => {
          // Si la API indica que use localStorage, usar método anterior
          if (result.useLocalStorage || !result.success) {
            // Fallback a localStorage
            const user = findUserByCredentials(email, password, uniqueId);
            if (user) {
              const { password: _, ...userData } = user;
              handleLogin(userData);
            } else {
              if (errorDiv) {
                errorDiv.textContent = result.message || 'Usuario o contraseña incorrectos';
                errorDiv.classList.remove('d-none');
              }
            }
          } else if (result.success && result.data) {
            // Guardar token
            if (result.data.token) {
              localStorage.setItem('token', result.data.token);
            }
            handleLogin(result.data.user || result.data);
          } else {
            if (errorDiv) {
              errorDiv.textContent = result.message || 'Usuario o contraseña incorrectos';
              errorDiv.classList.remove('d-none');
            }
          }
        })
        .catch(error => {
          console.warn('API no disponible, usando localStorage:', error);
          // Fallback a localStorage
          const user = findUserByCredentials(email, password, uniqueId);
          if (user) {
            const { password: _, ...userData } = user;
            handleLogin(userData);
          } else {
            if (errorDiv) {
              errorDiv.textContent = 'Usuario o contraseña incorrectos';
              errorDiv.classList.remove('d-none');
            }
          }
        });
    } else {
      // Fallback al método anterior (localStorage)
      const user = findUserByCredentials(email, password, uniqueId);
      if (user) {
        const { password: _, ...userData } = user;
        handleLogin(userData);
      } else {
        if (errorDiv) {
          errorDiv.textContent = 'Usuario o contraseña incorrectos';
          errorDiv.classList.remove('d-none');
        }
      }
    }
  });
}

// Register - simplificado por espacio
function renderRegister() {
  return `
    <div class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-green-50 to-emerald-50">
      <div class="w-full max-w-2xl bg-white rounded-lg shadow-lg p-8">
        <div class="text-center mb-6">
          <img src="src/assets/22ae1254a2fab07b790369d7d41cd2cd4041568a.png" alt="Agroverde" class="h-12 mx-auto mb-4">
          <h2 class="text-green-600 mb-2">Crear Cuenta</h2>
          <p class="text-gray-600">Completa el formulario para registrarte</p>
        </div>
        <div id="register-error" class="hidden p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 mb-4"></div>
        <form id="register-form" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Nombre completo</label>
              <input id="reg-name" type="text" class="w-full h-11 px-3 border border-gray-300 rounded-md" required>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Teléfono</label>
              <input id="reg-phone" type="tel" class="w-full h-11 px-3 border border-gray-300 rounded-md" required>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Correo electrónico</label>
              <input id="reg-email" type="email" class="w-full h-11 px-3 border border-gray-300 rounded-md" required>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Rol</label>
              <select id="reg-role" class="w-full h-11 px-3 border border-gray-300 rounded-md" required>
                <option value="">Selecciona un rol</option>
                <option value="cliente">Cliente</option>
                <option value="vendedor">Vendedor</option>
                <option value="administrador">Administrador</option>
              </select>
            </div>
            <div id="reg-unique-id-container" class="hidden">
              <label class="block text-sm font-medium mb-1">ID Único</label>
              <input id="reg-unique-id" type="text" placeholder="ADM-001 o VEN-001" class="w-full h-11 px-3 border border-gray-300 rounded-md">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Contraseña</label>
              <input id="reg-password" type="password" class="w-full h-11 px-3 border border-gray-300 rounded-md" required>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Confirmar contraseña</label>
              <input id="reg-confirm-password" type="password" class="w-full h-11 px-3 border border-gray-300 rounded-md" required>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Dirección</label>
              <input id="reg-address" type="text" class="w-full h-11 px-3 border border-gray-300 rounded-md">
            </div>
          </div>
          <button type="submit" class="w-full h-11 bg-green-600 hover:bg-green-700 text-white rounded-md">Registrarse</button>
          <div class="text-center">
            <button type="button" onclick="navigateTo('login')" class="text-green-600 hover:underline">¿Ya tienes cuenta? Inicia sesión</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// Setup register form
function setupRegisterForm() {
  const form = document.getElementById('register-form');
  const roleSelect = document.getElementById('reg-role');
  
  if (!form || !roleSelect) return;
  
  // Obtener contenedores de campos
  const baseFields = document.getElementById('base-fields');
  const adminFields = document.getElementById('admin-fields');
  const clientFields = document.getElementById('client-fields');
  const sellerFields = document.getElementById('seller-fields');
  const errorDiv = document.getElementById('register-error');
  const successDiv = document.getElementById('register-success');
  
  // Función para ocultar todos los campos
  function hideAllFields() {
    if (baseFields) baseFields.classList.add('d-none');
    if (adminFields) adminFields.classList.add('d-none');
    if (clientFields) clientFields.classList.add('d-none');
    if (sellerFields) sellerFields.classList.add('d-none');
  }
  
  // Manejar cambio de rol
  roleSelect.addEventListener('change', (e) => {
    const role = e.target.value;
    hideAllFields();
    
    if (!role) {
      if (baseFields) baseFields.classList.remove('d-none');
    } else if (role === 'administrador') {
      if (adminFields) adminFields.classList.remove('d-none');
    } else if (role === 'cliente') {
      if (clientFields) clientFields.classList.remove('d-none');
    } else if (role === 'vendedor') {
      if (sellerFields) sellerFields.classList.remove('d-none');
    }
  });
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const role = roleSelect.value;
    
    if (!role) {
      if (errorDiv) {
        errorDiv.textContent = 'Selecciona un rol';
        errorDiv.classList.remove('d-none');
      }
      if (successDiv) successDiv.classList.add('d-none');
      return;
    }
    
    let name, email, phone, password, confirmPassword, address, uniqueId;
    
    // Obtener valores según el rol
    if (role === 'administrador') {
      name = document.getElementById('reg-admin-name')?.value || '';
      email = document.getElementById('reg-admin-email')?.value || '';
      phone = document.getElementById('reg-admin-phone')?.value || '';
      password = document.getElementById('reg-admin-password')?.value || '';
      confirmPassword = document.getElementById('reg-admin-confirm-password')?.value || '';
      uniqueId = document.getElementById('reg-admin-unique-id')?.value || '';
      address = '';
    } else if (role === 'cliente') {
      name = document.getElementById('reg-client-name')?.value || '';
      email = document.getElementById('reg-client-email')?.value || '';
      phone = document.getElementById('reg-client-phone')?.value || '';
      password = document.getElementById('reg-client-password')?.value || '';
      confirmPassword = document.getElementById('reg-client-confirm-password')?.value || '';
      address = document.getElementById('reg-client-address')?.value || '';
      uniqueId = undefined;
    } else if (role === 'vendedor') {
      name = document.getElementById('reg-seller-name')?.value || '';
      email = document.getElementById('reg-seller-email')?.value || '';
      phone = document.getElementById('reg-seller-phone')?.value || '';
      password = document.getElementById('reg-seller-password')?.value || '';
      confirmPassword = document.getElementById('reg-seller-confirm-password')?.value || '';
      uniqueId = document.getElementById('reg-seller-unique-id')?.value || '';
      address = '';
    } else {
      name = document.getElementById('reg-name')?.value || '';
      phone = document.getElementById('reg-phone')?.value || '';
      email = '';
      password = '';
      confirmPassword = '';
      address = '';
      uniqueId = undefined;
    }
    
    // Validaciones básicas
    if (!name || !phone) {
      if (errorDiv) {
        errorDiv.textContent = 'Faltan campos por completar';
        errorDiv.classList.remove('d-none');
      }
      if (successDiv) successDiv.classList.add('d-none');
      return;
    }
    
    // Validaciones según rol
    if (role === 'administrador' || role === 'vendedor' || role === 'cliente') {
      if (!email || !password || !confirmPassword) {
        if (errorDiv) {
          errorDiv.textContent = 'Faltan campos por completar';
          errorDiv.classList.remove('d-none');
        }
        if (successDiv) successDiv.classList.add('d-none');
        return;
      }
      
      if (password !== confirmPassword) {
        if (errorDiv) {
          errorDiv.textContent = 'Las contraseñas no coinciden';
          errorDiv.classList.remove('d-none');
        }
        if (successDiv) successDiv.classList.add('d-none');
        return;
      }
      
      if (password.length < 6) {
        if (errorDiv) {
          errorDiv.textContent = 'La contraseña debe tener al menos 6 caracteres';
          errorDiv.classList.remove('d-none');
        }
        if (successDiv) successDiv.classList.add('d-none');
        return;
      }
      
      // Validar ID único para administrador y vendedor
      if ((role === 'administrador' || role === 'vendedor') && !uniqueId) {
        if (errorDiv) {
          errorDiv.textContent = 'El ID único es obligatorio para este rol';
          errorDiv.classList.remove('d-none');
        }
        if (successDiv) successDiv.classList.add('d-none');
        return;
      }
      
      // Validar dirección para cliente
      if (role === 'cliente' && !address) {
        if (errorDiv) {
          errorDiv.textContent = 'La dirección es obligatoria para clientes';
          errorDiv.classList.remove('d-none');
        }
        if (successDiv) successDiv.classList.add('d-none');
        return;
      }
      
      // Validar email según rol
      if ((role === 'vendedor' || role === 'administrador') && !email.toLowerCase().endsWith('@agroverde.com')) {
        if (errorDiv) {
          errorDiv.textContent = 'Los ' + role + 's deben usar un correo @agroverde.com';
          errorDiv.classList.remove('d-none');
        }
        if (successDiv) successDiv.classList.add('d-none');
        return;
      }
      
      // Validar ID único
      if ((role === 'vendedor' || role === 'administrador')) {
        if (!uniqueId) {
          if (errorDiv) {
            errorDiv.textContent = 'El ID único es requerido';
            errorDiv.classList.remove('d-none');
          }
          if (successDiv) successDiv.classList.add('d-none');
          return;
        }
        
        if (role === 'vendedor' && !uniqueId.match(/^VEN-\d{3}$/)) {
          if (errorDiv) {
            errorDiv.textContent = 'El ID único debe tener el formato VEN-XXX';
            errorDiv.classList.remove('d-none');
          }
          if (successDiv) successDiv.classList.add('d-none');
          return;
        }
        
        if (role === 'administrador' && !uniqueId.match(/^ADM-\d{3}$/)) {
          if (errorDiv) {
            errorDiv.textContent = 'El ID único debe tener el formato ADM-XXX';
            errorDiv.classList.remove('d-none');
          }
          if (successDiv) successDiv.classList.add('d-none');
          return;
        }
      }
      
      // Validar dirección para cliente
      if (role === 'cliente' && !address) {
        if (errorDiv) {
          errorDiv.textContent = 'La dirección es requerida';
          errorDiv.classList.remove('d-none');
        }
        if (successDiv) successDiv.classList.add('d-none');
        return;
      }
    }
    
    // Intentar usar AuthController si está disponible, sino usar método anterior
    // Usar API REST para registro (si está disponible)
    if (typeof API !== 'undefined' && API.auth) {
      // Usar API (método moderno con Node.js)
      const userData = {
        name,
        email: email || undefined,
        phone,
        address: address || undefined,
        password: password || undefined,
        role,
        uniqueId: uniqueId || undefined
      };
      
      API.auth.register(userData)
        .then(result => {
          // Si la API indica que use localStorage, usar método anterior
          if (result.useLocalStorage || !result.success) {
            // Fallback a localStorage
            const users = getUsers();
            if (users.find(u => u.email === email)) {
              if (errorDiv) {
                errorDiv.textContent = 'Este correo electrónico ya está registrado';
                errorDiv.classList.remove('d-none');
              }
              if (successDiv) successDiv.classList.add('d-none');
              return;
            }
            
            const newUser = {
              id: Date.now().toString(),
              name,
              email: email || undefined,
              phone,
              address: address || '',
              password: password || undefined,
              role,
              uniqueId: uniqueId || undefined
            };
            
            saveUser(newUser);
            
            if (successDiv) {
              successDiv.classList.remove('d-none');
              if (errorDiv) errorDiv.classList.add('d-none');
            }
            
            setTimeout(() => {
              handleRegister(newUser);
            }, 1000);
          } else if (result.success && result.data) {
            // Guardar token
            if (result.data.token) {
              localStorage.setItem('token', result.data.token);
            }
            if (successDiv) {
              successDiv.classList.remove('d-none');
              if (errorDiv) errorDiv.classList.add('d-none');
            }
            setTimeout(() => {
              handleRegister(result.data.user || result.data);
            }, 1000);
          } else {
            if (errorDiv) {
              errorDiv.textContent = result.message || 'Error al crear la cuenta';
              errorDiv.classList.remove('d-none');
            }
            if (successDiv) successDiv.classList.add('d-none');
          }
        })
        .catch(error => {
          console.warn('API no disponible, usando localStorage:', error);
          // Fallback a localStorage
          const users = getUsers();
          if (users.find(u => u.email === email)) {
            if (errorDiv) {
              errorDiv.textContent = 'Este correo electrónico ya está registrado';
              errorDiv.classList.remove('d-none');
            }
            if (successDiv) successDiv.classList.add('d-none');
            return;
          }
          
          const newUser = {
            id: Date.now().toString(),
            name,
            email: email || undefined,
            phone,
            address: address || '',
            password: password || undefined,
            role,
            uniqueId: uniqueId || undefined
          };
          
          saveUser(newUser);
          
          if (successDiv) {
            successDiv.classList.remove('d-none');
            if (errorDiv) errorDiv.classList.add('d-none');
          }
          
          setTimeout(() => {
            handleRegister(newUser);
          }, 1000);
        });
    } else {
      // Fallback al método anterior (compatibilidad)
      const users = getUsers();
      if (users.find(u => u.email === email)) {
        if (errorDiv) {
          errorDiv.textContent = 'Este correo electrónico ya está registrado';
          errorDiv.classList.remove('d-none');
        }
        if (successDiv) successDiv.classList.add('d-none');
        return;
      }
      
      // Crear usuario
      const newUser = {
        id: Date.now().toString(),
        name,
        email: email || undefined,
        phone,
        address: address || '',
        password: password || undefined,
        role,
        uniqueId: uniqueId || undefined
      };
      
      saveUser(newUser);
      
      if (successDiv) {
        successDiv.classList.remove('d-none');
        if (errorDiv) errorDiv.classList.add('d-none');
      }
      
      // Redirigir después de un breve delay
      setTimeout(() => {
        handleRegister(newUser);
      }, 1000);
    }
  });
}

// Forgot Password
function renderForgotPassword() {
  return `
    <div class="min-h-screen flex items-center justify-center p-4">
      <div class="w-full max-w-md bg-white rounded-lg shadow-lg p-8">
        <div class="text-center mb-6">
          <img src="src/assets/22ae1254a2fab07b790369d7d41cd2cd4041568a.png" alt="Agroverde" class="h-12 mx-auto mb-4">
          <h2 class="text-green-600 mb-2">Recuperar Contraseña</h2>
          <p class="text-gray-600">Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña</p>
        </div>
        <div id="forgot-error" class="hidden p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 mb-4"></div>
        <div id="forgot-success" class="hidden p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 mb-4">
          <p>¡Correo enviado! Revisa tu bandeja de entrada.</p>
        </div>
        <form id="forgot-form" class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Correo electrónico</label>
            <input id="forgot-email" type="email" placeholder="tu@correo.com" class="w-full h-11 px-3 border border-gray-300 rounded-md" required>
          </div>
          <button type="submit" class="w-full h-11 bg-green-600 hover:bg-green-700 text-white rounded-md">Enviar enlace de recuperación</button>
          <div class="text-center">
            <button type="button" onclick="navigateTo('login')" class="text-green-600 hover:underline">Volver al inicio de sesión</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// Setup forgot password form
function setupForgotPasswordForm() {
  const form = document.getElementById('forgot-form');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('forgot-email').value;
    const errorDiv = document.getElementById('forgot-error');
    const successDiv = document.getElementById('forgot-success');
    const REGISTERED_EMAILS = ['comprador@agroverde.com', 'vendedor@agroverde.com'];
    
    if (!email) {
      errorDiv.textContent = 'Ingresa tu correo electrónico';
      errorDiv.classList.remove('hidden');
      successDiv.classList.add('hidden');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errorDiv.textContent = 'Ingresa un correo electrónico válido';
      errorDiv.classList.remove('hidden');
      successDiv.classList.add('hidden');
      return;
    }
    
    if (!REGISTERED_EMAILS.includes(email)) {
      errorDiv.textContent = 'Correo no registrado';
      errorDiv.classList.remove('hidden');
      successDiv.classList.add('hidden');
      return;
    }
    
    errorDiv.classList.add('hidden');
    successDiv.classList.remove('hidden');
  });
}

// Continuará con más vistas - agregar funciones de renderizado para:
// - ProductCatalog
// - ProductDetail
// - Cart
// - Checkout
// - ClientDashboard
// - SellerDashboard
// - AdminDashboard
// - Profile
// - OrderHistory
// - RegisterProduct
// - MyProducts
// - ReceivedOrders
// - SalesHistory
// - UserManagement
// - ProductManagement
// - OrderManagement
// - Reports

// ============= PRODUCTOS =============

function renderProductCatalog() {
  const products = AppState.products || [];
  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];
  
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-green-600">Catálogo de Productos</h1>
        <p class="text-gray-600 mt-2">Productos frescos directo del campo a tu mesa</p>
      </div>
      
      <div class="flex flex-col md:flex-row gap-4">
        <div class="flex-1 relative">
          <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 icon text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
          <input id="search-products" type="text" placeholder="Buscar productos..." class="form-input pl-10" />
        </div>
        <div class="flex items-center gap-2">
          <svg class="icon text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path>
          </svg>
          <select id="filter-category" class="form-input" style="width: 180px;">
            <option value="all">Todas las categorías</option>
            ${categories.filter(c => c !== 'all').map(cat => `<option value="${cat}">${cat}</option>`).join('')}
          </select>
        </div>
      </div>
      
      <div id="products-container">
        ${renderProductsList(products)}
      </div>
    </div>
  `;
}

function renderProductsList(products) {
  if (products.length === 0) {
    return `
      <div class="card">
        <div class="py-12 text-center">
          <p class="text-gray-500">No hay productos disponibles</p>
        </div>
      </div>
    `;
  }
  
  return `
    <p class="text-gray-600">Mostrando ${products.length} producto${products.length !== 1 ? 's' : ''}</p>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      ${products.map(product => `
        <div class="card cursor-pointer hover:shadow-lg transition-shadow" onclick="handleProductClickById('${product.id}')">
          <div class="aspect-video w-full overflow-hidden rounded-t-lg">
            <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover hover:scale-105 transition-transform" onerror="this.src='https://via.placeholder.com/400x300?text=Sin+Imagen'">
          </div>
          <div class="p-4 space-y-3">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <h3>${product.name}</h3>
                <span class="inline-block mt-1 px-2 py-1 text-xs border rounded">${product.category}</span>
              </div>
            </div>
            <div class="flex items-center gap-2 text-gray-600">
              <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
              <span>${product.origin}</span>
            </div>
            <div class="flex items-center justify-between pt-2 border-t">
              <div>
                <span class="text-green-600">$${product.price}</span>
                <span class="text-gray-500"> / ${product.unit}</span>
                <p class="text-gray-500 mt-1">Stock: ${product.stock} ${product.unit}</p>
              </div>
              <button onclick="event.stopPropagation(); handleQuickAdd('${product.id}')" class="btn btn-primary" ${product.stock === 0 ? 'disabled' : ''}>
                <svg class="icon mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                </svg>
                Agregar
              </button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function handleQuickAdd(productId) {
  const product = AppState.products.find(p => p.id === productId);
  if (product && product.stock > 0) {
    const success = handleAddToCart(product, 1);
    if (success) {
      const btn = event.target.closest('button');
      if (btn) {
        const originalText = btn.innerHTML;
        btn.innerHTML = '¡Agregado!';
        btn.disabled = true;
        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.disabled = false;
        }, 1000);
      }
    }
  } else {
    alert('Producto no disponible');
  }
}

// Setup product catalog filters
function setupProductCatalogFilters() {
  const searchInput = document.getElementById('search-products');
  const categorySelect = document.getElementById('filter-category');
  const container = document.getElementById('products-container');
  
  if (!searchInput || !categorySelect || !container) return;
  
  const filterProducts = () => {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategory = categorySelect.value;
    
    const filtered = AppState.products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
                           product.description.toLowerCase().includes(searchTerm) ||
                           product.seller.toLowerCase().includes(searchTerm);
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
    
    container.innerHTML = renderProductsList(filtered);
  };
  
  searchInput.addEventListener('input', filterProducts);
  categorySelect.addEventListener('change', filterProducts);
}

function renderProductDetail() {
  const product = AppState.selectedProduct;
  if (!product) {
    return `
      <div class="card">
        <div class="py-12 text-center">
          <p class="text-gray-500">Producto no disponible</p>
          <button onclick="navigateTo('catalog')" class="btn btn-primary mt-4">Volver al catálogo</button>
        </div>
      </div>
    `;
  }
  
  return `
    <div class="space-y-6">
      <button onclick="navigateTo('catalog')" class="btn btn-secondary">
        <svg class="icon mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
        </svg>
        Volver al catálogo
      </button>
      
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div class="space-y-4">
          <div class="aspect-square w-full overflow-hidden rounded-lg border">
            <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/600x600?text=Sin+Imagen'">
          </div>
        </div>
        
        <div class="space-y-6">
          <div>
            <span class="inline-block mb-2 px-2 py-1 text-xs border rounded">${product.category}</span>
            <h1 class="text-green-600">${product.name}</h1>
            <div class="flex items-center gap-2 text-gray-600 mt-2">
              <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
              <span>${product.origin}</span>
            </div>
          </div>
          
          <div class="card">
            <div class="p-6 space-y-4">
              <div>
                <span class="text-green-600">$${product.price}</span>
                <span class="text-gray-500"> por ${product.unit}</span>
              </div>
              <div class="flex items-center gap-2 text-gray-600">
                <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                </svg>
                <span>Stock disponible: ${product.stock} ${product.unit}</span>
              </div>
              <div class="flex items-center gap-2 text-gray-600">
                <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
                <span>Vendedor: ${product.seller}</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 class="mb-2">Descripción</h3>
            <p class="text-gray-600">${product.description}</p>
          </div>
          
          <div class="card">
            <div class="p-6 space-y-4">
              <div>
                <label class="block mb-2">Cantidad</label>
                <div class="flex items-center gap-3">
                  <button onclick="updateProductQuantity(-1)" class="btn btn-secondary" id="qty-minus">-</button>
                  <input type="number" id="product-quantity" value="1" min="1" max="${product.stock}" class="form-input text-center" style="width: 80px;">
                  <button onclick="updateProductQuantity(1)" class="btn btn-secondary" id="qty-plus">+</button>
                  <span class="text-gray-600">${product.unit}</span>
                </div>
              </div>
              <div class="flex items-center justify-between pt-4 border-t">
                <div>
                  <p class="text-gray-600">Total</p>
                  <span class="text-green-600" id="product-total">$${product.price}</span>
                </div>
                <button onclick="addProductToCart()" class="btn btn-primary" ${product.stock === 0 ? 'disabled' : ''}>
                  <svg class="icon mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                  Agregar al carrito
                </button>
              </div>
            </div>
          </div>
          
          ${product.stock === 0 ? `
            <div class="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p class="text-red-800">Producto no disponible actualmente</p>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function updateProductQuantity(change) {
  const input = document.getElementById('product-quantity');
  const product = AppState.selectedProduct;
  if (!input || !product) return;
  
  let qty = parseInt(input.value) || 1;
  qty = Math.max(1, Math.min(product.stock, qty + change));
  input.value = qty;
  
  const totalEl = document.getElementById('product-total');
  if (totalEl) totalEl.textContent = '$' + (product.price * qty).toFixed(2);
  
  const minusBtn = document.getElementById('qty-minus');
  const plusBtn = document.getElementById('qty-plus');
  if (minusBtn) minusBtn.disabled = qty <= 1;
  if (plusBtn) plusBtn.disabled = qty >= product.stock;
}

function addProductToCart() {
  // Validar que solo clientes puedan agregar al carrito
  if (!AppState.user) {
    showError('Debes iniciar sesión para agregar productos al carrito');
    navigateTo('login');
    return;
  }
  
  if (AppState.user.role !== 'cliente') {
    showError('Solo los clientes pueden agregar productos al carrito');
    return;
  }
  
  const product = AppState.selectedProduct;
  if (!product) {
    showError('Producto no disponible');
    return;
  }
  
  const input = document.getElementById('product-quantity');
  const quantity = parseInt(input?.value) || 1;
  
  if (!quantity || quantity <= 0) {
    showError('La cantidad debe ser mayor a cero');
    return;
  }
  
  if (product.stock === 0) {
    showError('Producto no disponible');
    return;
  }
  
  if (quantity > product.stock) {
    showError(`Cantidad no disponible. Stock disponible: ${product.stock}`);
    return;
  }
  
  const success = handleAddToCart(product, quantity);
  if (success) {
    if (input) input.value = 1;
    updateProductQuantity(0);
  }
}

// ============= CARRITO =============

function renderCart() {
  const cart = AppState.cart || [];
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shipping = subtotal > 100 ? 0 : 15;
  const total = subtotal + shipping;
  
  if (cart.length === 0) {
    return `
      <div class="max-w-2xl mx-auto">
        <div class="card">
          <div class="py-12 text-center space-y-4">
            <div class="flex justify-center">
              <div class="bg-gray-100 p-6 rounded-full">
                <svg class="icon-3xl text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
              </div>
            </div>
            <div>
              <h2>El carrito está vacío</h2>
              <p class="text-gray-600 mt-2">Agrega productos para comenzar tu compra</p>
            </div>
            <button onclick="navigateTo('catalog')" class="btn btn-primary">Ver productos</button>
          </div>
        </div>
      </div>
    `;
  }
  
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-green-600">Carrito de Compras</h1>
        <p class="text-gray-600 mt-2">${cart.length} producto${cart.length !== 1 ? 's' : ''} en tu carrito</p>
      </div>
      
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-4">
          ${cart.map(item => `
            <div class="card">
              <div class="p-4">
                <div class="flex gap-4">
                  <div class="w-24 h-24 flex-shrink-0 rounded overflow-hidden">
                    <img src="${item.product.image}" alt="${item.product.name}" class="w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/100?text=Sin+Imagen'">
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-start justify-between">
                      <div class="flex-1">
                        <h3>${item.product.name}</h3>
                        <p class="text-gray-600 mt-1">$${item.product.price} / ${item.product.unit}</p>
                        <p class="text-gray-500">Vendedor: ${item.product.seller}</p>
                      </div>
                      <button onclick="removeCartItem('${item.product.id}', '${item.product.name.replace(/'/g, "\\'")}')" class="text-red-600 hover:text-red-700">
                        <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                      </button>
                    </div>
                    <div class="flex items-center gap-3 mt-4">
                      <button onclick="updateCartItemQty('${item.product.id}', ${item.quantity - 1})" class="btn btn-secondary">-</button>
                      <input type="number" value="${item.quantity}" onchange="updateCartItemQty('${item.product.id}', parseInt(this.value) || 1)" class="form-input text-center" style="width: 64px;" min="1" max="${item.product.stock}">
                      <button onclick="updateCartItemQty('${item.product.id}', ${item.quantity + 1})" class="btn btn-secondary" ${item.quantity >= item.product.stock ? 'disabled' : ''}>+</button>
                      <span class="text-gray-600">${item.product.unit}</span>
                    </div>
                    ${item.quantity >= item.product.stock ? '<p class="text-orange-600 mt-2">Stock máximo alcanzado</p>' : ''}
                  </div>
                  <div class="text-right">
                    <span class="text-green-600">$${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
        
        <div>
          <div class="card sticky top-20">
            <div class="p-6 space-y-4">
              <h3>Resumen de Compra</h3>
              <div class="space-y-2 py-4 border-y">
                <div class="flex justify-between">
                  <span class="text-gray-600">Subtotal</span>
                  <span>$${subtotal.toFixed(2)}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Envío</span>
                  <span>${shipping === 0 ? 'Gratis' : '$' + shipping.toFixed(2)}</span>
                </div>
                ${shipping === 0 ? '<p class="text-green-600">¡Envío gratis en compras mayores a $100!</p>' : ''}
              </div>
              <div class="flex justify-between">
                <span>Total</span>
                <span class="text-green-600">$${total.toFixed(2)}</span>
              </div>
              <button onclick="navigateTo('checkout')" class="btn btn-primary w-full">
                Proceder al pago
                <svg class="icon ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                </svg>
              </button>
              <button onclick="navigateTo('catalog')" class="btn btn-secondary w-full">Continuar comprando</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function removeCartItem(productId, productName) {
  if (confirm(`¿Deseas eliminar "${productName}" del carrito?`)) {
    handleRemoveFromCart(productId);
  }
}

function updateCartItemQty(productId, quantity) {
  handleUpdateQuantity(productId, quantity);
}

// ============= CHECKOUT =============

function renderCheckout() {
  const cart = AppState.cart || [];
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shipping = subtotal > 100 ? 0 : 15;
  const total = subtotal + shipping;
  
  return `
    <div class="max-w-4xl mx-auto space-y-6">
      <button onclick="navigateTo('cart')" class="btn btn-secondary">
        <svg class="icon mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
        </svg>
        Volver al carrito
      </button>
      
      <h1 class="text-green-600">Método de Pago</h1>
      
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-4">
          <div class="card">
            <div class="p-6">
              <h3 class="mb-4">Selecciona tu método de pago</h3>
              <div class="space-y-3">
                <label class="flex items-start gap-3 p-4 rounded-lg border-2 border-green-500 bg-green-50 cursor-pointer">
                  <input type="radio" name="payment-method" value="credit-card" checked class="mt-1">
                  <div class="flex-1">
                    <div class="flex items-center gap-2">
                      <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                      </svg>
                      <span>Tarjeta de Crédito</span>
                    </div>
                    <p class="text-gray-600 mt-1">Visa, Mastercard, American Express</p>
                  </div>
                </label>
                <label class="flex items-start gap-3 p-4 rounded-lg border-2 border-gray-200 hover:border-gray-300 cursor-pointer">
                  <input type="radio" name="payment-method" value="debit-card" class="mt-1">
                  <div class="flex-1">
                    <div class="flex items-center gap-2">
                      <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                      </svg>
                      <span>Tarjeta de Débito</span>
                    </div>
                    <p class="text-gray-600 mt-1">Débito inmediato</p>
                  </div>
                </label>
                <label class="flex items-start gap-3 p-4 rounded-lg border-2 border-gray-200 hover:border-gray-300 cursor-pointer">
                  <input type="radio" name="payment-method" value="cash" class="mt-1">
                  <div class="flex-1">
                    <div class="flex items-center gap-2">
                      <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path>
                      </svg>
                      <span>Efectivo contra entrega</span>
                    </div>
                    <p class="text-gray-600 mt-1">Paga al recibir tu pedido</p>
                  </div>
                </label>
              </div>
              <button onclick="proceedToPayment()" class="btn btn-primary w-full mt-6">Continuar</button>
            </div>
          </div>
        </div>
        
        <div>
          <div class="card">
            <div class="p-6 space-y-4">
              <h3>Resumen del Pedido</h3>
              <div class="space-y-2 py-4 border-y">
                <div class="flex justify-between">
                  <span class="text-gray-600">Subtotal</span>
                  <span>$${subtotal.toFixed(2)}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Envío</span>
                  <span>${shipping === 0 ? 'Gratis' : '$' + shipping.toFixed(2)}</span>
                </div>
              </div>
              <div class="flex justify-between">
                <span>Total</span>
                <span class="text-green-600">$${total.toFixed(2)}</span>
              </div>
              <div class="pt-4 border-t">
                <p class="text-gray-600">${cart.length} producto${cart.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function proceedToPayment() {
  const selectedMethod = document.querySelector('input[name="payment-method"]:checked');
  if (!selectedMethod) {
    alert('Por favor selecciona un método de pago');
    return;
  }
  
  const methodNames = {
    'credit-card': 'Tarjeta de Crédito',
    'debit-card': 'Tarjeta de Débito',
    'cash': 'Efectivo contra entrega'
  };
  
  const methodName = methodNames[selectedMethod.value] || selectedMethod.value;
  
  // Simular procesamiento
  if (confirm(`¿Confirmar pago de $${(AppState.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0) + (AppState.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0) > 100 ? 0 : 15)).toFixed(2)} con ${methodName}?`)) {
    handleCheckout(methodName);
  }
}

// ============= DASHBOARDS =============

function renderClientDashboard() {
  const orders = AppState.orders || [];
  const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const completedOrders = orders.filter(o => o.status === 'delivered');
  const totalSpent = orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0);
  const recentOrders = orders.slice(0, 3);
  
  const getStatusText = (status) => {
    const map = { pending: 'Recibido', processing: 'Preparando', shipped: 'En Camino', delivered: 'Entregado', cancelled: 'Cancelado' };
    return map[status] || status;
  };
  
  const getStatusColor = (status) => {
    const map = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return map[status] || 'bg-gray-100 text-gray-800';
  };
  
  return `
    <div class="space-y-6">
      <div class="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-8 text-white">
        <h1 class="mb-2">Bienvenido, ${AppState.user?.name || 'Usuario'}</h1>
        <p class="text-green-50">¿Qué deseas comprar hoy?</p>
        <button onclick="navigateTo('catalog')" class="btn mt-4 bg-white text-green-600 hover:bg-green-50">Explorar Productos</button>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Pedidos Activos</p>
              <p class="text-green-600 mt-1">${activeOrders.length}</p>
            </div>
            <div class="bg-yellow-100 p-3 rounded-lg">
              <svg class="icon-xl text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Pedidos Completados</p>
              <p class="text-green-600 mt-1">${completedOrders.length}</p>
            </div>
            <div class="bg-green-100 p-3 rounded-lg">
              <svg class="icon-xl text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Total de Pedidos</p>
              <p class="text-green-600 mt-1">${orders.length}</p>
            </div>
            <div class="bg-blue-100 p-3 rounded-lg">
              <svg class="icon-xl text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Total Gastado</p>
              <p class="text-green-600 mt-1">$${totalSpent.toFixed(2)}</p>
            </div>
            <div class="bg-purple-100 p-3 rounded-lg">
              <svg class="icon-xl text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="p-6 border-b">
          <div class="flex items-center justify-between">
            <h2>Pedidos Recientes</h2>
            <button onclick="navigateTo('order-history')" class="btn btn-secondary">Ver Todo</button>
          </div>
        </div>
        <div class="p-6">
          ${recentOrders.length === 0 ? `
            <div class="text-center py-12">
              <svg class="icon-3xl text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
              </svg>
              <p class="text-gray-500 mb-4">Aún no tienes pedidos</p>
              <button onclick="navigateTo('catalog')" class="btn btn-primary">Comenzar a Comprar</button>
            </div>
          ` : `
            <div class="space-y-4">
              ${recentOrders.map(order => `
                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer" onclick="navigateTo('order-history')">
                  <div class="flex items-center gap-4">
                    <div class="bg-green-100 p-3 rounded-lg">
                      <svg class="icon-lg text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                      </svg>
                    </div>
                    <div>
                      <p>${order.id}</p>
                      <p class="text-gray-500">${new Date(order.date).toLocaleDateString('es-ES')}</p>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="mb-1">$${order.total.toFixed(2)}</p>
                    <span class="inline-block px-3 py-1 rounded-full text-xs ${getStatusColor(order.status)}">${getStatusText(order.status)}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

function renderSellerDashboard() {
  const products = AppState.products || [];
  const myProducts = products.filter(p => p.sellerId === AppState.user?.id).slice(0, 5);
  const totalProducts = products.filter(p => p.sellerId === AppState.user?.id).length;
  const activeProducts = myProducts.filter(p => p.stock > 0).length;
  const lowStock = myProducts.filter(p => p.stock > 0 && p.stock < 10).length;
  
  return `
    <div class="space-y-6">
      <div class="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-8 text-white">
        <h1 class="mb-2">Panel del Vendedor</h1>
        <p class="text-blue-50">Bienvenido, ${AppState.user?.name || 'Usuario'}</p>
        <button onclick="navigateTo('register-product')" class="btn mt-4 bg-white text-blue-600 hover:bg-blue-50">
          <svg class="icon mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
          Publicar Nuevo Producto
        </button>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Productos Publicados</p>
              <p class="text-blue-600 mt-1">${totalProducts}</p>
            </div>
            <div class="bg-blue-100 p-3 rounded-lg">
              <svg class="icon-xl text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Productos Activos</p>
              <p class="text-blue-600 mt-1">${activeProducts}</p>
            </div>
            <div class="bg-green-100 p-3 rounded-lg">
              <svg class="icon-xl text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Pedidos Recientes</p>
              <p class="text-blue-600 mt-1">8</p>
            </div>
            <div class="bg-yellow-100 p-3 rounded-lg">
              <svg class="icon-xl text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Ventas Totales</p>
              <p class="text-blue-600 mt-1">$45,230.50</p>
            </div>
            <div class="bg-purple-100 p-3 rounded-lg">
              <svg class="icon-xl text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      ${lowStock > 0 ? `
        <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div class="flex items-center gap-3">
            <div class="bg-yellow-100 p-2 rounded-lg">
              <svg class="icon-lg text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
            </div>
            <div>
              <p class="text-yellow-800">Tienes ${lowStock} producto${lowStock > 1 ? 's' : ''} con stock bajo</p>
              <p class="text-yellow-600">Considera reponer tu inventario</p>
            </div>
          </div>
        </div>
      ` : ''}
      
      <div class="card">
        <div class="p-6 border-b">
          <div class="flex items-center justify-between">
            <h2>Mis Productos</h2>
            <button onclick="navigateTo('my-products')" class="btn btn-secondary">Ver Todos</button>
          </div>
        </div>
        <div class="p-6">
          ${myProducts.length === 0 ? `
            <div class="text-center py-12">
              <svg class="icon-3xl text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
              <p class="text-gray-500 mb-4">Aún no tienes productos publicados</p>
              <button onclick="navigateTo('register-product')" class="btn btn-primary">
                <svg class="icon mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                </svg>
                Publicar Primer Producto
              </button>
            </div>
          ` : `
            <div class="space-y-4">
              ${myProducts.map(product => `
                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer" onclick="navigateTo('my-products')">
                  <div class="flex items-center gap-4">
                    <img src="${product.image}" alt="${product.name}" class="w-16 h-16 object-cover rounded-lg" onerror="this.src='https://via.placeholder.com/64?text=Sin+Imagen'">
                    <div>
                      <p>${product.name}</p>
                      <p class="text-gray-500">${product.category}</p>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="mb-1">$${product.price.toFixed(2)}</p>
                    <p class="text-xs ${product.stock === 0 ? 'text-red-600' : product.stock < 10 ? 'text-yellow-600' : 'text-green-600'}">Stock: ${product.stock}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

function renderAdminDashboard() {
  const stats = {
    totalUsers: 1247,
    activeVendors: 89,
    totalProducts: AppState.products.length,
    pendingProducts: 12,
    totalOrders: getOrders().length,
    pendingOrders: 24,
    monthlyRevenue: 128450.75,
    growth: 15.3
  };
  
  return `
    <div class="space-y-6">
      <div class="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-8 text-white">
        <h1 class="mb-2">Panel de Administración</h1>
        <p class="text-green-50">Sistema de gestión y monitoreo de Agroverde</p>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Usuarios Totales</p>
              <p class="text-green-600 mt-1">${stats.totalUsers}</p>
              <p class="text-gray-400 text-xs mt-1">+${stats.activeVendors} vendedores</p>
            </div>
            <div class="bg-blue-100 p-3 rounded-lg">
              <svg class="icon-xl text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Productos Totales</p>
              <p class="text-green-600 mt-1">${stats.totalProducts}</p>
              <p class="text-yellow-600 text-xs mt-1">${stats.pendingProducts} pendientes</p>
            </div>
            <div class="bg-green-100 p-3 rounded-lg">
              <svg class="icon-xl text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Pedidos Totales</p>
              <p class="text-green-600 mt-1">${stats.totalOrders}</p>
              <p class="text-yellow-600 text-xs mt-1">${stats.pendingOrders} pendientes</p>
            </div>
            <div class="bg-green-100 p-3 rounded-lg">
              <svg class="icon-xl text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Ingresos del Mes</p>
              <p class="text-green-600 mt-1">$${stats.monthlyRevenue.toFixed(2)}</p>
              <p class="text-green-600 text-xs mt-1 flex items-center gap-1">
                <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                </svg>
                +${stats.growth}%
              </p>
            </div>
            <div class="bg-green-100 p-3 rounded-lg">
              <svg class="icon-xl text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <button onclick="navigateTo('user-management')" class="card h-24 flex flex-col items-center justify-center gap-2 hover:bg-gray-50">
          <svg class="icon-xl" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
          </svg>
          <span>Gestionar Usuarios</span>
        </button>
        <button onclick="navigateTo('product-management')" class="card h-24 flex flex-col items-center justify-center gap-2 hover:bg-gray-50">
          <svg class="icon-xl" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
          </svg>
          <span>Gestionar Productos</span>
        </button>
        <button onclick="navigateTo('order-management')" class="card h-24 flex flex-col items-center justify-center gap-2 hover:bg-gray-50">
          <svg class="icon-xl" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
          </svg>
          <span>Gestionar Pedidos</span>
        </button>
        <button onclick="navigateTo('reports')" class="card h-24 flex flex-col items-center justify-center gap-2 hover:bg-gray-50">
          <svg class="icon-xl" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
          </svg>
          <span>Ver Reportes</span>
        </button>
      </div>
    </div>
  `;
}

// ============= PERFIL Y ÓRDENES =============

function renderProfile() {
  const user = AppState.user;
  if (!user) return '';
  
  return `
    <div class="max-w-2xl mx-auto space-y-6">
      <div class="flex items-center gap-3">
        <div class="bg-green-100 p-3 rounded-full">
          <svg class="icon-xl text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
          </svg>
        </div>
        <div>
          <h1 class="text-green-600">Mi Perfil</h1>
          <p class="text-gray-600">Administra tu información personal</p>
        </div>
      </div>
      
      <div class="card">
        <div class="p-6">
          <form id="profile-form" class="space-y-4">
            <div id="profile-error" class="hidden alert alert-error"></div>
            <div id="profile-success" class="hidden alert alert-success">Perfil actualizado exitosamente</div>
            
            <div class="form-group">
              <label class="form-label">Nombre completo</label>
              <input id="profile-name" type="text" class="form-input" value="${user.name || ''}" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Correo electrónico</label>
              <input id="profile-email" type="email" class="form-input" value="${user.email || ''}" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Teléfono</label>
              <input id="profile-phone" type="tel" class="form-input" value="${user.phone || ''}" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Dirección</label>
              <input id="profile-address" type="text" class="form-input" value="${user.address || ''}" required>
            </div>
            
            <button type="submit" class="btn btn-primary w-full">Guardar Cambios</button>
          </form>
        </div>
      </div>
    </div>
  `;
}

function setupProfileForm() {
  const form = document.getElementById('profile-form');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errorDiv = document.getElementById('profile-error');
    const successDiv = document.getElementById('profile-success');
    
    const updatedUser = {
      ...AppState.user,
      name: document.getElementById('profile-name').value,
      email: document.getElementById('profile-email').value,
      phone: document.getElementById('profile-phone').value,
      address: document.getElementById('profile-address').value
    };
    
    if (!updatedUser.name || !updatedUser.email || !updatedUser.phone || !updatedUser.address) {
      if (errorDiv) {
        errorDiv.textContent = 'Todos los campos son obligatorios';
        errorDiv.classList.remove('hidden');
        successDiv.classList.add('hidden');
      }
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(updatedUser.email)) {
      if (errorDiv) {
        errorDiv.textContent = 'Email inválido';
        errorDiv.classList.remove('hidden');
        successDiv.classList.add('hidden');
      }
      return;
    }
    
    handleUpdateProfile(updatedUser);
    if (errorDiv) errorDiv.classList.add('hidden');
    if (successDiv) {
      successDiv.classList.remove('hidden');
      setTimeout(() => successDiv.classList.add('hidden'), 3000);
    }
  });
}

function renderOrderHistory() {
  const orders = AppState.orders || [];
  
  if (orders.length === 0) {
    return `
      <div class="max-w-4xl mx-auto">
        <div class="card">
          <div class="py-12 text-center space-y-4">
            <div class="flex justify-center">
              <div class="bg-gray-100 p-6 rounded-full">
                <svg class="icon-3xl text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
              </div>
            </div>
            <div>
              <h2>Aún no has realizado compras</h2>
              <p class="text-gray-600 mt-2">Tus pedidos aparecerán aquí una vez que realices tu primera compra</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  
  const getStatusText = (status) => {
    const map = { pending: 'Recibido', processing: 'Preparando', shipped: 'En Camino', delivered: 'Entregado', cancelled: 'Cancelado' };
    return map[status] || status;
  };
  
  const getStatusColor = (status) => {
    const map = {
      pending: 'bg-blue-100 text-blue-800',
      processing: 'bg-orange-100 text-orange-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return map[status] || 'bg-gray-100 text-gray-800';
  };
  
  return `
    <div class="space-y-6">
      <div class="flex items-center gap-3">
        <div class="bg-green-100 p-3 rounded-full">
          <svg class="icon-xl text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
          </svg>
        </div>
        <div>
          <h1 class="text-green-600">Historial de Compras</h1>
          <p class="text-gray-600">${orders.length} pedido${orders.length !== 1 ? 's' : ''} realizado${orders.length !== 1 ? 's' : ''}</p>
        </div>
      </div>
      
      <div class="space-y-4">
        ${orders.map(order => `
          <div class="card">
            <div class="p-6">
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3>${order.id}</h3>
                  <p class="text-gray-500">${new Date(order.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <div class="text-right">
                  <p class="text-green-600 mb-2">$${order.total.toFixed(2)}</p>
                  <span class="inline-block px-3 py-1 rounded-full text-xs ${getStatusColor(order.status)}">${getStatusText(order.status)}</span>
                </div>
              </div>
              
              <div class="border-t pt-4">
                <p class="text-gray-600 mb-2">Productos:</p>
                <div class="space-y-2">
                  ${order.items.map(item => `
                    <div class="flex items-center justify-between text-sm">
                      <span>${item.product.name} x ${item.quantity} ${item.product.unit}</span>
                      <span>$${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  `).join('')}
                </div>
                <div class="mt-4 pt-4 border-t flex justify-between">
                  <span class="text-gray-600">Método de pago:</span>
                  <span>${order.paymentMethod}</span>
                </div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ============= VENDEDOR =============

function renderRegisterProduct() {
  const categories = ['Frutas', 'Verduras', 'Granos', 'Tubérculos', 'Legumbres', 'Hortalizas', 'Cereales'];
  const units = ['kg', 'unidad', 'libra', 'bulto', 'caja', 'docena'];
  
  return `
    <div class="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 class="text-blue-600">Registrar Nuevo Producto</h1>
        <p class="text-gray-600 mt-2">Completa la información de tu producto</p>
      </div>
      
      <div class="card">
        <div class="p-6">
          <form id="register-product-form" class="space-y-4">
            <div id="product-error" class="hidden alert alert-error"></div>
            <div id="product-success" class="hidden alert alert-success">Producto registrado exitosamente</div>
            
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Nombre del producto *</label>
                <input id="prod-name" type="text" class="form-input" required>
              </div>
              <div class="form-group">
                <label class="form-label">Categoría *</label>
                <select id="prod-category" class="form-input" required>
                  <option value="">Selecciona...</option>
                  ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Precio *</label>
                <input id="prod-price" type="number" step="0.01" class="form-input" required>
              </div>
              <div class="form-group">
                <label class="form-label">Unidad *</label>
                <select id="prod-unit" class="form-input" required>
                  ${units.map(unit => `<option value="${unit}">${unit}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Stock</label>
                <input id="prod-stock" type="number" class="form-input" value="0">
              </div>
              <div class="form-group">
                <label class="form-label">Origen</label>
                <input id="prod-origin" type="text" class="form-input" placeholder="Ej: Valle del Cauca">
              </div>
            </div>
            
            <div class="form-group">
              <label class="form-label">Descripción *</label>
              <textarea id="prod-description" class="form-input" rows="4" required></textarea>
            </div>
            
            <div class="form-group">
              <label class="form-label">URL de imagen</label>
              <input id="prod-image" type="url" class="form-input" placeholder="https://...">
            </div>
            
            <button type="submit" class="btn btn-primary w-full">Registrar Producto</button>
          </form>
        </div>
      </div>
    </div>
  `;
}

function setupRegisterProductForm() {
  // Validar que solo vendedores puedan registrar productos
  if (!AppState.user || AppState.user.role !== 'vendedor') {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="card">
          <div class="card-body text-center py-5">
            <div class="alert alert-danger mb-4">
              <h4 class="alert-heading">Acceso Restringido</h4>
              <p>Solo los vendedores pueden registrar productos.</p>
            </div>
            <button onclick="navigateTo('seller-dashboard')" class="btn btn-primary">Volver al Dashboard</button>
          </div>
        </div>
      `;
    }
    return;
  }
  
  const form = document.getElementById('register-product-form');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errorDiv = document.getElementById('product-error');
    const successDiv = document.getElementById('product-success');
    
    const name = document.getElementById('prod-name')?.value.trim();
    const category = document.getElementById('prod-category')?.value;
    const price = parseFloat(document.getElementById('prod-price')?.value);
    const unit = document.getElementById('prod-unit')?.value;
    const stock = parseInt(document.getElementById('prod-stock')?.value) || 0;
    const origin = document.getElementById('prod-origin')?.value.trim() || '';
    const description = document.getElementById('prod-description')?.value.trim();
    const image = document.getElementById('prod-image')?.value.trim() || 'https://via.placeholder.com/400x300?text=Sin+Imagen';
    
    // Validaciones
    if (!name) {
      if (errorDiv) {
        errorDiv.textContent = 'El nombre del producto es obligatorio';
        errorDiv.classList.remove('d-none');
        if (successDiv) successDiv.classList.add('d-none');
      }
      return;
    }
    
    if (!category) {
      if (errorDiv) {
        errorDiv.textContent = 'Debes seleccionar una categoría';
        errorDiv.classList.remove('d-none');
        if (successDiv) successDiv.classList.add('d-none');
      }
      return;
    }
    
    if (!price || isNaN(price) || price <= 0) {
      if (errorDiv) {
        errorDiv.textContent = 'El precio debe ser un número mayor a 0';
        errorDiv.classList.remove('d-none');
        if (successDiv) successDiv.classList.add('d-none');
      }
      return;
    }
    
    if (!description) {
      if (errorDiv) {
        errorDiv.textContent = 'La descripción es obligatoria';
        errorDiv.classList.remove('d-none');
        if (successDiv) successDiv.classList.add('d-none');
      }
      return;
    }
    
    if (description.length < 10) {
      if (errorDiv) {
        errorDiv.textContent = 'La descripción debe tener al menos 10 caracteres';
        errorDiv.classList.remove('d-none');
        if (successDiv) successDiv.classList.add('d-none');
      }
      return;
    }
    
    if (stock < 0) {
      if (errorDiv) {
        errorDiv.textContent = 'El stock no puede ser negativo';
        errorDiv.classList.remove('d-none');
        if (successDiv) successDiv.classList.add('d-none');
      }
      return;
    }
    
    // Validar URL de imagen si se proporciona
    if (image && image !== 'https://via.placeholder.com/400x300?text=Sin+Imagen') {
      try {
        new URL(image);
      } catch {
        if (errorDiv) {
          errorDiv.textContent = 'La URL de la imagen no es válida';
          errorDiv.classList.remove('d-none');
          if (successDiv) successDiv.classList.add('d-none');
        }
        return;
      }
    }
    
    const newProduct = {
      id: Date.now().toString(),
      name,
      category,
      price,
      unit,
      stock,
      origin: origin || 'Colombia',
      description,
      image,
      seller: AppState.user?.name || '',
      sellerId: AppState.user?.id || '',
      status: 'pending' // Productos nuevos requieren aprobación
    };
    
    // Guardar producto en localStorage
    saveProduct(newProduct);
    AppState.products = [...AppState.products, newProduct];
    
    if (errorDiv) errorDiv.classList.add('d-none');
    if (successDiv) {
      successDiv.classList.remove('d-none');
      form.reset();
      showSuccess('Producto registrado exitosamente. Está pendiente de aprobación.');
      setTimeout(() => {
        if (successDiv) successDiv.classList.add('d-none');
        navigateTo('my-products');
      }, 2000);
    }
  });
}

function renderMyProducts() {
  const products = AppState.products.filter(p => p.sellerId === AppState.user?.id);
  
  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1>Mis Productos</h1>
          <p class="text-gray-600 mt-1">Gestiona tu inventario y actualiza tus productos</p>
        </div>
        <button onclick="navigateTo('register-product')" class="btn btn-primary">
          <svg class="icon mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
          Nuevo Producto
        </button>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${products.length === 0 ? `
          <div class="col-span-full text-center py-12">
            <p class="text-gray-500 mb-4">No tienes productos registrados</p>
            <button onclick="navigateTo('register-product')" class="btn btn-primary">Registrar Primer Producto</button>
          </div>
        ` : products.map(product => `
          <div class="card">
            <div class="aspect-video w-full overflow-hidden rounded-t-lg">
              <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/400x300?text=Sin+Imagen'">
            </div>
            <div class="p-4">
              <h3>${product.name}</h3>
              <p class="text-gray-600 mt-1">${product.category}</p>
              <div class="mt-4 flex items-center justify-between">
                <div>
                  <p class="text-green-600">$${product.price} / ${product.unit}</p>
                  <p class="text-sm ${product.stock === 0 ? 'text-red-600' : product.stock < 10 ? 'text-yellow-600' : 'text-green-600'}">Stock: ${product.stock}</p>
                </div>
                <button onclick="deleteMyProduct('${product.id}')" class="text-red-600 hover:text-red-700">
                  <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function deleteMyProduct(productId) {
  if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
    deleteProduct(productId);
    AppState.products = AppState.products.filter(p => p.id !== productId);
    render();
  }
}

function renderReceivedOrders() {
  const allOrders = getOrders();
  const myOrders = allOrders.filter(o => {
    const orderProduct = o.items[0]?.product;
    return orderProduct && orderProduct.sellerId === AppState.user?.id;
  });
  
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-blue-600">Pedidos Recibidos</h1>
        <p class="text-gray-600 mt-2">${myOrders.length} pedido${myOrders.length !== 1 ? 's' : ''} recibido${myOrders.length !== 1 ? 's' : ''}</p>
      </div>
      
      <div class="space-y-4">
        ${myOrders.length === 0 ? `
          <div class="card">
            <div class="py-12 text-center">
              <p class="text-gray-500">No has recibido pedidos aún</p>
            </div>
          </div>
        ` : myOrders.map(order => `
          <div class="card">
            <div class="p-6">
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3>${order.id}</h3>
                  <p class="text-gray-500">${new Date(order.date).toLocaleDateString('es-ES')}</p>
                </div>
                <span class="inline-block px-3 py-1 rounded-full text-xs bg-blue-100 text-blue-800">${order.status}</span>
              </div>
              <div class="border-t pt-4">
                <p class="text-gray-600 mb-2">Productos:</p>
                ${order.items.map(item => `
                  <div class="flex items-center justify-between text-sm mb-2">
                    <span>${item.product.name} x ${item.quantity} ${item.product.unit}</span>
                    <span>$${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                `).join('')}
                <div class="mt-4 pt-4 border-t flex justify-between">
                  <span class="font-medium">Total:</span>
                  <span class="text-green-600">$${order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderSalesHistory() {
  const allOrders = getOrders();
  const mySales = allOrders.filter(o => {
    const orderProduct = o.items[0]?.product;
    return orderProduct && orderProduct.sellerId === AppState.user?.id;
  });
  
  const totalSales = mySales.reduce((sum, o) => sum + o.total, 0);
  
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-blue-600">Historial de Ventas</h1>
        <p class="text-gray-600 mt-2">Total vendido: $${totalSales.toFixed(2)}</p>
      </div>
      
      <div class="card">
        <div class="p-6">
          <div class="space-y-4">
            ${mySales.length === 0 ? `
              <div class="text-center py-12">
                <p class="text-gray-500">No tienes ventas registradas</p>
              </div>
            ` : mySales.map(order => `
              <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p class="font-medium">${order.id}</p>
                  <p class="text-gray-500 text-sm">${new Date(order.date).toLocaleDateString('es-ES')}</p>
                </div>
                <div class="text-right">
                  <p class="text-green-600">$${order.total.toFixed(2)}</p>
                  <span class="text-xs text-gray-500">${order.items.length} producto${order.items.length !== 1 ? 's' : ''}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============= ADMINISTRACIÓN =============

function renderUserManagement() {
  const users = getUsers();
  
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-green-600">Gestión de Usuarios</h1>
        <p class="text-gray-600 mt-2">Total: ${users.length} usuarios</p>
      </div>
      
      <div class="card">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="border-b">
              <tr>
                <th class="text-left p-4">Nombre</th>
                <th class="text-left p-4">Email</th>
                <th class="text-left p-4">Rol</th>
                <th class="text-left p-4">Teléfono</th>
                <th class="text-left p-4">Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(user => `
                <tr class="border-b hover:bg-gray-50">
                  <td class="p-4">${user.name}</td>
                  <td class="p-4">${user.email}</td>
                  <td class="p-4">
                    <span class="inline-block px-2 py-1 text-xs rounded ${user.role === 'administrador' ? 'bg-green-100 text-green-800' : user.role === 'vendedor' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}">${user.role || 'cliente'}</span>
                  </td>
                  <td class="p-4">${user.phone}</td>
                  <td class="p-4">
                    <button onclick="editUser('${user.id}')" class="text-blue-600 hover:text-blue-700 mr-2">Editar</button>
                    <button onclick="deleteUser('${user.id}')" class="text-red-600 hover:text-red-700">Eliminar</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function editUser(userId) {
  alert('Función de edición de usuario - En desarrollo');
}

function deleteUser(userId) {
  if (confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
    alert('Usuario eliminado - En una aplicación real, esto eliminaría el usuario del sistema');
  }
}

function renderProductManagement() {
  const products = AppState.products;
  
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-green-600">Gestión de Productos</h1>
        <p class="text-gray-600 mt-2">Total: ${products.length} productos</p>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${products.map(product => `
          <div class="card">
            <div class="aspect-video w-full overflow-hidden rounded-t-lg">
              <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/400x300?text=Sin+Imagen'">
            </div>
            <div class="p-4">
              <h3>${product.name}</h3>
              <p class="text-gray-600 mt-1">${product.category}</p>
              <p class="text-green-600 mt-2">$${product.price} / ${product.unit}</p>
              <p class="text-sm text-gray-500 mt-1">Vendedor: ${product.seller}</p>
              <div class="mt-4 flex gap-2">
                <button onclick="editAdminProduct('${product.id}')" class="btn btn-secondary flex-1">Editar</button>
                <button onclick="deleteAdminProduct('${product.id}')" class="btn btn-secondary flex-1 text-red-600">Eliminar</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function editAdminProduct(productId) {
  alert('Función de edición de producto - En desarrollo');
}

function deleteAdminProduct(productId) {
  if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
    deleteProduct(productId);
    AppState.products = AppState.products.filter(p => p.id !== productId);
    render();
  }
}

function renderOrderManagement() {
  const orders = getOrders();
  
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-green-600">Gestión de Pedidos</h1>
        <p class="text-gray-600 mt-2">Total: ${orders.length} pedidos</p>
      </div>
      
      <div class="space-y-4">
        ${orders.map(order => `
          <div class="card">
            <div class="p-6">
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3>${order.id}</h3>
                  <p class="text-gray-500">${new Date(order.date).toLocaleDateString('es-ES')}</p>
                </div>
                <div class="flex items-center gap-4">
                  <select onchange="updateOrderStatusHandler('${order.id}', this.value)" class="form-input">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Recibido</option>
                    <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Preparando</option>
                    <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>En Camino</option>
                    <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Entregado</option>
                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelado</option>
                  </select>
                  <span class="text-green-600">$${order.total.toFixed(2)}</span>
                </div>
              </div>
              <div class="border-t pt-4">
                <p class="text-gray-600 mb-2">Productos:</p>
                ${order.items.map(item => `
                  <div class="flex items-center justify-between text-sm mb-2">
                    <span>${item.product.name} x ${item.quantity} ${item.product.unit}</span>
                    <span>$${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function updateOrderStatusHandler(orderId, status) {
  updateOrderStatus(orderId, status);
  AppState.orders = getOrders();
  if (AppState.user) {
    AppState.orders = getUserOrders(AppState.user.id);
  }
  render();
}

function renderReports() {
  const stats = {
    totalUsers: getUsers().length,
    totalProducts: AppState.products.length,
    totalOrders: getOrders().length,
    totalRevenue: getOrders().reduce((sum, o) => sum + o.total, 0)
  };
  
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-green-600">Reportes y Estadísticas</h1>
        <p class="text-gray-600 mt-2">Análisis general del sistema</p>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Usuarios Totales</p>
              <p class="text-green-600 mt-1 text-2xl">${stats.totalUsers}</p>
            </div>
            <div class="bg-blue-100 p-3 rounded-lg">
              <svg class="icon-xl text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Productos Totales</p>
              <p class="text-green-600 mt-1 text-2xl">${stats.totalProducts}</p>
            </div>
            <div class="bg-green-100 p-3 rounded-lg">
              <svg class="icon-xl text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Pedidos Totales</p>
              <p class="text-green-600 mt-1 text-2xl">${stats.totalOrders}</p>
            </div>
            <div class="bg-green-100 p-3 rounded-lg">
              <svg class="icon-xl text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500">Ingresos Totales</p>
              <p class="text-green-600 mt-1 text-2xl">$${stats.totalRevenue.toFixed(2)}</p>
            </div>
            <div class="bg-green-100 p-3 rounded-lg">
              <svg class="icon-xl text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============= FUNCIONES POPULATE (Poblar HTML con datos dinámicos) =============

function populateClientDashboard() {
  const orders = AppState.orders || [];
  const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const completedOrders = orders.filter(o => o.status === 'delivered');
  const totalSpent = orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0);
  const recentOrders = orders.slice(0, 3);
  
  const getStatusText = (status) => {
    const map = { pending: 'Recibido', processing: 'Preparando', shipped: 'En Camino', delivered: 'Entregado', cancelled: 'Cancelado' };
    return map[status] || status;
  };
  
  const getStatusColor = (status) => {
    const map = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return map[status] || 'bg-gray-100 text-gray-800';
  };
  
  const welcomeEl = document.getElementById('client-welcome');
  if (welcomeEl) welcomeEl.textContent = `Bienvenido, ${AppState.user?.name || 'Usuario'}`;
  
  const activeEl = document.getElementById('active-orders-count');
  if (activeEl) activeEl.textContent = activeOrders.length;
  
  const completedEl = document.getElementById('completed-orders-count');
  if (completedEl) completedEl.textContent = completedOrders.length;
  
  const totalEl = document.getElementById('total-orders-count');
  if (totalEl) totalEl.textContent = orders.length;
  
  const spentEl = document.getElementById('total-spent');
  if (spentEl) spentEl.textContent = `$${totalSpent.toFixed(2)}`;
  
  const container = document.getElementById('recent-orders-container');
  if (container) {
    if (recentOrders.length === 0) {
      container.innerHTML = `
        <div class="text-center py-5">
          <div class="bg-light p-4 rounded-circle d-inline-flex mb-3">
            <svg class="icon-3xl text-muted" style="width: 3rem; height: 3rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
            </svg>
          </div>
          <p class="text-muted mb-0">Aún no tienes pedidos</p>
        </div>
      `;
    } else {
      const getStatusBadgeClass = (status) => {
        const map = {
          pending: 'bg-warning bg-opacity-25 text-warning',
          processing: 'bg-info bg-opacity-25 text-info',
          shipped: 'bg-purple bg-opacity-25 text-purple',
          delivered: 'bg-success bg-opacity-25 text-success',
          cancelled: 'bg-danger bg-opacity-25 text-danger'
        };
        return map[status] || 'bg-secondary bg-opacity-25 text-secondary';
      };
      
      container.innerHTML = recentOrders.map(order => `
        <div class="d-flex align-items-center justify-content-between p-3 border-bottom" onclick="navigateTo('order-history')" style="cursor: pointer;">
          <div class="d-flex align-items-center gap-3">
            <div class="bg-success bg-opacity-25 p-2 rounded">
              <svg class="icon-lg text-success" style="width: 1.25rem; height: 1.25rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
            </div>
            <div>
              <p class="mb-0 fw-medium">${order.id}</p>
              <p class="text-muted mb-0 small">${new Date(order.date).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })}</p>
            </div>
          </div>
          <div class="text-end">
            <p class="mb-1 fw-bold">$${order.total.toFixed(2)}</p>
            <span class="badge ${getStatusBadgeClass(order.status)}">${getStatusText(order.status)}</span>
          </div>
        </div>
      `).join('');
    }
  }
}

function populateSellerDashboard() {
  const products = AppState.products || [];
  const myProducts = products.filter(p => p.sellerId === AppState.user?.id);
  const totalProducts = myProducts.length;
  const activeProducts = myProducts.filter(p => p.stock > 0).length;
  
  // Calcular pedidos y ventas
  const allOrders = getOrders();
  const myOrders = allOrders.filter(o => {
    return o.items && o.items.some(item => {
      const product = products.find(p => p.id === item.product?.id);
      return product && product.sellerId === AppState.user?.id;
    });
  });
  const recentOrdersCount = myOrders.filter(o => {
    const orderDate = new Date(o.date);
    const daysDiff = (Date.now() - orderDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysDiff <= 30;
  }).length;
  const totalSales = myOrders.reduce((sum, o) => sum + o.total, 0);
  
  const welcomeEl = document.getElementById('seller-welcome');
  if (welcomeEl) welcomeEl.textContent = `Bienvenido, ${AppState.user?.name || 'Usuario'}`;
  
  const totalEl = document.getElementById('total-products');
  if (totalEl) totalEl.textContent = totalProducts;
  
  const activeEl = document.getElementById('active-products');
  if (activeEl) activeEl.textContent = activeProducts;
  
  const recentOrdersEl = document.getElementById('recent-orders');
  if (recentOrdersEl) recentOrdersEl.textContent = recentOrdersCount;
  
  const totalSalesEl = document.getElementById('total-sales');
  if (totalSalesEl) totalSalesEl.textContent = `$${totalSales.toFixed(2)}`;
  
  // Renderizar productos
  const container = document.getElementById('my-products-container');
  if (container) {
    if (myProducts.length === 0) {
      container.innerHTML = `
        <div class="text-center py-5">
          <div class="bg-light p-4 rounded-circle d-inline-flex mb-3">
            <svg class="icon-3xl text-muted" style="width: 3rem; height: 3rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
            </svg>
          </div>
          <p class="text-muted mb-3">Aún no tienes productos publicados</p>
          <button onclick="navigateTo('register-product')" class="btn btn-dark">
            <svg class="icon me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
            </svg>
            Publicar Primer Producto
          </button>
        </div>
      `;
    } else {
      container.innerHTML = myProducts.slice(0, 3).map(product => `
        <div class="d-flex align-items-center gap-3 p-3 border-bottom">
          <img src="${product.image}" alt="${product.name}" class="rounded" style="width: 4rem; height: 4rem; object-fit: cover;" onerror="this.src='https://via.placeholder.com/64?text=Sin+Imagen'">
          <div class="flex-grow-1">
            <p class="mb-0 fw-medium">${product.name}</p>
            <p class="text-muted mb-0 small">$${product.price} / ${product.unit}</p>
          </div>
        </div>
      `).join('');
    }
  }
  
  // Renderizar rendimiento mensual
  const monthlyPerfEl = document.getElementById('monthly-performance');
  if (monthlyPerfEl) {
    const thisMonthSales = myOrders.filter(o => {
      const orderDate = new Date(o.date);
      const now = new Date();
      return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
    }).reduce((sum, o) => sum + o.total, 0);
    
    const lastMonthSales = myOrders.filter(o => {
      const orderDate = new Date(o.date);
      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
      return orderDate.getMonth() === lastMonth.getMonth() && orderDate.getFullYear() === lastMonth.getFullYear();
    }).reduce((sum, o) => sum + o.total, 0);
    
    const growth = lastMonthSales > 0 ? ((thisMonthSales - lastMonthSales) / lastMonthSales * 100).toFixed(1) : 0;
    const processedOrders = myOrders.filter(o => {
      const orderDate = new Date(o.date);
      const now = new Date();
      return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
    }).length;
    
    monthlyPerfEl.innerHTML = `
      <div class="mb-3">
        <div class="d-flex align-items-center justify-content-between mb-2">
          <span class="text-muted small">Ventas este mes</span>
          <span class="text-success fw-bold">$${thisMonthSales.toFixed(2)}</span>
        </div>
        <div class="d-flex align-items-center gap-2">
          <svg class="icon-lg text-success" style="width: 1rem; height: 1rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
          </svg>
          <span class="text-success small">+${growth}%</span>
        </div>
      </div>
      <div class="mb-3 pb-3 border-bottom">
        <div class="d-flex align-items-center justify-content-between">
          <span class="text-muted small">Mes anterior</span>
          <span class="text-muted">$${lastMonthSales.toFixed(2)}</span>
        </div>
      </div>
      <div>
        <div class="d-flex align-items-center justify-content-between">
          <span class="text-muted small">Pedidos procesados</span>
          <span class="text-primary fw-bold">${processedOrders}</span>
        </div>
      </div>
    `;
  }
  
  // Crear gráficos para el dashboard del vendedor
  createSellerCharts(myOrders, myProducts);
}

function createSellerCharts(orders, products) {
  // Destruir gráficos existentes si existen
  if (window.sellerCharts) {
    Object.values(window.sellerCharts).forEach(chart => {
      if (chart) chart.destroy();
    });
  }
  window.sellerCharts = {};
  
  // Gráfico de líneas: Ventas mensuales
  const salesCtx = document.getElementById('sales-line-chart');
  if (salesCtx && typeof Chart !== 'undefined') {
    const last6Months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      last6Months.push(date.toLocaleDateString('es-ES', { month: 'short', year: 'numeric' }));
    }
    
    const monthlySales = last6Months.map((_, index) => {
      const month = now.getMonth() - (5 - index);
      const year = month < 0 ? now.getFullYear() - 1 : now.getFullYear();
      const monthOrders = orders.filter(o => {
        const orderDate = new Date(o.date);
        return orderDate.getMonth() === (month < 0 ? month + 12 : month) && 
               orderDate.getFullYear() === year &&
               o.status !== 'cancelled';
      });
      return monthOrders.reduce((sum, o) => sum + o.total, 0);
    });
    
    window.sellerCharts.sales = new Chart(salesCtx, {
      type: 'line',
      data: {
        labels: last6Months,
        datasets: [{
          label: 'Ventas ($)',
          data: monthlySales,
          borderColor: '#0d6efd',
          backgroundColor: 'rgba(13, 110, 253, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return '$' + value.toFixed(0);
              }
            }
          }
        }
      }
    });
  }
  
  // Gráfico circular: Pedidos por estado
  const ordersCtx = document.getElementById('orders-pie-chart');
  if (ordersCtx && typeof Chart !== 'undefined') {
    const statusCounts = {
      'Entregado': orders.filter(o => o.status === 'delivered').length,
      'En Proceso': orders.filter(o => o.status === 'processing').length,
      'Pendiente': orders.filter(o => o.status === 'pending').length,
      'En Camino': orders.filter(o => o.status === 'shipped').length
    };
    
    window.sellerCharts.orders = new Chart(ordersCtx, {
      type: 'pie',
      data: {
        labels: Object.keys(statusCounts).filter(k => statusCounts[k] > 0),
        datasets: [{
          data: Object.values(statusCounts).filter(v => v > 0),
          backgroundColor: [
            '#16a34a',
            '#3b82f6',
            '#f59e0b',
            '#8b5cf6'
          ]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }
  
  // Gráfico de barras: Productos más vendidos
  const topProductsCtx = document.getElementById('top-products-bar-chart');
  if (topProductsCtx && typeof Chart !== 'undefined') {
    const productSales = {};
    orders.forEach(order => {
      if (order.items) {
        order.items.forEach(item => {
          const productId = item.product?.id || item.productId;
          const product = products.find(p => p.id === productId);
          if (product) {
            if (!productSales[product.name]) {
              productSales[product.name] = 0;
            }
            productSales[product.name] += item.quantity;
          }
        });
      }
    });
    
    const sortedProducts = Object.entries(productSales)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    
    window.sellerCharts.topProducts = new Chart(topProductsCtx, {
      type: 'bar',
      data: {
        labels: sortedProducts.map(p => p[0]),
        datasets: [{
          label: 'Cantidad Vendida',
          data: sortedProducts.map(p => p[1]),
          backgroundColor: '#0d6efd'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1
            }
          }
        }
      }
    });
  }
}

function populateAdminDashboard() {
  const users = getUsers();
  const products = AppState.products || [];
  const orders = getOrders();
  const revenue = orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.total, 0);
  
  const vendors = users.filter(u => u.role === 'vendedor');
  const clients = users.filter(u => u.role === 'cliente');
  const pendingProducts = products.filter(p => p.status === 'pending' || !p.status).length;
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;
  
  // Calcular ingresos del mes
  const now = new Date();
  const monthlyRevenue = orders.filter(o => {
    const orderDate = new Date(o.date);
    return orderDate.getMonth() === now.getMonth() && 
           orderDate.getFullYear() === now.getFullYear() &&
           o.status === 'delivered';
  }).reduce((sum, o) => sum + o.total, 0);
  
  // Calcular crecimiento (simulado)
  const lastMonthRevenue = monthlyRevenue * 0.85; // Simulación
  const growth = lastMonthRevenue > 0 ? ((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1) : 0;
  
  const welcomeEl = document.getElementById('admin-welcome');
  if (welcomeEl) welcomeEl.textContent = `Bienvenido, ${AppState.user?.name || 'Administrador'}`;
  
  const usersEl = document.getElementById('total-users');
  if (usersEl) usersEl.textContent = users.length;
  
  const vendorsCountEl = document.getElementById('vendors-count');
  if (vendorsCountEl) vendorsCountEl.textContent = `+${vendors.length} vendedores`;
  
  const productsEl = document.getElementById('total-products-admin');
  if (productsEl) productsEl.textContent = products.length;
  
  const pendingProductsEl = document.getElementById('pending-products-count');
  if (pendingProductsEl) pendingProductsEl.textContent = `${pendingProducts} pendientes`;
  
  const pendingProductsAlertEl = document.getElementById('pending-products-alert');
  if (pendingProductsAlertEl) pendingProductsAlertEl.textContent = `${pendingProducts} productos`;
  
  const ordersEl = document.getElementById('total-orders-admin');
  if (ordersEl) ordersEl.textContent = orders.length;
  
  const pendingOrdersEl = document.getElementById('pending-orders-count');
  if (pendingOrdersEl) pendingOrdersEl.textContent = `${pendingOrders} pendientes`;
  
  const pendingOrdersAlertEl = document.getElementById('pending-orders-alert');
  if (pendingOrdersAlertEl) pendingOrdersAlertEl.textContent = `${pendingOrders} pedidos`;
  
  const revenueEl = document.getElementById('total-revenue');
  if (revenueEl) revenueEl.textContent = `$${monthlyRevenue.toFixed(2)}`;
  
  const revenueGrowthEl = document.getElementById('revenue-growth');
  if (revenueGrowthEl) revenueGrowthEl.textContent = `+${growth}%`;
  
  // Renderizar actividad reciente
  const recentActivityEl = document.getElementById('recent-activity');
  if (recentActivityEl) {
    // Obtener productos pendientes
    const pendingProducts = products.filter(p => p.status === 'pending' || !p.status);
    const recentOrders = orders.slice(0, 5).reverse();
    const recentUsers = users.slice(-5).reverse();
    
    const activities = [];
    
    // Agregar cliente reciente
    const recentClient = recentUsers.find(u => u.role === 'cliente');
    if (recentClient) {
      activities.push({
        type: 'user',
        text: `Nuevo cliente registrado: ${recentClient.name}`,
        time: 'Hace 5 min',
        icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
        color: 'text-primary'
      });
    }
    
    // Agregar producto pendiente
    if (pendingProducts.length > 0) {
      const product = pendingProducts[0];
      activities.push({
        type: 'product',
        text: `Producto pendiente de aprobación: ${product.name}`,
        time: 'Hace 15 min',
        icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
        color: 'text-success'
      });
    }
    
    // Agregar pedido reciente
    if (recentOrders.length > 0) {
      const order = recentOrders[0];
      activities.push({
        type: 'order',
        text: `Nuevo pedido #${order.id}`,
        time: 'Hace 32 min',
        icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z',
        color: 'text-success'
      });
    }
    
    // Agregar vendedor reciente
    const recentVendor = recentUsers.find(u => u.role === 'vendedor');
    if (recentVendor) {
      activities.push({
        type: 'user',
        text: `Nuevo vendedor registrado: ${recentVendor.name || 'AgroFresh'}`,
        time: 'Hace 1 hora',
        icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
        color: 'text-success'
      });
    }
    
    // Agregar reporte de problema
    activities.push({
      type: 'report',
      text: 'Reporte de problema por usuario #5892',
      time: 'Hace 2 horas',
      icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
      color: 'text-danger'
    });
    
    if (activities.length === 0) {
      recentActivityEl.innerHTML = '<p class="text-muted text-center mb-0">No hay actividad reciente</p>';
    } else {
      recentActivityEl.innerHTML = activities.map(activity => `
        <div class="d-flex align-items-start gap-3 mb-3 pb-3 border-bottom">
          <div class="bg-light p-2 rounded">
            <svg class="icon-lg ${activity.color || 'text-muted'}" style="width: 1rem; height: 1rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${activity.icon}"></path>
            </svg>
          </div>
          <div class="flex-grow-1">
            <p class="mb-0 small">${activity.text}</p>
            <p class="text-muted mb-0 small">${activity.time}</p>
          </div>
        </div>
      `).join('');
    }
  }
  
  // Crear gráficos para el dashboard del administrador
  createAdminCharts(users, products, orders);
}

function createClientCharts(orders) {
  // Destruir gráficos existentes si existen
  if (window.clientCharts) {
    Object.values(window.clientCharts).forEach(chart => {
      if (chart) chart.destroy();
    });
  }
  window.clientCharts = {};
  
  // Gráfico de líneas: Gastos mensuales
  const spendingCtx = document.getElementById('spending-line-chart');
  if (spendingCtx && typeof Chart !== 'undefined') {
    const last6Months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      last6Months.push(date.toLocaleDateString('es-ES', { month: 'short', year: 'numeric' }));
    }
    
    const monthlySpending = last6Months.map((_, index) => {
      const month = now.getMonth() - (5 - index);
      const year = month < 0 ? now.getFullYear() - 1 : now.getFullYear();
      const monthOrders = orders.filter(o => {
        const orderDate = new Date(o.date);
        return orderDate.getMonth() === (month < 0 ? month + 12 : month) && 
               orderDate.getFullYear() === year &&
               o.status !== 'cancelled';
      });
      return monthOrders.reduce((sum, o) => sum + o.total, 0);
    });
    
    window.clientCharts.spending = new Chart(spendingCtx, {
      type: 'line',
      data: {
        labels: last6Months,
        datasets: [{
          label: 'Gastos ($)',
          data: monthlySpending,
          borderColor: '#16a34a',
          backgroundColor: 'rgba(22, 163, 74, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return '$' + value.toFixed(0);
              }
            }
          }
        }
      }
    });
  }
  
  // Gráfico circular: Estado de pedidos
  const ordersStatusCtx = document.getElementById('orders-status-pie-chart');
  if (ordersStatusCtx && typeof Chart !== 'undefined') {
    const statusCounts = {
      'Entregado': orders.filter(o => o.status === 'delivered').length,
      'En Proceso': orders.filter(o => o.status === 'processing').length,
      'Pendiente': orders.filter(o => o.status === 'pending').length,
      'En Camino': orders.filter(o => o.status === 'shipped').length,
      'Cancelado': orders.filter(o => o.status === 'cancelled').length
    };
    
    window.clientCharts.ordersStatus = new Chart(ordersStatusCtx, {
      type: 'pie',
      data: {
        labels: Object.keys(statusCounts).filter(k => statusCounts[k] > 0),
        datasets: [{
          data: Object.values(statusCounts).filter(v => v > 0),
          backgroundColor: [
            '#16a34a',
            '#3b82f6',
            '#f59e0b',
            '#8b5cf6',
            '#ef4444'
          ]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }
}

function populateProductCatalog() {
  // Solo mostrar productos aprobados (no pendientes) para clientes
  let products = AppState.products || [];
  if (AppState.user?.role === 'cliente' || !AppState.user) {
    products = products.filter(p => p.status !== 'pending' && p.status !== 'rejected');
  }
  
  const categories = Array.from(new Set(products.map(p => p.category)));
  
  const categorySelect = document.getElementById('filter-category');
  if (categorySelect) {
    const currentValue = categorySelect.value;
    categorySelect.innerHTML = '<option value="all">Todas las categorías</option>' +
      categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
    categorySelect.value = currentValue || 'all';
  }
  
  const container = document.getElementById('products-container');
  if (container) {
    if (products.length === 0) {
      container.innerHTML = `
        <div class="card">
          <div class="card-body text-center py-5">
            <div class="d-flex justify-content-center mb-4">
              <div class="bg-light p-4 rounded-circle">
                <svg class="icon-3xl text-muted" style="width: 3rem; height: 3rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                </svg>
              </div>
            </div>
            <h3>No hay productos disponibles</h3>
            <p class="text-muted">No se encontraron productos en el catálogo</p>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = renderProductsList(products);
    }
  }
  
  // Configurar búsqueda y filtrado
  const searchInput = document.getElementById('search-products');
  const categorySelectEl = document.getElementById('filter-category');
  
  const filterProducts = () => {
    const searchTerm = searchInput?.value.toLowerCase() || '';
    const selectedCategory = categorySelectEl?.value || 'all';
    
    let filtered = products.filter(p => {
      const matchesSearch = !searchTerm || 
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm) ||
        p.category.toLowerCase().includes(searchTerm);
      
      const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
    
    if (container) {
      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="card">
            <div class="card-body text-center py-5">
              <div class="d-flex justify-content-center mb-4">
                <div class="bg-light p-4 rounded-circle">
                  <svg class="icon-3xl text-muted" style="width: 3rem; height: 3rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                  </svg>
                </div>
              </div>
              <h3>No se encontraron resultados</h3>
              <p class="text-muted">Intenta con otros términos de búsqueda o filtros</p>
            </div>
          </div>
        `;
      } else {
        container.innerHTML = renderProductsList(filtered);
      }
    }
  };
  
  if (searchInput) searchInput.addEventListener('input', filterProducts);
  if (categorySelectEl) categorySelectEl.addEventListener('change', filterProducts);
}

function populateProductDetail() {
  const product = AppState.selectedProduct;
  if (!product) {
    const container = document.getElementById('main-content');
    if (container) {
      container.innerHTML = '<div class="card"><div class="py-12 text-center"><p class="text-gray-500">Producto no disponible</p><button onclick="navigateTo(\'catalog\')" class="btn btn-primary mt-4">Volver al catálogo</button></div></div>';
    }
    return;
  }
  
  const imageEl = document.getElementById('product-image');
  if (imageEl) {
    imageEl.src = product.image;
    imageEl.alt = product.name;
  }
  
  const categoryEl = document.getElementById('product-category');
  if (categoryEl) categoryEl.textContent = product.category;
  
  const nameEl = document.getElementById('product-name');
  if (nameEl) nameEl.textContent = product.name;
  
  const originEl = document.getElementById('product-origin');
  if (originEl) originEl.textContent = product.origin;
  
  const priceEl = document.getElementById('product-price');
  if (priceEl) priceEl.textContent = `$${product.price}`;
  
  const unitEl = document.getElementById('product-unit');
  if (unitEl) unitEl.textContent = ` por ${product.unit}`;
  
  const stockEl = document.getElementById('product-stock');
  if (stockEl) stockEl.textContent = `Stock disponible: ${product.stock} ${product.unit}`;
  
  const sellerEl = document.getElementById('product-seller');
  if (sellerEl) sellerEl.textContent = `Vendedor: ${product.seller}`;
  
  const descEl = document.getElementById('product-description');
  if (descEl) descEl.textContent = product.description;
  
  const quantityEl = document.getElementById('product-quantity');
  if (quantityEl) {
    quantityEl.max = product.stock;
    quantityEl.value = 1;
  }
  
  const unitLabelEl = document.getElementById('product-unit-label');
  if (unitLabelEl) unitLabelEl.textContent = product.unit;
  
  const totalEl = document.getElementById('product-total');
  if (totalEl) totalEl.textContent = `$${product.price}`;
  
  const addBtn = document.getElementById('add-to-cart-btn');
  if (addBtn) {
    addBtn.disabled = product.stock === 0;
  }
  
  const unavailableEl = document.getElementById('product-unavailable');
  if (unavailableEl) {
    if (product.stock === 0) {
      unavailableEl.classList.remove('hidden');
    } else {
      unavailableEl.classList.add('hidden');
    }
  }
}

function populateCart() {
  // Validar que solo clientes puedan ver el carrito
  if (!AppState.user || AppState.user.role !== 'cliente') {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.innerHTML = `
        <div class="card">
          <div class="card-body text-center py-5">
            <div class="alert alert-danger mb-4">
              <h4 class="alert-heading">Acceso Restringido</h4>
              <p>Solo los clientes pueden acceder al carrito de compras.</p>
            </div>
            <button onclick="navigateTo('client-dashboard')" class="btn btn-success">Volver al Dashboard</button>
          </div>
        </div>
      `;
    }
    return;
  }
  
  const cart = AppState.cart || [];
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shipping = subtotal > 100 ? 0 : 15;
  const total = subtotal + shipping;
  
  const countEl = document.getElementById('cart-count');
  if (countEl) countEl.textContent = `${cart.length} producto${cart.length !== 1 ? 's' : ''} en tu carrito`;
  
  const emptyEl = document.getElementById('cart-empty');
  const contentEl = document.getElementById('cart-content');
  
  if (cart.length === 0) {
    if (emptyEl) emptyEl.classList.remove('d-none');
    if (contentEl) contentEl.classList.add('d-none');
  } else {
    if (emptyEl) emptyEl.classList.add('d-none');
    if (contentEl) contentEl.classList.remove('d-none');
    
    const itemsEl = document.getElementById('cart-items');
    if (itemsEl) {
      itemsEl.innerHTML = cart.map(item => {
        // Validar stock actualizado
        const currentProduct = AppState.products.find(p => p.id === item.product.id);
        const availableStock = currentProduct ? currentProduct.stock : item.product.stock;
        const isOutOfStock = availableStock === 0;
        const exceedsStock = item.quantity > availableStock;
        
        return `
          <div class="card mb-3 ${isOutOfStock || exceedsStock ? 'border-danger' : ''}">
            <div class="card-body">
              <div class="d-flex gap-3">
                <div class="flex-shrink-0">
                  <img src="${item.product.image}" alt="${item.product.name}" class="rounded" style="width: 6rem; height: 6rem; object-fit: cover;" onerror="this.src='https://via.placeholder.com/100?text=Sin+Imagen'">
                </div>
                <div class="flex-grow-1">
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h5 class="mb-1">${item.product.name}</h5>
                      <p class="text-muted mb-0 small">${item.product.category} • ${item.product.origin || 'Origen no especificado'}</p>
                      ${isOutOfStock ? '<span class="badge bg-danger mt-1">Sin stock</span>' : ''}
                      ${exceedsStock ? '<span class="badge bg-warning mt-1">Stock insuficiente</span>' : ''}
                    </div>
                    <button onclick="handleRemoveFromCart('${item.product.id}')" class="btn btn-link text-danger p-0">
                      <svg class="icon" style="width: 1.25rem; height: 1.25rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  </div>
                  <div class="d-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center gap-2">
                      <button onclick="handleUpdateQuantity('${item.product.id}', ${Math.max(1, item.quantity - 1)})" class="btn btn-sm btn-outline-secondary" ${item.quantity <= 1 ? 'disabled' : ''}>-</button>
                      <input type="number" value="${item.quantity}" onchange="handleUpdateQuantity('${item.product.id}', parseInt(this.value) || 1)" class="form-control form-control-sm text-center" style="width: 80px;" min="1" max="${availableStock}">
                      <button onclick="handleUpdateQuantity('${item.product.id}', ${Math.min(availableStock, item.quantity + 1)})" class="btn btn-sm btn-outline-secondary" ${item.quantity >= availableStock ? 'disabled' : ''}>+</button>
                      <span class="text-muted small ms-2">${item.product.unit}</span>
                    </div>
                    <div class="text-end">
                      <p class="mb-0 fw-bold text-success">$${(item.product.price * item.quantity).toFixed(2)}</p>
                      <p class="mb-0 small text-muted">$${item.product.price} / ${item.product.unit}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
    
    const subtotalEl = document.getElementById('cart-subtotal');
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    
    const shippingEl = document.getElementById('cart-shipping');
    if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Gratis' : `$${shipping.toFixed(2)}`;
    
    const freeShippingEl = document.getElementById('cart-free-shipping');
    if (freeShippingEl) {
      if (shipping === 0) {
        freeShippingEl.classList.remove('d-none');
      } else {
        freeShippingEl.classList.add('d-none');
      }
    }
    
    const totalEl = document.getElementById('cart-total');
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
  }
}

function populateCheckout() {
  // Validar que solo clientes puedan acceder al checkout
  if (!AppState.user || AppState.user.role !== 'cliente') {
    showError('Solo los clientes pueden realizar compras');
    navigateTo('client-dashboard');
    return;
  }
  
  const cart = AppState.cart || [];
  
  // Validar que el carrito no esté vacío
  if (cart.length === 0) {
    showError('El carrito está vacío');
    navigateTo('cart');
    return;
  }
  
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shipping = subtotal > 100 ? 0 : 15;
  const total = subtotal + shipping;
  
  const subtotalEl = document.getElementById('checkout-subtotal');
  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  
  const shippingEl = document.getElementById('checkout-shipping');
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Gratis' : `$${shipping.toFixed(2)}`;
  
  const totalEl = document.getElementById('checkout-total');
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
  
  const countEl = document.getElementById('checkout-items-count');
  if (countEl) countEl.textContent = `${cart.length} producto${cart.length !== 1 ? 's' : ''}`;
}

function populateProfile() {
  const user = AppState.user;
  if (!user) return;
  
  const nameEl = document.getElementById('profile-name');
  if (nameEl) nameEl.value = user.name || '';
  
  const emailEl = document.getElementById('profile-email');
  if (emailEl) emailEl.value = user.email || '';
  
  const phoneEl = document.getElementById('profile-phone');
  if (phoneEl) phoneEl.value = user.phone || '';
  
  const addressEl = document.getElementById('profile-address');
  if (addressEl) addressEl.value = user.address || '';
}

function populateOrderHistory() {
  const orders = AppState.orders || [];
  
  const countEl = document.getElementById('orders-count');
  if (countEl) countEl.textContent = `${orders.length} pedido${orders.length !== 1 ? 's' : ''} realizado${orders.length !== 1 ? 's' : ''}`;
  
  const emptyEl = document.getElementById('orders-empty');
  const listEl = document.getElementById('orders-list');
  
  if (orders.length === 0) {
    if (emptyEl) emptyEl.classList.remove('d-none');
    if (listEl) listEl.innerHTML = '';
  } else {
    if (emptyEl) emptyEl.classList.add('d-none');
    if (listEl) {
      const getStatusText = (status) => {
        const map = { pending: 'Recibido', processing: 'Preparando', shipped: 'En Camino', delivered: 'Entregado', cancelled: 'Cancelado' };
        return map[status] || status;
      };
      
      const getStatusBadgeClass = (status) => {
        const map = {
          pending: 'bg-info bg-opacity-25 text-info',
          processing: 'bg-warning bg-opacity-25 text-warning',
          shipped: 'bg-purple bg-opacity-25 text-purple',
          delivered: 'bg-success bg-opacity-25 text-success',
          cancelled: 'bg-danger bg-opacity-25 text-danger'
        };
        return map[status] || 'bg-secondary bg-opacity-25 text-secondary';
      };
      
      listEl.innerHTML = orders.map(order => {
        const firstItem = order.items && order.items[0];
        const productImages = order.items ? order.items.slice(0, 2).map(item => item.product?.image || '').filter(Boolean) : [];
        
        return `
          <div class="card mb-3">
            <div class="card-body">
              <div class="d-flex align-items-start justify-content-between mb-3">
                <div>
                  <h5 class="mb-1">Pedido #${order.id}</h5>
                  <p class="text-muted mb-0 small">Fecha: ${new Date(order.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <span class="badge ${getStatusBadgeClass(order.status)}">${getStatusText(order.status)}</span>
              </div>
              <div class="d-flex align-items-center gap-3 mb-3">
                ${productImages.map(img => `
                  <img src="${img}" alt="Producto" class="rounded" style="width: 3rem; height: 3rem; object-fit: cover;" onerror="this.style.display='none'">
                `).join('')}
                <div class="flex-grow-1">
                  <p class="text-muted mb-1 small">Método de pago: ${order.paymentMethod || 'N/A'}</p>
                  <p class="mb-0 fw-bold">Total: $${order.total.toFixed(2)}</p>
                </div>
              </div>
              <div class="d-flex gap-2">
                <button onclick="viewOrderDetails('${order.id}')" class="btn btn-outline-success btn-sm">
                  <svg class="icon me-1" style="width: 1rem; height: 1rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                  </svg>
                  Ver Detalles
                </button>
                <button onclick="downloadInvoice('${order.id}')" class="btn btn-outline-secondary btn-sm">
                  <svg class="icon me-1" style="width: 1rem; height: 1rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  Factura
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
  }
}

function populateOrderDetail() {
  const orderId = AppState.selectedOrderId || new URLSearchParams(window.location.search).get('id');
  if (!orderId) {
    navigateTo('order-history');
    return;
  }
  
  const orders = AppState.orders || [];
  const order = orders.find(o => o.id === orderId);
  
  if (!order) {
    alert('Pedido no encontrado');
    navigateTo('order-history');
    return;
  }
  
  const getStatusText = (status) => {
    const map = { pending: 'Recibido', processing: 'Preparando', shipped: 'En Camino', delivered: 'Entregado', cancelled: 'Cancelado' };
    return map[status] || status;
  };
  
  const getStatusBadgeClass = (status) => {
    const map = {
      pending: 'bg-info bg-opacity-25 text-info',
      processing: 'bg-warning bg-opacity-25 text-warning',
      shipped: 'bg-purple bg-opacity-25 text-purple',
      delivered: 'bg-success bg-opacity-25 text-success',
      cancelled: 'bg-danger bg-opacity-25 text-danger'
    };
    return map[status] || 'bg-secondary bg-opacity-25 text-secondary';
  };
  
  // Obtener información del vendedor
  const products = AppState.products || [];
  const firstProduct = order.items && order.items[0] ? products.find(p => p.id === order.items[0].product?.id) : null;
  const seller = firstProduct ? getUsers().find(u => u.id === firstProduct.sellerId) : null;
  
  // Actualizar campos
  const orderIdEl = document.getElementById('order-id');
  if (orderIdEl) orderIdEl.textContent = `Pedido #${order.id}`;
  
  const orderDateEl = document.getElementById('order-date');
  if (orderDateEl) orderDateEl.textContent = new Date(order.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  
  const orderStatusEl = document.getElementById('order-status-badge');
  if (orderStatusEl) {
    orderStatusEl.className = `badge ${getStatusBadgeClass(order.status)}`;
    orderStatusEl.textContent = getStatusText(order.status);
  }
  
  const orderPaymentEl = document.getElementById('order-payment');
  if (orderPaymentEl) orderPaymentEl.textContent = order.paymentMethod || 'N/A';
  
  const orderTotalEl = document.getElementById('order-total');
  if (orderTotalEl) orderTotalEl.textContent = `$${order.total.toFixed(2)}`;
  
  const sellerNameEl = document.getElementById('seller-name-badge');
  if (sellerNameEl && seller) sellerNameEl.textContent = seller.name || 'Vendedor';
  
  // Renderizar items
  const orderItemsEl = document.getElementById('order-items');
  if (orderItemsEl && order.items) {
    orderItemsEl.innerHTML = order.items.map(item => `
      <div class="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
        <img src="${item.product?.image || 'https://via.placeholder.com/64'}" alt="${item.product?.name || 'Producto'}" class="rounded" style="width: 4rem; height: 4rem; object-fit: cover;" onerror="this.src='https://via.placeholder.com/64'">
        <div class="flex-grow-1">
          <p class="mb-0 fw-medium">${item.product?.name || 'Producto'}</p>
          <p class="text-muted mb-0 small">${item.quantity} ${item.product?.unit || 'unidad'}</p>
        </div>
        <p class="mb-0 fw-bold">$${((item.product?.price || 0) * item.quantity).toFixed(2)}</p>
      </div>
    `).join('');
  }
  
  // Configurar chat con vendedor
  setTimeout(() => {
    const chatInput = document.getElementById('seller-chat-input');
    const sendBtn = document.getElementById('send-seller-message');
    const chatMessages = document.getElementById('seller-chat-messages');
    
    if (sendBtn && chatInput && chatMessages) {
      const sendMessage = () => {
        const message = chatInput.value.trim();
        if (!message) return;
        
        if (!AppState.user) {
          alert('Inicia sesión para usar el chat');
          return;
        }
        
        // Agregar mensaje del usuario
        const userMessage = document.createElement('div');
        userMessage.className = 'mb-2 text-end';
        userMessage.innerHTML = `<p class="mb-0 small bg-success text-white p-2 rounded d-inline-block">${message}</p>`;
        chatMessages.appendChild(userMessage);
        
        chatInput.value = '';
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Simular respuesta del vendedor
        setTimeout(() => {
          const sellerMessage = document.createElement('div');
          sellerMessage.className = 'mb-2';
          sellerMessage.innerHTML = `<p class="mb-0 small text-muted">${seller?.name || 'Vendedor'}: Gracias por tu mensaje. Te responderé pronto.</p>`;
          chatMessages.appendChild(sellerMessage);
          chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 1000);
      };
      
      sendBtn.addEventListener('click', sendMessage);
      chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
      });
    }
    
    // Configurar descarga de factura
    const downloadBtn = document.getElementById('download-invoice-btn');
    const invoiceError = document.getElementById('invoice-error');
    
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        if (order.status === 'delivered' || order.status === 'shipped') {
          // Simular descarga
          const invoiceContent = `
FACTURA - ${order.id}
Fecha: ${new Date(order.date).toLocaleDateString('es-ES')}
Total: $${order.total.toFixed(2)}
Método de pago: ${order.paymentMethod}
          `;
          const blob = new Blob([invoiceContent], { type: 'text/plain' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `factura-${order.id}.txt`;
          a.click();
          URL.revokeObjectURL(url);
        } else {
          if (invoiceError) {
            invoiceError.textContent = 'Factura no disponible. La factura estará disponible cuando el pedido sea entregado.';
            invoiceError.classList.remove('d-none');
            setTimeout(() => {
              if (invoiceError) invoiceError.classList.add('d-none');
            }, 5000);
          }
        }
      });
    }
  }, 100);
}

// Función global para ver detalles de pedido
window.viewOrderDetails = function(orderId) {
  AppState.selectedOrderId = orderId;
  navigateTo('order-detail');
};

// Función global para descargar factura
window.downloadInvoice = function(orderId) {
  const orders = AppState.orders || [];
  const order = orders.find(o => o.id === orderId);
  
  if (!order) {
    alert('Pedido no encontrado');
    return;
  }
  
  if (order.status === 'delivered' || order.status === 'shipped') {
    const invoiceContent = `
FACTURA - ${order.id}
Fecha: ${new Date(order.date).toLocaleDateString('es-ES')}
Total: $${order.total.toFixed(2)}
Método de pago: ${order.paymentMethod}
    `;
    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `factura-${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  } else {
    alert('Factura no disponible. La factura estará disponible cuando el pedido sea entregado.');
  }
};

function populateMyProducts() {
  const products = AppState.products.filter(p => p.sellerId === AppState.user?.id);
  const gridEl = document.getElementById('my-products-grid');
  
  if (gridEl) {
    if (products.length === 0) {
      gridEl.innerHTML = `
        <div class="col-span-full text-center py-12">
          <p class="text-gray-500 mb-4">No tienes productos registrados</p>
          <button onclick="navigateTo('register-product')" class="btn btn-primary">Registrar Primer Producto</button>
        </div>
      `;
    } else {
      gridEl.innerHTML = products.map(product => `
        <div class="card">
          <div class="aspect-video w-full overflow-hidden rounded-t-lg">
            <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/400x300?text=Sin+Imagen'">
          </div>
          <div class="p-4">
            <h3>${product.name}</h3>
            <p class="text-gray-600 mt-1">${product.category}</p>
            <div class="mt-4 flex items-center justify-between">
              <div>
                <p class="text-green-600">$${product.price} / ${product.unit}</p>
                <p class="text-sm ${product.stock === 0 ? 'text-red-600' : product.stock < 10 ? 'text-yellow-600' : 'text-green-600'}">Stock: ${product.stock}</p>
              </div>
              <button onclick="deleteMyProduct('${product.id}')" class="text-red-600 hover:text-red-700">
                <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      `).join('');
    }
  }
}

function populateReceivedOrders() {
  const allOrders = getOrders();
  const myOrders = allOrders.filter(o => {
    const orderProduct = o.items[0]?.product;
    return orderProduct && orderProduct.sellerId === AppState.user?.id;
  });
  
  const countEl = document.getElementById('received-orders-count');
  if (countEl) countEl.textContent = `${myOrders.length} pedido${myOrders.length !== 1 ? 's' : ''} recibido${myOrders.length !== 1 ? 's' : ''}`;
  
  const emptyEl = document.getElementById('received-orders-empty');
  const listEl = document.getElementById('received-orders-list');
  
  if (myOrders.length === 0) {
    if (emptyEl) emptyEl.classList.remove('d-none');
    if (listEl) listEl.innerHTML = '';
  } else {
    if (emptyEl) emptyEl.classList.add('d-none');
    if (listEl) {
      const getStatusText = (status) => {
        const map = { pending: 'Recibido', processing: 'Preparando', shipped: 'En Camino', delivered: 'Entregado', cancelled: 'Cancelado' };
        return map[status] || status;
      };
      
      const getStatusBadgeClass = (status) => {
        const map = {
          pending: 'bg-info bg-opacity-25 text-info',
          processing: 'bg-warning bg-opacity-25 text-warning',
          shipped: 'bg-purple bg-opacity-25 text-purple',
          delivered: 'bg-success bg-opacity-25 text-success',
          cancelled: 'bg-danger bg-opacity-25 text-danger'
        };
        return map[status] || 'bg-secondary bg-opacity-25 text-secondary';
      };
      
      listEl.innerHTML = myOrders.map(order => `
        <div class="card mb-3">
          <div class="card-body">
            <div class="d-flex align-items-center justify-content-between mb-3">
              <div>
                <h5 class="mb-1">${order.id}</h5>
                <p class="text-muted mb-0 small">${new Date(order.date).toLocaleDateString('es-ES')}</p>
              </div>
              <span class="badge ${getStatusBadgeClass(order.status)}">${getStatusText(order.status)}</span>
            </div>
            <div class="border-top pt-3">
              <p class="text-muted mb-2 small">Productos:</p>
              ${order.items.map(item => `
                <div class="d-flex align-items-center justify-content-between small mb-2">
                  <span>${item.product?.name || 'Producto'} x ${item.quantity} ${item.product?.unit || 'unidad'}</span>
                  <span>$${((item.product?.price || 0) * item.quantity).toFixed(2)}</span>
                </div>
              `).join('')}
              <div class="mt-3 pt-3 border-top d-flex justify-content-between">
                <span class="fw-medium">Total:</span>
                <span class="text-success fw-bold">$${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      `).join('');
    }
  }
}

function populateSalesHistory() {
  const allOrders = getOrders();
  const mySales = allOrders.filter(o => {
    const orderProduct = o.items[0]?.product;
    return orderProduct && orderProduct.sellerId === AppState.user?.id;
  });
  
  const totalSales = mySales.reduce((sum, o) => sum + o.total, 0);
  
  const amountEl = document.getElementById('total-sales-amount');
  if (amountEl) amountEl.textContent = `Total vendido: $${totalSales.toFixed(2)}`;
  
  const emptyEl = document.getElementById('sales-empty');
  const listEl = document.getElementById('sales-list');
  
  if (mySales.length === 0) {
    if (emptyEl) emptyEl.classList.remove('d-none');
    if (listEl) listEl.innerHTML = '';
  } else {
    if (emptyEl) emptyEl.classList.add('d-none');
    if (listEl) {
      listEl.innerHTML = mySales.map(order => `
        <div class="d-flex align-items-center justify-content-between p-3 bg-light rounded mb-2">
          <div>
            <p class="mb-0 fw-medium">${order.id}</p>
            <p class="text-muted mb-0 small">${new Date(order.date).toLocaleDateString('es-ES')}</p>
          </div>
          <div class="text-end">
            <p class="mb-0 text-success fw-bold">$${order.total.toFixed(2)}</p>
            <span class="small text-muted">${order.items?.length || 0} producto${(order.items?.length || 0) !== 1 ? 's' : ''}</span>
          </div>
        </div>
      `).join('');
    }
  }
}

function populateUserManagement() {
  const users = getUsers();
  
  const countEl = document.getElementById('users-count');
  if (countEl) countEl.textContent = `Total: ${users.length} usuarios`;
  
  const tbody = document.getElementById('users-table-body');
  if (tbody) {
    tbody.innerHTML = users.map(user => {
      const roleBadgeClass = user.role === 'administrador' 
        ? 'bg-success bg-opacity-25 text-success' 
        : user.role === 'vendedor' 
          ? 'bg-primary bg-opacity-25 text-primary' 
          : 'bg-secondary bg-opacity-25 text-secondary';
      
      return `
      <tr class="border-bottom">
        <td class="p-3">${user.name || 'N/A'}</td>
        <td class="p-3">${user.email || 'N/A'}</td>
        <td class="p-3">
          <span class="badge ${roleBadgeClass}">${user.role || 'cliente'}</span>
        </td>
        <td class="p-3">${user.phone || 'N/A'}</td>
        <td class="p-3">
          <button onclick="editUser('${user.id}')" class="btn btn-link text-primary text-decoration-none p-0 me-2">Editar</button>
          <button onclick="deleteUser('${user.id}')" class="btn btn-link text-danger text-decoration-none p-0">Eliminar</button>
        </td>
      </tr>
    `;
    }).join('');
  }
}

function populateProductManagement() {
  const products = AppState.products || [];
  
  const countEl = document.getElementById('products-count-admin');
  if (countEl) countEl.textContent = `Total: ${products.length} productos`;
  
  const gridEl = document.getElementById('admin-products-grid');
  if (gridEl) {
    gridEl.innerHTML = products.map(product => `
      <div class="card mb-3">
        <div class="ratio ratio-16x9 overflow-hidden">
          <img src="${product.image}" alt="${product.name}" class="object-fit-cover" onerror="this.src='https://via.placeholder.com/400x300?text=Sin+Imagen'">
        </div>
        <div class="card-body">
          <h5 class="card-title">${product.name}</h5>
          <p class="text-muted mb-2 small">${product.category}</p>
          <p class="text-success mb-2 fw-bold">$${product.price} / ${product.unit}</p>
          <p class="text-muted mb-3 small">Vendedor: ${product.seller || 'N/A'}</p>
          <div class="d-flex gap-2">
            <button onclick="editAdminProduct('${product.id}')" class="btn btn-secondary btn-sm flex-grow-1">Editar</button>
            <button onclick="deleteAdminProduct('${product.id}')" class="btn btn-danger btn-sm flex-grow-1">Eliminar</button>
          </div>
        </div>
      </div>
    `).join('');
  }
}

function populateOrderManagement() {
  const orders = getOrders();
  
  const countEl = document.getElementById('orders-count-admin');
  if (countEl) countEl.textContent = `Total: ${orders.length} pedidos`;
  
  const listEl = document.getElementById('admin-orders-list');
  if (listEl) {
    listEl.innerHTML = orders.map(order => `
      <div class="card mb-3">
        <div class="card-body">
          <div class="d-flex align-items-center justify-content-between mb-3">
            <div>
              <h5 class="mb-1">${order.id}</h5>
              <p class="text-muted mb-0 small">${new Date(order.date).toLocaleDateString('es-ES')}</p>
            </div>
            <div class="d-flex align-items-center gap-3">
              <select onchange="updateOrderStatusHandler('${order.id}', this.value)" class="form-select form-select-sm">
                <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Recibido</option>
                <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Preparando</option>
                <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>En Camino</option>
                <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Entregado</option>
                <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelado</option>
              </select>
              <span class="text-success fw-bold">$${order.total.toFixed(2)}</span>
            </div>
          </div>
          <div class="border-top pt-3">
            <p class="text-muted mb-2 small">Productos:</p>
            ${order.items?.map(item => `
              <div class="d-flex align-items-center justify-content-between small mb-2">
                <span>${item.product?.name || 'Producto'} x ${item.quantity} ${item.product?.unit || 'unidad'}</span>
                <span>$${((item.product?.price || 0) * item.quantity).toFixed(2)}</span>
              </div>
            `).join('') || ''}
          </div>
        </div>
      </div>
    `).join('');
  }
}

function populateReports() {
  const stats = {
    totalUsers: getUsers().length,
    totalProducts: AppState.products.length,
    totalOrders: getOrders().length,
    totalRevenue: getOrders().reduce((sum, o) => sum + o.total, 0)
  };
  
  const usersEl = document.getElementById('report-total-users');
  if (usersEl) usersEl.textContent = stats.totalUsers;
  
  const productsEl = document.getElementById('report-total-products');
  if (productsEl) productsEl.textContent = stats.totalProducts;
  
  const ordersEl = document.getElementById('report-total-orders');
  if (ordersEl) ordersEl.textContent = stats.totalOrders;
  
  const revenueEl = document.getElementById('report-total-revenue');
  if (revenueEl) revenueEl.textContent = `$${stats.totalRevenue.toFixed(2)}`;
}

// Hacer funciones globales
window.handleQuickAdd = handleQuickAdd;
window.handleProductClickById = handleProductClickById;
window.removeCartItem = removeCartItem;
window.updateCartItemQty = updateCartItemQty;
window.proceedToPayment = proceedToPayment;
window.updateProductQuantity = updateProductQuantity;
window.addProductToCart = addProductToCart;
window.deleteMyProduct = deleteMyProduct;
window.editUser = editUser;
window.deleteUser = deleteUser;
window.editAdminProduct = editAdminProduct;
window.deleteAdminProduct = deleteAdminProduct;
window.updateOrderStatusHandler = updateOrderStatusHandler;

