/**
 * RUTAS API: Usuarios
 * Endpoints para gestión de usuarios (solo administradores)
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const Usuario = require('../../models/Usuario');
const { auth, authorize } = require('../../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación y rol de administrador
router.use(auth);
router.use(authorize('administrador'));

// @route   GET /api/users
// @desc    Obtener todos los usuarios
// @access  Private (solo administradores)
router.get('/', async (req, res) => {
  try {
    const users = await Usuario.find().select('-password').sort({ createdAt: -1 });

    res.json({
      success: true,
      message: 'Usuarios obtenidos exitosamente',
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener los usuarios'
    });
  }
});

// @route   GET /api/users/:id
// @desc    Obtener usuario por ID
// @access  Private (solo administradores)
router.get('/:id', async (req, res) => {
  try {
    const user = await Usuario.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Usuario obtenido exitosamente',
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener el usuario'
    });
  }
});

// @route   PUT /api/users/:id
// @desc    Actualizar usuario
// @access  Private (solo administradores)
router.put('/:id', [
  body('email').optional().isEmail().withMessage('El correo electrónico no es válido'),
  body('name').optional().trim().notEmpty().withMessage('El nombre no puede estar vacío')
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

    const user = await Usuario.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // No permitir auto-eliminación
    if (user._id.toString() === req.userId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'No puedes modificar tu propia cuenta desde aquí'
      });
    }

    // Verificar email único si se está cambiando
    if (req.body.email && req.body.email !== user.email) {
      const existingUser = await Usuario.findOne({ email: req.body.email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'El correo electrónico ya está en uso'
        });
      }
    }

    // No permitir cambiar ciertos campos
    delete req.body.password;
    delete req.body.role;
    delete req.body.uniqueId;

    Object.assign(user, req.body);
    await user.save();

    res.json({
      success: true,
      message: 'Usuario actualizado exitosamente',
      data: user.getPublicData()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al actualizar el usuario'
    });
  }
});

// @route   DELETE /api/users/:id
// @desc    Eliminar usuario (soft delete)
// @access  Private (solo administradores)
router.delete('/:id', async (req, res) => {
  try {
    const user = await Usuario.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // No permitir auto-eliminación
    if (user._id.toString() === req.userId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'No puedes eliminar tu propia cuenta'
      });
    }

    user.active = false;
    await user.save();

    res.json({
      success: true,
      message: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el usuario'
    });
  }
});

// @route   GET /api/users/role/:role
// @desc    Obtener usuarios por rol
// @access  Private (solo administradores)
router.get('/role/:role', async (req, res) => {
  try {
    const { role } = req.params;
    
    if (!['administrador', 'vendedor', 'cliente'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Rol inválido'
      });
    }

    const users = await Usuario.find({ role }).select('-password').sort({ createdAt: -1 });

    res.json({
      success: true,
      message: 'Usuarios obtenidos exitosamente',
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuarios por rol'
    });
  }
});

module.exports = router;

