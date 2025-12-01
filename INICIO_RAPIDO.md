# 🚀 Inicio Rápido - AgroVerde

## 📋 Pasos para Ejecutar el Proyecto

### 1️⃣ **Instalar Node.js** (si no lo tienes)
- Descarga desde: https://nodejs.org/
- Instala la versión LTS (recomendada)
- Verifica la instalación:
  ```bash
  node --version
  npm --version
  ```

### 2️⃣ **Instalar Dependencias**
Abre la terminal en la carpeta del proyecto y ejecuta:
```bash
npm install
```

### 3️⃣ **Configurar MongoDB**

**Opción A: MongoDB Atlas (Recomendado - Más Fácil)**
1. Ve a https://www.mongodb.com/cloud/atlas
2. Crea una cuenta gratuita
3. Crea un cluster gratuito
4. Obtén la cadena de conexión (Connection String)
5. Ejemplo: `mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/agroverde?retryWrites=true&w=majority`

**Opción B: MongoDB Local**
1. Descarga MongoDB: https://www.mongodb.com/try/download/community
2. Instálalo
3. Inícialo:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   mongod
   ```

### 4️⃣ **Crear Archivo .env**
Crea un archivo llamado `.env` en la raíz del proyecto con este contenido:

```env
PORT=3000
NODE_ENV=development

# Para MongoDB Atlas (reemplaza con tu cadena de conexión):
MONGODB_URI=mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/agroverde?retryWrites=true&w=majority

# O para MongoDB local:
# MONGODB_URI=mongodb://localhost:27017/agroverde

JWT_SECRET=mi_clave_secreta_super_segura_123456
JWT_EXPIRE=7d
```

> **⚠️ IMPORTANTE**: Reemplaza `usuario:password` y `cluster0.xxxxx` con tus datos reales de MongoDB Atlas

### 5️⃣ **Iniciar el Servidor**

**Para Desarrollo (con auto-reload):**
```bash
npm run dev
```

**Para Producción:**
```bash
npm start
```

### 6️⃣ **Abrir en el Navegador**
Abre tu navegador y ve a:
```
http://localhost:3000
```

## ✅ Verificación

Si todo está bien, deberías ver:
- ✅ Mensaje en la terminal: `✅ Conectado a MongoDB`
- ✅ Mensaje: `🚀 Servidor corriendo en http://localhost:3000`
- ✅ La página de login se carga en el navegador

## 🐛 Solución de Problemas

### Error: "Cannot find module"
```bash
# Ejecuta esto:
npm install
```

### Error: "Cannot connect to MongoDB"
- Verifica que MongoDB esté corriendo (si es local)
- Revisa la cadena de conexión en `.env`
- Asegúrate de que la IP esté permitida en MongoDB Atlas

### Error: "Port 3000 already in use"
- Cambia el puerto en `.env`: `PORT=3001`
- O cierra el proceso que usa el puerto 3000

### Error: "JWT_SECRET is not defined"
- Asegúrate de tener el archivo `.env` creado
- Verifica que tenga la línea `JWT_SECRET=...`

## 📝 Comandos Útiles

```bash
# Instalar dependencias
npm install

# Iniciar servidor (desarrollo)
npm run dev

# Iniciar servidor (producción)
npm start

# Ver versión de Node.js
node --version

# Ver versión de npm
npm --version
```

## 🎯 Archivo Principal

El archivo que ejecutas es: **`server.js`**

Este archivo:
- Inicia el servidor Express
- Conecta a MongoDB
- Sirve los archivos estáticos (HTML, CSS, JS)
- Maneja las rutas API

---

**¡Listo! Tu aplicación debería estar funcionando en http://localhost:3000** 🎉

