/**
 * SERVIDOR PRINCIPAL - AgroVerde
 * Servidor Express que maneja la API REST y sirve archivos estáticos
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname)));

// Rutas API (solo si existen)
try {
  const authRoutes = require('./routes/api/auth');
  const productRoutes = require('./routes/api/products');
  const orderRoutes = require('./routes/api/orders');
  const cartRoutes = require('./routes/api/cart');
  const userRoutes = require('./routes/api/users');
  const profileRoutes = require('./routes/api/profile');
  const reportRoutes = require('./routes/api/reports');

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/reports', reportRoutes);
  
  console.log('✅ Rutas API cargadas');
} catch (error) {
  console.log('ℹ️  Rutas API no disponibles. El proyecto funcionará solo con localStorage.');
}

// Ruta principal - servir index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Ruta para todas las demás páginas (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Intentar conectar a MongoDB (opcional)
const USE_MONGODB = process.env.USE_MONGODB !== 'false';

if (USE_MONGODB) {
  try {
    const connectDB = require('./config/database');
    const MONGODB_URI = process.env.MONGODB_URI;
    
    if (MONGODB_URI && MONGODB_URI !== 'mongodb://localhost:27017/agroverde') {
      connectDB().then(() => {
        startServer(true);
      }).catch((error) => {
        console.warn('⚠️  No se pudo conectar a MongoDB. El proyecto funcionará con localStorage.');
        startServer(false);
      });
    } else {
      console.log('ℹ️  MongoDB no configurado. El proyecto funcionará con localStorage.');
      startServer(false);
    }
  } catch (error) {
    console.log('ℹ️  MongoDB no disponible. El proyecto funcionará con localStorage.');
    startServer(false);
  }
} else {
  console.log('ℹ️  MongoDB desactivado. El proyecto funcionará con localStorage.');
  startServer(false);
}

function startServer(useMongoDB = false) {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📊 Entorno: ${process.env.NODE_ENV || 'development'}`);
    console.log(`💾 Modo: ${useMongoDB ? 'MongoDB' : 'localStorage (sin base de datos)'}`);
    console.log(`🌐 Abre tu navegador en: http://localhost:${PORT}`);
  });
}

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

module.exports = app;

