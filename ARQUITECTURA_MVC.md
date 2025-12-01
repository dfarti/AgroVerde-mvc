# 🏗️ Arquitectura MVC - AgroVerde

## 📐 Estructura MVC Actual

Después de la migración a Node.js y MongoDB, el proyecto mantiene una arquitectura **MVC (Modelo-Vista-Controlador)** clara y bien definida.

## 🗂️ Organización por Capas MVC

```
AgroVerde html/
│
├── 📦 MODELO (Backend - Lógica de Datos)
│   └── models/                    # Modelos de Mongoose (MongoDB)
│       ├── Usuario.js            # Modelo de Usuario
│       ├── Producto.js           # Modelo de Producto
│       ├── Pedido.js             # Modelo de Pedido
│       └── Carrito.js            # Modelo de Carrito
│
├── 🎮 CONTROLADOR (Backend - Lógica del Servidor)
│   └── routes/api/               # Rutas API REST (Controladores)
│       ├── auth.js               # Controlador de Autenticación
│       ├── products.js           # Controlador de Productos
│       ├── orders.js             # Controlador de Pedidos
│       ├── cart.js               # Controlador de Carrito
│       ├── users.js              # Controlador de Usuarios
│       ├── profile.js            # Controlador de Perfil
│       └── reports.js            # Controlador de Reportes
│
├── 🎨 VISTA (Frontend - Interfaz de Usuario)
│   └── vista/
│       ├── css/                  # Estilos
│       ├── img/                  # Imágenes
│       └── page/
│           ├── api.js            # Cliente API (comunicación con controladores)
│           ├── app.js            # Aplicación principal (SPA)
│           ├── storage.js        # Fallback localStorage
│           └── components/       # Componentes HTML
│               ├── auth/
│               ├── dashboard/
│               ├── products/
│               └── ...
│
└── ⚙️ CONFIGURACIÓN Y MIDDLEWARE
    ├── config/
    │   └── database.js           # Configuración de MongoDB
    ├── middleware/
    │   └── auth.js               # Middleware de autenticación
    └── server.js                  # Servidor Express
```

## 🔄 Flujo MVC en AgroVerde

### 1. **MODELO** (`models/`)
**Responsabilidad**: Representar los datos y la lógica de negocio

```javascript
// models/Usuario.js
const usuarioSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  // ...
});

// Métodos del modelo
usuarioSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('Usuario', usuarioSchema);
```

**Características**:
- ✅ Define la estructura de datos (esquemas Mongoose)
- ✅ Contiene validaciones de datos
- ✅ Incluye métodos de instancia (lógica de negocio)
- ✅ Maneja relaciones entre entidades
- ✅ No conoce la vista ni el controlador

### 2. **CONTROLADOR** (`routes/api/`)
**Responsabilidad**: Recibir solicitudes, procesar lógica, llamar al modelo, responder

```javascript
// routes/api/auth.js
router.post('/login', async (req, res) => {
  try {
    // 1. Recibir solicitud del cliente
    const { email, password, uniqueId } = req.body;
    
    // 2. Validar datos (express-validator)
    // ...
    
    // 3. Llamar al MODELO
    const usuario = await Usuario.findOne({ email });
    
    // 4. Procesar lógica de negocio
    const isMatch = await usuario.comparePassword(password);
    
    // 5. Responder a la VISTA
    res.json({
      success: true,
      data: { user: usuario.getPublicData(), token }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
```

**Características**:
- ✅ Recibe solicitudes HTTP (GET, POST, PUT, DELETE)
- ✅ Valida datos de entrada
- ✅ Llama a los modelos para operaciones de datos
- ✅ Aplica lógica de negocio y reglas
- ✅ Responde con JSON a la vista
- ✅ No conoce detalles de la vista (HTML, CSS)
- ✅ No contiene lógica de datos (eso es del modelo)

### 3. **VISTA** (`vista/`)
**Responsabilidad**: Interfaz de usuario, presentación, interacción

```javascript
// vista/page/api.js - Cliente API
export const authAPI = {
  login: (email, password, uniqueId) => 
    apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password, uniqueId }
    })
};

// vista/page/app.js - Aplicación SPA
API.auth.login(email, password, uniqueId)
  .then(result => {
    if (result.success) {
      // Actualizar interfaz
      handleLogin(result.data.user);
    }
  });
```

**Características**:
- ✅ Componentes HTML (presentación)
- ✅ Estilos CSS (apariencia)
- ✅ JavaScript del cliente (interacción)
- ✅ Cliente API para comunicarse con controladores
- ✅ No contiene lógica de negocio
- ✅ No accede directamente a la base de datos

## 🔗 Flujo Completo de una Solicitud

### Ejemplo: Login de Usuario

```
┌─────────────────────────────────────────────────────────────┐
│ 1. VISTA (Frontend)                                        │
│    Usuario ingresa email y contraseña en formulario       │
│    → app.js llama a API.auth.login()                      │
└────────────────────┬──────────────────────────────────────┘
                     │
                     │ HTTP POST /api/auth/login
                     │ { email, password, uniqueId }
                     ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. CONTROLADOR (Backend)                                    │
│    routes/api/auth.js                                       │
│    → Valida datos                                           │
│    → Llama al modelo                                        │
└────────────────────┬──────────────────────────────────────┘
                     │
                     │ await Usuario.findOne({ email })
                     ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. MODELO (Backend)                                         │
│    models/Usuario.js                                        │
│    → Busca en MongoDB                                       │
│    → Valida contraseña                                      │
│    → Retorna datos                                          │
└────────────────────┬──────────────────────────────────────┘
                     │
                     │ { user, token }
                     ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. CONTROLADOR (Backend)                                    │
│    → Formatea respuesta                                     │
│    → Responde con JSON                                      │
└────────────────────┬──────────────────────────────────────┘
                     │
                     │ JSON { success: true, data: {...} }
                     ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. VISTA (Frontend)                                         │
│    → Recibe respuesta                                       │
│    → Actualiza interfaz                                     │
│    → Redirige al dashboard                                  │
└─────────────────────────────────────────────────────────────┘
```

## 📋 Separación de Responsabilidades

### ✅ MODELO (`models/`)
- **SÍ hace**:
  - Define estructura de datos
  - Valida datos
  - Contiene métodos de instancia (lógica de negocio básica)
  - Maneja relaciones entre entidades
  - Interactúa con MongoDB

- **NO hace**:
  - No maneja HTTP
  - No renderiza HTML
  - No valida permisos de usuario
  - No formatea respuestas HTTP

### ✅ CONTROLADOR (`routes/api/`)
- **SÍ hace**:
  - Recibe solicitudes HTTP
  - Valida datos de entrada
  - Autentica y autoriza usuarios
  - Llama a los modelos
  - Aplica reglas de negocio complejas
  - Formatea respuestas JSON
  - Maneja errores

- **NO hace**:
  - No define estructura de datos
  - No renderiza HTML
  - No contiene lógica de presentación
  - No accede directamente a MongoDB (usa modelos)

### ✅ VISTA (`vista/`)
- **SÍ hace**:
  - Renderiza HTML
  - Aplica estilos CSS
  - Maneja interacciones del usuario
  - Hace peticiones HTTP a la API
  - Actualiza la interfaz según respuestas

- **NO hace**:
  - No contiene lógica de negocio
  - No accede directamente a la base de datos
  - No valida datos del servidor (solo validación básica frontend)
  - No procesa pagos o transacciones complejas

## 🎯 Ventajas de esta Arquitectura

### 1. **Separación Clara**
- Cada capa tiene una responsabilidad específica
- Fácil de entender y mantener
- Cambios en una capa no afectan las otras

### 2. **Escalabilidad**
- Fácil agregar nuevas funcionalidades
- Modelos reutilizables
- Controladores independientes

### 3. **Testabilidad**
- Modelos: Tests unitarios de lógica de datos
- Controladores: Tests de endpoints API
- Vista: Tests de interfaz

### 4. **Mantenibilidad**
- Código organizado y predecible
- Fácil encontrar y corregir bugs
- Nuevos desarrolladores entienden rápido

### 5. **Flexibilidad**
- Puede cambiar la base de datos sin afectar controladores
- Puede cambiar el frontend sin afectar backend
- API REST permite múltiples clientes (web, móvil, etc.)

## 📊 Comparación: Antes vs Ahora

### ❌ Antes (Redundante)
```
modelo/          → Modelos para localStorage (cliente)
controlador/     → Controladores cliente (no servidor)
models/          → Modelos Mongoose (servidor)
routes/api/      → Rutas API (servidor)
```
**Problema**: Duplicación de código y confusión

### ✅ Ahora (MVC Limpio)
```
models/          → MODELO (Mongoose, MongoDB)
routes/api/      → CONTROLADOR (Express, API REST)
vista/           → VISTA (HTML, CSS, JS, Cliente API)
```
**Ventaja**: Separación clara, sin redundancias

## 🔍 Ejemplo Práctico: Agregar Producto al Carrito

### 1. VISTA (`vista/page/app.js`)
```javascript
// Usuario hace clic en "Agregar al carrito"
function handleAddToCart(productId, quantity) {
  // Llamar al CONTROLADOR vía API
  API.cart.addItem(productId, quantity)
    .then(result => {
      if (result.success) {
        // Actualizar interfaz
        updateCartUI(result.data);
        showSuccess('Producto agregado al carrito');
      }
    });
}
```

### 2. CONTROLADOR (`routes/api/cart.js`)
```javascript
router.post('/items', auth, authorize('cliente'), async (req, res) => {
  // Validar datos
  const { productId, quantity } = req.body;
  
  // Llamar al MODELO
  const product = await Producto.findById(productId);
  const cart = await Carrito.findOne({ userId: req.userId });
  
  // Aplicar lógica de negocio
  if (!product.isAvailable()) {
    return res.status(400).json({ 
      success: false, 
      message: 'Producto no disponible' 
    });
  }
  
  // Actualizar usando el MODELO
  await cart.addItem(productId, quantity);
  
  // Responder a la VISTA
  res.json({ success: true, data: cart });
});
```

### 3. MODELO (`models/Carrito.js`)
```javascript
carritoSchema.methods.addItem = async function(productId, quantity) {
  const existingItem = this.items.find(item => 
    item.product.toString() === productId.toString()
  );
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.items.push({ product: productId, quantity });
  }
  
  return this.save(); // Guarda en MongoDB
};
```

## 🎓 Resumen

| Capa | Ubicación | Responsabilidad | Tecnología |
|------|----------|-----------------|------------|
| **MODELO** | `models/` | Datos y lógica de negocio | Mongoose, MongoDB |
| **CONTROLADOR** | `routes/api/` | Lógica del servidor, API | Express, Node.js |
| **VISTA** | `vista/` | Interfaz de usuario | HTML, CSS, JavaScript |

**Flujo**: VISTA → CONTROLADOR → MODELO → CONTROLADOR → VISTA

---

**¡La arquitectura MVC está correctamente implementada y sin redundancias!** 🎉

