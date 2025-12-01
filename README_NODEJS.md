# 🚀 AgroVerde - Guía de Migración a Node.js y MongoDB

## 📋 Cambios Realizados

El proyecto ha sido migrado completamente a **Node.js** con **Express** y **MongoDB** usando **Mongoose**.

## 🏗️ Nueva Estructura

```
AgroVerde html/
├── server.js                 # Servidor Express principal
├── package.json              # Dependencias de Node.js
├── .env.example              # Variables de entorno de ejemplo
├── .gitignore                # Archivos ignorados por Git
│
├── config/
│   └── database.js           # Configuración de MongoDB
│
├── models/                   # Modelos de Mongoose (MongoDB)
│   ├── Usuario.js
│   ├── Producto.js
│   ├── Pedido.js
│   └── Carrito.js
│
├── middleware/
│   └── auth.js               # Middleware de autenticación JWT
│
├── routes/
│   └── api/                  # Rutas API REST
│       ├── auth.js
│       ├── products.js
│       ├── orders.js
│       ├── cart.js
│       ├── users.js
│       ├── profile.js
│       └── reports.js
│
├── vista/
│   └── page/
│       └── api.js            # Cliente API para el frontend
│
└── [resto de archivos...]
```

## 🔧 Instalación

### 1. Instalar Node.js
Asegúrate de tener Node.js instalado (versión 14 o superior):
```bash
node --version
npm --version
```

### 2. Instalar MongoDB
- **Opción 1**: Instalar MongoDB localmente
  - Descargar desde: https://www.mongodb.com/try/download/community
  - O usar MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

- **Opción 2**: Usar MongoDB Atlas (recomendado para desarrollo)
  - Crear cuenta gratuita
  - Crear un cluster
  - Obtener la cadena de conexión

### 3. Instalar Dependencias
```bash
npm install
```

### 4. Configurar Variables de Entorno
Copia `.env.example` a `.env` y configura:
```bash
cp .env.example .env
```

Edita `.env`:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/agroverde
# O para MongoDB Atlas:
# MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/agroverde?retryWrites=true&w=majority
JWT_SECRET=tu_secret_key_super_segura_aqui
JWT_EXPIRE=7d
```

### 5. Iniciar MongoDB (si es local)
```bash
# Windows
net start MongoDB

# macOS/Linux
mongod
```

### 6. Iniciar el Servidor
```bash
# Desarrollo (con nodemon)
npm run dev

# Producción
npm start
```

El servidor estará disponible en: `http://localhost:3000`

## 📡 API REST Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `POST /api/auth/forgot-password` - Recuperar contraseña
- `GET /api/auth/me` - Obtener usuario actual

### Productos
- `GET /api/products` - Listar productos (con filtros)
- `GET /api/products/:id` - Obtener producto por ID
- `POST /api/products` - Crear producto (vendedores)
- `PUT /api/products/:id` - Actualizar producto
- `POST /api/products/:id/approve` - Aprobar producto (admin)
- `POST /api/products/:id/reject` - Rechazar producto (admin)
- `DELETE /api/products/:id` - Eliminar producto

### Pedidos
- `GET /api/orders` - Listar pedidos
- `GET /api/orders/:id` - Obtener pedido por ID
- `POST /api/orders` - Crear pedido (clientes)
- `PUT /api/orders/:id/status` - Cambiar estado
- `POST /api/orders/:id/cancel` - Cancelar pedido

### Carrito
- `GET /api/cart` - Obtener carrito
- `POST /api/cart/items` - Agregar producto
- `PUT /api/cart/items/:productId` - Actualizar cantidad
- `DELETE /api/cart/items/:productId` - Eliminar producto
- `DELETE /api/cart` - Limpiar carrito

### Usuarios (Solo Admin)
- `GET /api/users` - Listar usuarios
- `GET /api/users/:id` - Obtener usuario
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario
- `GET /api/users/role/:role` - Usuarios por rol

### Perfil
- `GET /api/profile` - Obtener perfil
- `PUT /api/profile` - Actualizar perfil
- `PUT /api/profile/password` - Cambiar contraseña
- `GET /api/profile/orders` - Historial de pedidos
- `GET /api/profile/statistics` - Estadísticas

### Reportes (Solo Admin)
- `GET /api/reports/general` - Reportes generales
- `GET /api/reports/seller/:sellerId` - Reportes por vendedor
- `GET /api/reports/products-by-category` - Reportes por categoría

## 🔐 Autenticación

El sistema usa **JWT (JSON Web Tokens)** para autenticación.

### Cómo funciona:
1. Usuario hace login → Recibe un token JWT
2. Token se guarda en `localStorage`
3. En cada petición, el token se envía en el header: `Authorization: Bearer <token>`
4. El middleware `auth.js` verifica el token

### Uso en el frontend:
```javascript
// El token se guarda automáticamente después del login
localStorage.setItem('token', token);

// Las peticiones incluyen el token automáticamente
import API from './vista/page/api.js';
const products = await API.products.getAll();
```

## 🔄 Migración del Frontend

El frontend ahora usa el cliente API (`vista/page/api.js`) en lugar de `localStorage` directo.

### Ejemplo de uso:
```javascript
// Antes (localStorage)
const users = getUsers();

// Ahora (API)
import API from './vista/page/api.js';
const result = await API.auth.login(email, password, uniqueId);
if (result.success) {
  localStorage.setItem('token', result.data.token);
  // Usar result.data.user
}
```

## 📦 Dependencias Principales

- **express**: Framework web para Node.js
- **mongoose**: ODM para MongoDB
- **bcryptjs**: Hash de contraseñas
- **jsonwebtoken**: Tokens JWT
- **express-validator**: Validación de datos
- **cors**: Habilitar CORS
- **dotenv**: Variables de entorno

## 🗄️ Base de Datos MongoDB

### Colecciones:
- **usuarios**: Usuarios del sistema
- **productos**: Productos agrícolas
- **pedidos**: Pedidos de compra
- **carritos**: Carritos de compras

### Índices:
Los modelos incluyen índices optimizados para búsquedas rápidas.

## 🚀 Próximos Pasos

1. **Actualizar el frontend** para usar completamente la API
2. **Agregar tests** unitarios y de integración
3. **Implementar paginación** en listados
4. **Agregar rate limiting** para seguridad
5. **Implementar subida de imágenes** (Multer)
6. **Agregar logging** (Winston)
7. **Configurar CI/CD**

## 🐛 Solución de Problemas

### Error: "Cannot connect to MongoDB"
- Verifica que MongoDB esté corriendo
- Revisa la cadena de conexión en `.env`
- Verifica que el puerto 27017 esté disponible

### Error: "JWT_SECRET is not defined"
- Asegúrate de tener un archivo `.env` con `JWT_SECRET`

### Error: "Port 3000 already in use"
- Cambia el puerto en `.env` o termina el proceso que usa el puerto 3000

## 📝 Notas

- El código anterior de `modelo/` y `controlador/` se mantiene para referencia
- Los modelos de Mongoose están en `models/`
- Las rutas API están en `routes/api/`
- El frontend puede seguir usando `localStorage` como fallback

---

**¡El proyecto está listo para usar con Node.js y MongoDB!** 🎉

