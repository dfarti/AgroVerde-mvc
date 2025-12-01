/**
 * RUTAS API: Carrito
 * Endpoints para gestión del carrito de compras
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const Carrito = require('../../models/Carrito');
const Producto = require('../../models/Producto');
const { auth, authorize } = require('../../middleware/auth');

const router = express.Router();

// @route   GET /api/cart
// @desc    Obtener carrito del usuario
// @access  Private (solo clientes)
router.get('/', auth, authorize('cliente'), async (req, res) => {
  try {
    let cart = await Carrito.findOne({ userId: req.userId });
    
    if (!cart) {
      // Crear carrito vacío si no existe
      cart = new Carrito({ userId: req.userId, items: [] });
      await cart.save();
    }

    const populatedCart = await cart.getPopulatedCart();

    res.json({
      success: true,
      message: 'Carrito obtenido exitosamente',
      data: populatedCart
    });
  } catch (error) {
    console.error('Error obteniendo carrito:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el carrito'
    });
  }
});

// @route   POST /api/cart/items
// @desc    Agregar producto al carrito
// @access  Private (solo clientes)
router.post('/items', auth, authorize('cliente'), [
  body('productId').notEmpty().withMessage('El ID del producto es obligatorio'),
  body('quantity').isInt({ min: 1 }).withMessage('La cantidad debe ser un número entero positivo')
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

    const { productId, quantity } = req.body;

    // Verificar que el producto existe y está disponible
    const product = await Producto.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    if (!product.isAvailable()) {
      return res.status(400).json({
        success: false,
        message: 'El producto no está disponible para compra'
      });
    }

    // Obtener o crear carrito
    let cart = await Carrito.findOne({ userId: req.userId });
    if (!cart) {
      cart = new Carrito({ userId: req.userId, items: [] });
    }

    // Verificar stock disponible
    const existingItem = cart.items.find(item => 
      item.product.toString() === productId
    );

    const currentQuantity = existingItem ? existingItem.quantity : 0;
    const newQuantity = currentQuantity + quantity;

    if (newQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `No hay suficiente stock. Disponible: ${product.stock}`
      });
    }

    // Agregar item
    await cart.addItem(productId, quantity);

    const populatedCart = await cart.getPopulatedCart();

    res.json({
      success: true,
      message: 'Producto agregado al carrito',
      data: populatedCart
    });
  } catch (error) {
    console.error('Error agregando al carrito:', error);
    res.status(500).json({
      success: false,
      message: 'Error al agregar el producto al carrito'
    });
  }
});

// @route   DELETE /api/cart/items/:productId
// @desc    Eliminar producto del carrito
// @access  Private (solo clientes)
router.delete('/items/:productId', auth, authorize('cliente'), async (req, res) => {
  try {
    const cart = await Carrito.findOne({ userId: req.userId });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Carrito no encontrado'
      });
    }

    await cart.removeItem(req.params.productId);

    const populatedCart = await cart.getPopulatedCart();

    res.json({
      success: true,
      message: 'Producto eliminado del carrito',
      data: populatedCart
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el producto del carrito'
    });
  }
});

// @route   PUT /api/cart/items/:productId
// @desc    Actualizar cantidad de producto en el carrito
// @access  Private (solo clientes)
router.put('/items/:productId', auth, authorize('cliente'), [
  body('quantity').isInt({ min: 1 }).withMessage('La cantidad debe ser un número entero positivo')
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

    const { quantity } = req.body;
    const cart = await Carrito.findOne({ userId: req.userId });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Carrito no encontrado'
      });
    }

    // Verificar stock
    const product = await Producto.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `No hay suficiente stock. Disponible: ${product.stock}`
      });
    }

    await cart.updateQuantity(req.params.productId, quantity);

    const populatedCart = await cart.getPopulatedCart();

    res.json({
      success: true,
      message: 'Cantidad actualizada',
      data: populatedCart
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Error al actualizar la cantidad'
    });
  }
});

// @route   DELETE /api/cart
// @desc    Limpiar carrito
// @access  Private (solo clientes)
router.delete('/', auth, authorize('cliente'), async (req, res) => {
  try {
    const cart = await Carrito.findOne({ userId: req.userId });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Carrito no encontrado'
      });
    }

    await cart.clear();

    res.json({
      success: true,
      message: 'Carrito limpiado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al limpiar el carrito'
    });
  }
});

module.exports = router;

