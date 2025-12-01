# 🚀 Ejecutar AgroVerde SIN MongoDB

## ✅ Configuración Rápida

El proyecto está configurado para funcionar **sin MongoDB**, usando solo **localStorage** en el navegador.

## 📋 Pasos para Ejecutar

### 1️⃣ **Instalar Node.js** (si no lo tienes)
- Descarga desde: https://nodejs.org/
- Instala la versión LTS

### 2️⃣ **Instalar Dependencias**
Abre la terminal en la carpeta del proyecto:
```bash
npm install
```

### 3️⃣ **Iniciar el Servidor**
```bash
npm run dev
```

O para producción:
```bash
npm start
```

### 4️⃣ **Abrir en el Navegador**
Abre tu navegador y ve a:
```
http://localhost:3000
```

## ✅ ¡Listo!

El servidor está corriendo y el proyecto funciona completamente con **localStorage**.

## 📝 ¿Qué hace el servidor?

- ✅ Sirve los archivos HTML, CSS y JavaScript
- ✅ Permite que la aplicación funcione como SPA (Single Page Application)
- ✅ Los datos se guardan en localStorage del navegador
- ✅ No necesita base de datos

## 🔄 Cuando quieras usar MongoDB

1. Configura MongoDB (local o Atlas)
2. Edita el archivo `.env`:
   ```env
   USE_MONGODB=true
   MONGODB_URI=tu_cadena_de_conexion_aqui
   ```
3. Reinicia el servidor

## 🎯 Archivo Principal

El archivo que ejecutas es: **`server.js`**

Este archivo:
- Inicia el servidor Express
- Sirve los archivos estáticos (HTML, CSS, JS)
- Intenta conectar a MongoDB (pero funciona sin él)

---

**¡El proyecto funciona perfectamente sin MongoDB usando localStorage!** 🎉

