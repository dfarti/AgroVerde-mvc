/**
 * RUTAS API: Autenticación
 * Endpoints para login, registro, logout, recuperación de contraseña
 */

const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Usuario = require('../../models/Usuario');
const { auth } = require('../../middleware/auth');

const router = express.Router();

// Generar token JWT
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'secret_key',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// @route   POST /api/auth/register
// @desc    Registrar nuevo usuario
// @access  Public
router.post('/register', [
  body('name').trim().notEmpty().withMessage('El nombre es obligatorio'),
  body('email').isEmail().withMessage('El correo electrónico no es válido'),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('phone').notEmpty().withMessage('El teléfono es obligatorio'),
  body('role').isIn(['administrador', 'vendedor', 'cliente']).withMessage('Rol inválido')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const { name, email, password, phone, address, role, uniqueId } = req.body;

    // Verificar si el email ya existe
    const existingUser = await Usuario.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'El correo electrónico ya está registrado'
      });
    }

    // Verificar ID único si aplica
    if (uniqueId) {
      const existingUniqueId = await Usuario.findOne({ uniqueId });
      if (existingUniqueId) {
        return res.status(400).json({
          success: false,
          message: 'El ID único ya está en uso'
        });
      }
    }

    // Crear usuario
    const usuario = new Usuario({
      name,
      email,
      password,
      phone,
      address: address || '',
      role,
      uniqueId: uniqueId || undefined
    });

    await usuario.save();

    // Generar token
    const token = generateToken(usuario._id);

    res.status(201).json({
      success: true,
      message: 'Cuenta creada exitosamente',
      data: {
        user: usuario.getPublicData(),
        token
      }
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear la cuenta',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/auth/login
// @desc    Iniciar sesión
// @access  Public
router.post('/login', [
  body('email').isEmail().withMessage('El correo electrónico no es válido'),
  body('password').notEmpty().withMessage('La contraseña es obligatoria')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const { email, password, uniqueId } = req.body;

    // Buscar usuario
    const usuario = await Usuario.findOne({ email }).select('+password');
    
    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'Usuario o contraseña incorrectos'
      });
    }

    // Verificar ID único si es @agroverde.com
    if (email.toLowerCase().endsWith('@agroverde.com')) {
      if (!uniqueId || usuario.uniqueId !== uniqueId) {
        return res.status(401).json({
          success: false,
          message: 'ID único incorrecto'
        });
      }
    }

    // Verificar contraseña
    const isMatch = await usuario.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Usuario o contraseña incorrectos'
      });
    }

    // Verificar que el usuario esté activo
    if (!usuario.active) {
      return res.status(401).json({
        success: false,
        message: 'Tu cuenta está inactiva'
      });
    }

    // Generar token
    const token = generateToken(usuario._id);

    res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        user: usuario.getPublicData(),
        token
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error al procesar el login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/auth/logout
// @desc    Cerrar sesión
// @access  Private
router.post('/logout', auth, async (req, res) => {
  try {
    // En una implementación real, aquí invalidarías el token
    // Por ahora solo confirmamos el logout
    res.json({
      success: true,
      message: 'Sesión cerrada exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al cerrar sesión'
    });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Recuperar contraseña
// @access  Public
router.post('/forgot-password', [
  body('email').isEmail().withMessage('El correo electrónico no es válido')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const { email } = req.body;

    const usuario = await Usuario.findOne({ email });
    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Correo no registrado'
      });
    }

    // En una implementación real, aquí enviarías un email con el enlace de recuperación
    // Por ahora solo confirmamos que se envió
    res.json({
      success: true,
      message: 'Se ha enviado un correo con las instrucciones para recuperar tu contraseña'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al procesar la solicitud'
    });
  }
});

// @route   GET /api/auth/me
// @desc    Obtener usuario actual
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    res.json({
      success: true,
      data: req.user.getPublicData()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener el usuario'
    });
  }
});

module.exports = router;

