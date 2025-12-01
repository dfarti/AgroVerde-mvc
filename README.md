# 🌱 AgroVerde - Plataforma de Comercio Agrícola

Sistema completo de comercio electrónico para productos agrícolas, desarrollado con arquitectura MVC (Modelo-Vista-Controlador) y tecnologías web modernas.

![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.2-7952B3?logo=bootstrap)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3)

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Características](#-características)
- [Arquitectura](#-arquitectura)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Tecnologías](#-tecnologías)
- [Instalación](#-instalación)
- [Uso](#-uso)
- [Roles de Usuario](#-roles-de-usuario)
- [Funcionalidades](#-funcionalidades)
- [Documentación](#-documentación)
- [Desarrollo](#-desarrollo)

## 🎯 Descripción

AgroVerde es una plataforma web completa para la compra y venta de productos agrícolas. Permite a los agricultores (vendedores) registrar y vender sus productos, a los clientes comprar productos frescos, y a los administradores gestionar todo el sistema.

### Objetivos
- Conectar agricultores con compradores
- Facilitar la comercialización de productos agrícolas
- Proporcionar una experiencia de usuario moderna y fluida
- Gestionar pedidos, productos y usuarios de forma eficiente

## ✨ Características

### 🎨 Interfaz de Usuario
- ✅ Diseño moderno y responsive (Bootstrap 5.3.2)
- ✅ Single Page Application (SPA) con navegación fluida
- ✅ Dashboards personalizados por rol
- ✅ Gráficas interactivas (Chart.js) para visualización de datos
- ✅ Logo watermark de fondo en todas las páginas
- ✅ Chat de soporte integrado

### 🔐 Autenticación y Seguridad
- ✅ Sistema de login con validación de ID único para @agroverde.com
- ✅ Registro con campos dinámicos según rol
- ✅ Recuperación de contraseña
- ✅ Validaciones en frontend y backend
- ✅ Permisos basados en roles

### 🛒 Funcionalidades de Compra
- ✅ Catálogo de productos con filtros y búsqueda
- ✅ Carrito de compras persistente
- ✅ Proceso de checkout con múltiples métodos de pago
- ✅ Historial de pedidos
- ✅ Seguimiento de estado de pedidos

### 📦 Gestión de Productos
- ✅ Registro de productos (vendedores)
- ✅ Aprobación/rechazo de productos (administradores)
- ✅ Gestión de stock
- ✅ Categorías de productos
- ✅ Búsqueda y filtrado avanzado

### 👥 Gestión de Usuarios
- ✅ Tres roles: Administrador, Vendedor, Cliente
- ✅ Gestión completa de usuarios (administradores)
- ✅ Perfiles personalizables
- ✅ Estadísticas por usuario

### 📊 Reportes y Estadísticas
- ✅ Dashboards con métricas clave
- ✅ Gráficas de barras, líneas y circulares
- ✅ Reportes por vendedor, categoría, período
- ✅ Análisis de ventas y productos

## 🏗️ Arquitectura

El proyecto sigue el patrón **MVC (Modelo-Vista-Controlador)** con Node.js y MongoDB:

```
┌─────────────────────────────────────────────────────────┐
│                    VISTA (Frontend)                      │
│  vista/                                                  │
│  ├── HTML Components (presentación)                     │
│  ├── CSS (estilos)                                      │
│  └── JavaScript (interacción, cliente API)              │
└────────────────────┬──────────────────────────────────────┘
                     │
                     │ HTTP Requests (REST API)
                     │ JSON
                     ↓
┌─────────────────────────────────────────────────────────┐
│                CONTROLADOR (Backend)                    │
│  routes/api/                                            │
│  ├── auth.js (autenticación)                           │
│  ├── products.js (productos)                            │
│  ├── orders.js (pedidos)                                │
│  └── ... (recibe solicitudes, valida, procesa)         │
└────────────────────┬──────────────────────────────────────┘
                     │
                     │ Llamadas a modelos
                     │ Operaciones de datos
                     ↓
┌─────────────────────────────────────────────────────────┐
│                  MODELO (Backend)                       │
│  models/                                                │
│  ├── Usuario.js (esquema y métodos)                   │
│  ├── Producto.js (esquema y métodos)                   │
│  ├── Pedido.js (esquema y métodos)                     │
│  └── Carrito.js (esquema y métodos)                    │
│                                                         │
│  MongoDB (Base de Datos)                                │
└─────────────────────────────────────────────────────────┘
```

> **Nota**: Para más detalles sobre la arquitectura MVC, ver [ARQUITECTURA_MVC.md](ARQUITECTURA_MVC.md)

### Componentes

- **Modelo** (`modelo/`): Lógica de datos, validaciones, reglas de negocio, repositorios
- **Vista** (`vista/`): Interfaz de usuario, componentes HTML, estilos, aplicación SPA
- **Controlador** (`controlador/`): Lógica del servidor, recibe solicitudes, llama al modelo, responde a la vista

## 📁 Estructura del Proyecto

```
AgroVerde html/
│
├── modelo/                      # Backend - Lógica de datos
│   ├── Usuario.js              # Modelo de Usuario
│   ├── Producto.js             # Modelo de Producto
│   ├── Pedido.js               # Modelo de Pedido
│   ├── Carrito.js              # Modelo de Carrito
│   ├── Database.js             # Repositorios (CRUD)
│   ├── Validations.js          # Validaciones reutilizables
│   ├── BusinessRules.js        # Reglas de negocio
│   ├── index.js                # Exportaciones
│   └── README.md               # Documentación del modelo
│
├── controlador/                 # Backend - Lógica del servidor
│   ├── AuthController.js       # Autenticación
│   ├── ProductController.js    # Productos
│   ├── OrderController.js      # Pedidos
│   ├── CartController.js       # Carrito
│   ├── UserController.js       # Usuarios
│   ├── ProfileController.js    # Perfil
│   ├── ReportController.js     # Reportes
│   ├── IntegrationHelper.js    # Helper de integración
│   ├── index.js                # Exportaciones
│   └── README.md               # Documentación del controlador
│
├── vista/                       # Frontend - Interfaz de usuario
│   ├── css/
│   │   └── styles.css          # Estilos personalizados
│   ├── img/
│   │   ├── agroverde logo.png
│   │   └── agroverde logodistintivo.png
│   ├── page/
│   │   ├── app.js              # Aplicación principal (SPA)
│   │   ├── storage.js          # Gestión de localStorage
│   │   └── components/         # Componentes HTML
│   │       ├── auth/           # Autenticación
│   │       ├── dashboard/      # Dashboards
│   │       ├── products/       # Productos
│   │       ├── cart/           # Carrito
│   │       ├── checkout/       # Checkout
│   │       ├── profile/        # Perfil
│   │       ├── seller/         # Vendedor
│   │       └── admin/          # Administrador
│   └── README.md               # Documentación de la vista
│
├── index.html                   # Punto de entrada de la aplicación
├── MEJORAS.md                   # Resumen de mejoras implementadas
└── README.md                    # Este archivo
```

## 🛠️ Tecnologías

### Frontend
- **HTML5**: Estructura semántica
- **CSS3**: Estilos personalizados
- **Bootstrap 5.3.2**: Framework CSS responsive
- **JavaScript (ES6+)**: Lógica de la aplicación
- **Chart.js 4.4.0**: Gráficas interactivas
- **Fetch API**: Comunicación con backend REST

### Backend (Servidor)
- **Node.js**: Runtime de JavaScript
- **Express**: Framework web
- **MongoDB**: Base de datos NoSQL
- **Mongoose**: ODM para MongoDB
- **JWT**: Autenticación con tokens
- **bcryptjs**: Hash de contraseñas
- **express-validator**: Validación de datos
- **CORS**: Habilitar peticiones cross-origin
- **Arquitectura MVC**: Separación de responsabilidades

### Herramientas
- **Git**: Control de versiones
- **VS Code / Cursor**: Editor de código recomendado
- **Nodemon**: Auto-reload en desarrollo
- **dotenv**: Variables de entorno

## 🚀 Instalación

### Requisitos
- **Node.js** (versión 14 o superior)
- **MongoDB** (local o MongoDB Atlas)
- Navegador web moderno (Chrome, Firefox, Edge, Safari)

### Pasos

1. **Clonar o descargar el proyecto**
   ```bash
   git clone [url-del-repositorio]
   cd "AgroVerde html"
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env.example .env
   ```
   Editar `.env` y configurar:
   - `MONGODB_URI`: Cadena de conexión a MongoDB
   - `JWT_SECRET`: Clave secreta para tokens JWT

4. **Iniciar MongoDB** (si es local)
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   mongod
   ```

5. **Iniciar el servidor**
   ```bash
   # Desarrollo (con nodemon)
   npm run dev
   
   # Producción
   npm start
   ```

6. **Acceder a la aplicación**
   - Abrir `http://localhost:3000` en el navegador

> **Nota**: Para más detalles sobre la migración a Node.js, ver [README_NODEJS.md](README_NODEJS.md)

## 💻 Uso

### Inicio Rápido

1. **Abrir la aplicación** en el navegador
2. **Iniciar sesión** con una cuenta de prueba:
   - **Administrador**: `comprador@agroverde.com` / `123456` / `ADM-001`
   - **Vendedor**: `vendedor@agroverde.com` / `123456` / `VEN-001`
   - **Cliente**: `cliente@gmail.com` / `123456`
3. **Explorar** las funcionalidades según tu rol

### Navegación

- **Login/Registro**: Página inicial
- **Dashboard**: Vista principal después del login (varía por rol)
- **Catálogo**: Ver todos los productos disponibles
- **Carrito**: Gestionar productos en el carrito (solo clientes)
- **Perfil**: Editar información personal
- **Mis Pedidos**: Ver historial de pedidos (solo clientes)

## 👥 Roles de Usuario

### 👨‍💼 Administrador
- Gestionar usuarios (crear, editar, eliminar)
- Aprobar/rechazar productos
- Gestionar pedidos
- Ver reportes y estadísticas
- Acceso completo al sistema

### 👨‍🌾 Vendedor
- Registrar productos
- Ver pedidos recibidos
- Ver historial de ventas
- Gestionar sus productos
- Dashboard con métricas de ventas

### 🛒 Cliente
- Ver catálogo de productos
- Agregar productos al carrito
- Realizar compras
- Ver historial de pedidos
- Editar perfil
- Chat con vendedores

## 📚 Funcionalidades Detalladas

### Módulo de Autenticación
- ✅ Login con validación de ID único para @agroverde.com
- ✅ Registro con campos dinámicos según rol
- ✅ Recuperación de contraseña
- ✅ Cierre de sesión

### Módulo de Productos
- ✅ Consultar catálogo de productos
- ✅ Filtrar por categoría
- ✅ Buscar productos
- ✅ Ver detalle de producto
- ✅ Registrar producto (vendedores)
- ✅ Aprobar/rechazar producto (administradores)

### Módulo de Carrito
- ✅ Agregar producto al carrito
- ✅ Eliminar producto del carrito
- ✅ Actualizar cantidad
- ✅ Ver carrito
- ✅ Persistencia en localStorage

### Módulo de Pagos
- ✅ Selección de método de pago
- ✅ Validación de disponibilidad
- ✅ Proceso de checkout
- ✅ Confirmación de compra

### Módulo de Pedidos
- ✅ Ver historial de compras
- ✅ Ver estados de pedido
- ✅ Cambiar estado (administradores/vendedores)
- ✅ Cancelar pedido
- ✅ Chat con vendedor (clientes)

### Módulo de Chat
- ✅ Chat de soporte (todos los usuarios)
- ✅ Chat con vendedor (clientes, desde pedidos)

### Módulo de Perfil
- ✅ Editar perfil
- ✅ Cambiar contraseña
- ✅ Ver estadísticas personales

### Módulo de Reportes (Administradores)
- ✅ Reportes generales del sistema
- ✅ Reportes por vendedor
- ✅ Reportes por categoría
- ✅ Gráficas de tendencias

## 📖 Documentación

Cada módulo tiene su propia documentación:

- **[Modelo README](modelo/README.md)**: Documentación del backend (modelos, repositorios, validaciones)
- **[Controlador README](controlador/README.md)**: Documentación de los controladores
- **[Vista README](vista/README.md)**: Documentación del frontend
- **[MEJORAS.md](MEJORAS.md)**: Resumen de mejoras implementadas

## 🔧 Desarrollo

### Agregar Nueva Funcionalidad

1. **Modelo**: Crear/actualizar modelo en `modelo/`
2. **Controlador**: Crear/actualizar controlador en `controlador/`
3. **Vista**: Crear componente HTML en `vista/page/components/`
4. **Integración**: Actualizar `app.js` para usar el nuevo controlador

### Estructura de Código

- **Comentarios en español**: Todo el código está comentado en español
- **Nombres descriptivos**: Funciones y variables con nombres claros
- **Separación de responsabilidades**: Cada módulo tiene una responsabilidad específica
- **Reutilización**: Componentes y funciones reutilizables

### Mejores Prácticas

- ✅ Usar controladores para toda la lógica del servidor
- ✅ Validar datos tanto en frontend como backend
- ✅ Manejar errores de forma amigable
- ✅ Mantener código limpio y documentado
- ✅ Seguir la arquitectura MVC

## 🎨 Personalización

### Colores
Los colores principales están en `vista/css/styles.css`:
- Verde: `#16a34a`
- Blanco: `#ffffff`

### Logo
- Logo principal: `vista/img/agroverde logo.png`
- Logo watermark: `vista/img/agroverde logodistintivo.png`

## 🚧 Próximos Pasos

- [ ] Migrar a API REST (Express, FastAPI, etc.)
- [ ] Implementar base de datos real (MySQL, PostgreSQL, MongoDB)
- [ ] Agregar tests unitarios y de integración
- [ ] Implementar PWA (Progressive Web App)
- [ ] Agregar internacionalización (i18n)
- [ ] Optimizar rendimiento (lazy loading, code splitting)
- [ ] Agregar autenticación JWT
- [ ] Implementar notificaciones en tiempo real

## 📝 Licencia

Este proyecto es un prototipo educativo desarrollado para demostración de arquitectura MVC y tecnologías web modernas.

## 👨‍💻 Autor

Desarrollado como prototipo completo de plataforma de comercio electrónico agrícola.

## 🙏 Agradecimientos

- Bootstrap por el framework CSS
- Chart.js por las librerías de gráficas
- Comunidad de desarrolladores web

---

**¡AgroVerde - Conectando agricultores con compradores!** 🌱✨

