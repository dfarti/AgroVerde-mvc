/**
 * RUTAS API: Perfil
 * Endpoints para gestión del perfil de usuario
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const Usuario = require('../../models/Usuario');
const Pedido = require('../../models/Pedido');
const { auth } = require('../../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(auth);

// @route   GET /api/profile
// @desc    Obtener perfil del usuario actual
// @access  Private
router.get('/', async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Perfil obtenido exitosamente',
      data: req.user.getPublicData()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener el perfil'
    });
  }
});

// @route   PUT /api/profile
// @desc    Actualizar perfil del usuario
// @access  Private
router.put('/', [
  body('name').optional().trim().notEmpty().withMessage('El nombre no puede estar vacío'),
  body('email').optional().isEmail().withMessage('El correo electrónico no es válido'),
  body('phone').optional().trim().notEmpty().withMessage('El teléfono no puede estar vacío')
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

    const { name, email, phone, address } = req.body;

    // Verificar email único si se está cambiando
    if (email && email !== req.user.email) {
      const existingUser = await Usuario.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'El correo electrónico ya está en uso'
        });
      }
    }

    // Actualizar campos permitidos
    if (name) req.user.name = name;
    if (email) req.user.email = email;
    if (phone) req.user.phone = phone;
    if (address !== undefined) req.user.address = address;

    await req.user.save();

    res.json({
      success: true,
      message: 'Perfil actualizado exitosamente',
      data: req.user.getPublicData()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al actualizar el perfil'
    });
  }
});

// @route   PUT /api/profile/password
// @desc    Cambiar contraseña
// @access  Private
router.put('/password', [
  body('currentPassword').notEmpty().withMessage('La contraseña actual es obligatoria'),
  body('newPassword').isLength({ min: 6 }).withMessage('La nueva contraseña debe tener al menos 6 caracteres'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.newPassword) {
      throw new Error('Las contraseñas no coinciden');
    }
    return true;
  })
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

    const { currentPassword, newPassword } = req.body;

    // Obtener usuario con contraseña
    const user = await Usuario.findById(req.userId).select('+password');

    // Verificar contraseña actual
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña actual es incorrecta'
      });
    }

    // Actualizar contraseña
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Contraseña actualizada exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al cambiar la contraseña'
    });
  }
});

// @route   GET /api/profile/orders
// @desc    Obtener historial de pedidos del usuario
// @access  Private
router.get('/orders', async (req, res) => {
  try {
    const orders = await Pedido.find({ userId: req.userId })
      .populate('items.product')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: 'Historial de pedidos obtenido exitosamente',
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener el historial de pedidos'
    });
  }
});

// @route   GET /api/profile/statistics
// @desc    Obtener estadísticas del perfil
// @access  Private
router.get('/statistics', async (req, res) => {
  try {
    const stats = {
      totalOrders: 0,
      activeOrders: 0,
      completedOrders: 0,
      totalSpent: 0
    };

    // Si es cliente, obtener estadísticas de pedidos
    if (req.user.role === 'cliente') {
      const orders = await Pedido.find({ userId: req.userId });
      
      stats.totalOrders = orders.length;
      stats.activeOrders = orders.filter(o => 
        !['delivered', 'cancelled'].includes(o.status)
      ).length;
      stats.completedOrders = orders.filter(o => o.status === 'delivered').length;
      stats.totalSpent = orders
        .filter(o => o.status === 'delivered')
        .reduce((sum, o) => sum + o.total, 0);
    }

    res.json({
      success: true,
      message: 'Estadísticas obtenidas exitosamente',
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas'
    });
  }
});

module.exports = router;

