# Vista - Frontend de Agroverde

Este directorio contiene toda la interfaz de usuario (frontend) del sistema Agroverde, organizada según el patrón MVC (Modelo-Vista-Controlador).

## Estructura

```
vista/
├── css/
│   └── styles.css              # Estilos personalizados del sistema
├── img/
│   ├── agroverde logo.png      # Logo principal de Agroverde
│   └── agroverde logodistintivo.png  # Logo distintivo (watermark)
└── page/
    ├── app.js                  # Aplicación principal (SPA)
    ├── storage.js              # Gestión de localStorage
    └── components/             # Componentes HTML reutilizables
        ├── auth/               # Autenticación
        │   ├── Login.html
        │   ├── Register.html
        │   └── ForgotPassword.html
        ├── dashboard/          # Dashboards por rol
        │   ├── AdminDashboard.html
        │   ├── ClientDashboard.html
        │   └── SellerDashboard.html
        ├── products/           # Productos
        │   ├── ProductCatalog.html
        │   ├── ProductDetail.html
        │   └── RegisterProduct.html
        ├── cart/               # Carrito de compras
        │   └── Cart.html
        ├── checkout/           # Proceso de pago
        │   └── Checkout.html
        ├── profile/            # Perfil de usuario
        │   ├── Profile.html
        │   ├── OrderHistory.html
        │   └── OrderDetail.html
        ├── seller/             # Funcionalidades de vendedor
        │   ├── MyProducts.html
        │   ├── ReceivedOrders.html
        │   └── SalesHistory.html
        └── admin/              # Funcionalidades de administrador
            ├── UserManagement.html
            ├── ProductManagement.html
            ├── OrderManagement.html
            └── Reports.html
```

## Componentes Principales

### 1. CSS (`css/styles.css`)

Archivo de estilos personalizados que complementa Bootstrap 5.3.2:

- **Variables CSS**: Colores principales (`#16a34a` verde, `#ffffff` blanco)
- **Componentes personalizados**: Cards, botones, formularios
- **Watermark**: Estilos para el logo de fondo
- **Responsive**: Media queries para diferentes tamaños de pantalla
- **Comentarios en español**: Todas las clases están documentadas

#### Clases principales:
- `.watermark-img`: Logo de fondo con transparencia
- `.login-fullscreen`: Login a pantalla completa
- `.icon`, `.icon-lg`, `.icon-xl`: Tamaños de iconos SVG
- `.agro-container`: Contenedor personalizado

### 2. Imágenes (`img/`)

- **agroverde logo.png**: Logo principal usado en el header
- **agroverde logodistintivo.png**: Logo usado como watermark de fondo en todas las páginas

### 3. Aplicación Principal (`page/app.js`)

Archivo JavaScript que gestiona toda la aplicación como SPA (Single Page Application):

#### Funcionalidades principales:

- **Gestión de estado**: `AppState` mantiene el estado global
- **Navegación**: Sistema de rutas interno
- **Renderizado dinámico**: Carga y renderiza componentes HTML
- **Integración con controladores**: Usa los controladores del backend cuando están disponibles
- **Gestión de carrito**: Agrega, elimina, actualiza productos
- **Gestión de pedidos**: Crea, lista, actualiza estados
- **Dashboards**: Renderiza dashboards con gráficas (Chart.js)
- **Validaciones**: Validación de formularios en el frontend

#### Funciones principales:

```javascript
// Navegación
navigateTo(view)              // Navegar a una vista
render()                     // Renderizar la vista actual
loadHTMLComponent(view)      // Cargar componente HTML

// Handlers
handleLogin(userData)        // Manejar login
handleRegister(userData)     // Manejar registro
handleAddToCart(product, qty) // Agregar al carrito
handleCheckout(paymentMethod) // Procesar compra

// Renderizado de vistas
renderLogin()                // Renderizar login
renderClientDashboard()      // Renderizar dashboard cliente
renderProductCatalog()       // Renderizar catálogo
// ... y muchas más
```

### 4. Storage (`page/storage.js`)

Gestión de `localStorage` para persistencia de datos:

#### Funciones principales:

```javascript
// Usuarios
getUsers()                   // Obtener todos los usuarios
getUserById(id)              // Obtener usuario por ID
saveUser(user)               // Guardar/actualizar usuario
getCurrentUser()             // Obtener usuario actual
setCurrentUser(user)         // Establecer usuario actual

// Productos
getProducts()                // Obtener todos los productos
getProductById(id)           // Obtener producto por ID
saveProduct(product)         // Guardar/actualizar producto

// Pedidos
getOrders()                  // Obtener todos los pedidos
getOrderById(id)             // Obtener pedido por ID
saveOrder(order)             // Guardar pedido
getUserOrders(userId)        // Obtener pedidos de un usuario

// Carrito
getUserCart(userId)          // Obtener carrito del usuario
saveUserCart(userId, cart)   // Guardar carrito
clearUserCart(userId)        // Limpiar carrito
```

### 5. Componentes HTML (`page/components/`)

Componentes HTML reutilizables organizados por módulo:

#### Autenticación (`auth/`)
- **Login.html**: Formulario de inicio de sesión con campo condicional de ID único
- **Register.html**: Formulario de registro con campos dinámicos según rol
- **ForgotPassword.html**: Recuperación de contraseña

#### Dashboards (`dashboard/`)
- **AdminDashboard.html**: Dashboard del administrador con métricas y gráficas
- **ClientDashboard.html**: Dashboard del cliente con pedidos recientes
- **SellerDashboard.html**: Dashboard del vendedor con productos y ventas

#### Productos (`products/`)
- **ProductCatalog.html**: Catálogo de productos con filtros y búsqueda
- **ProductDetail.html**: Detalle de producto con opción de agregar al carrito
- **RegisterProduct.html**: Formulario para registrar nuevo producto (vendedores)

#### Carrito y Checkout (`cart/`, `checkout/`)
- **Cart.html**: Vista del carrito con opciones de editar cantidad
- **Checkout.html**: Proceso de pago con selección de método

#### Perfil (`profile/`)
- **Profile.html**: Edición de perfil de usuario
- **OrderHistory.html**: Historial de pedidos del cliente
- **OrderDetail.html**: Detalle de un pedido específico

#### Vendedor (`seller/`)
- **MyProducts.html**: Gestión de productos del vendedor
- **ReceivedOrders.html**: Pedidos recibidos del vendedor
- **SalesHistory.html**: Historial de ventas

#### Administrador (`admin/`)
- **UserManagement.html**: Gestión de usuarios
- **ProductManagement.html**: Gestión de productos (aprobación/rechazo)
- **OrderManagement.html**: Gestión de pedidos
- **Reports.html**: Reportes y estadísticas del sistema

## Tecnologías Utilizadas

- **HTML5**: Estructura semántica
- **Bootstrap 5.3.2**: Framework CSS para diseño responsive
- **JavaScript (ES6+)**: Lógica de la aplicación
- **Chart.js 4.4.0**: Gráficas en dashboards
- **localStorage**: Persistencia de datos en el navegador

## Características

### ✅ Diseño Responsive
- Adaptado para desktop, tablet y móvil
- Uso del sistema de grid de Bootstrap
- Media queries personalizadas

### ✅ Componentes Reutilizables
- Componentes HTML modulares
- Carga dinámica de componentes
- Sistema de caché para mejorar rendimiento

### ✅ Integración con Backend
- Usa controladores cuando están disponibles
- Fallback a métodos anteriores (compatibilidad)
- Validaciones tanto en frontend como backend

### ✅ Experiencia de Usuario
- Navegación fluida (SPA)
- Mensajes de error y éxito claros
- Estados de carga
- Validaciones en tiempo real

### ✅ Accesibilidad
- Etiquetas semánticas HTML5
- Atributos ARIA donde es necesario
- Navegación por teclado
- Contraste de colores adecuado

## Flujo de la Aplicación

1. **Inicio**: Usuario accede a `index.html`
2. **Carga**: Se cargan todos los módulos (Modelo, Controlador, Vista)
3. **Autenticación**: Usuario inicia sesión o se registra
4. **Dashboard**: Redirección según rol (Admin, Vendedor, Cliente)
5. **Navegación**: Usuario navega por las diferentes vistas
6. **Interacción**: Usuario interactúa con productos, carrito, pedidos, etc.
7. **Persistencia**: Datos guardados en `localStorage`

## Estructura de Datos

### AppState (Estado Global)
```javascript
{
  currentView: 'login',      // Vista actual
  user: null,                 // Usuario actual
  cart: [],                   // Carrito de compras
  selectedProduct: null,      // Producto seleccionado
  selectedOrderId: null,      // ID de pedido seleccionado
  orders: [],                 // Pedidos del usuario
  products: [],               // Productos disponibles
  showChat: false            // Estado del chat
}
```

## Personalización

### Colores
Los colores principales están definidos en `css/styles.css`:
- Verde principal: `#16a34a`
- Blanco: `#ffffff`
- Variables CSS para fácil personalización

### Logo Watermark
El logo de fondo se puede ajustar en `css/styles.css`:
- Opacidad: `.watermark-img { opacity: 0.60; }`
- Filtro: `.watermark-img { filter: grayscale(20%); }`
- Tamaño: `.watermark-img { max-width: 65%; }`

## Notas de Desarrollo

### Agregar Nueva Vista
1. Crear componente HTML en `page/components/`
2. Agregar ruta en `VIEW_TO_HTML` en `app.js`
3. Crear función `render[NombreVista]()` si es necesario
4. Agregar caso en `renderView()` y `populateHTML()`

### Agregar Nuevo Componente
1. Crear archivo HTML en la carpeta correspondiente
2. Usar clases de Bootstrap para estilos
3. Agregar comentarios en español
4. Probar en diferentes tamaños de pantalla

### Mejores Prácticas
- ✅ Usar Bootstrap para estilos base
- ✅ Agregar comentarios en español
- ✅ Validar formularios en frontend
- ✅ Manejar errores de forma amigable
- ✅ Mantener componentes pequeños y reutilizables
- ✅ Usar nombres descriptivos para funciones y variables

## Próximos Pasos

1. **Migrar más funcionalidades** a usar controladores
2. **Agregar tests** unitarios para componentes
3. **Implementar PWA** (Progressive Web App)
4. **Optimizar rendimiento** (lazy loading, code splitting)
5. **Agregar internacionalización** (i18n)

---

**La vista está completamente integrada con el modelo y controlador, proporcionando una experiencia de usuario fluida y profesional.** 🎨

