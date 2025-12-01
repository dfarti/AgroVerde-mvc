/**
 * RUTAS API: Pedidos
 * Endpoints para gestión de pedidos
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const Pedido = require('../../models/Pedido');
const Producto = require('../../models/Producto');
const Carrito = require('../../models/Carrito');
const { auth, authorize } = require('../../middleware/auth');

const router = express.Router();

// @route   GET /api/orders
// @desc    Obtener todos los pedidos
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const filter = {};
    
    // Filtrar según rol
    if (req.user.role === 'cliente') {
      filter.userId = req.userId;
    } else if (req.user.role === 'vendedor') {
      // Vendedores ven pedidos que contienen sus productos
      const myProducts = await Producto.find({ sellerId: req.userId }).select('_id');
      filter['items.product'] = { $in: myProducts.map(p => p._id) };
    }
    // Administradores ven todos los pedidos (sin filtro)

    const orders = await Pedido.find(filter)
      .populate('userId', 'name email')
      .populate('items.product')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: 'Pedidos obtenidos exitosamente',
      data: orders
    });
  } catch (error) {
    console.error('Error obteniendo pedidos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los pedidos'
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Obtener pedido por ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Pedido.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('items.product');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado'
      });
    }

    // Verificar permisos
    if (req.user.role === 'cliente' && order.userId._id.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para ver este pedido'
      });
    }

    res.json({
      success: true,
      message: 'Pedido obtenido exitosamente',
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener el pedido'
    });
  }
});

// @route   POST /api/orders
// @desc    Crear pedido desde carrito
// @access  Private (solo clientes)
router.post('/', auth, authorize('cliente'), [
  body('paymentMethod').isIn(['credit-card', 'debit-card', 'cash-on-delivery', 'bank-transfer']).withMessage('Método de pago inválido'),
  body('shippingAddress').trim().notEmpty().withMessage('La dirección de envío es obligatoria')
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

    const { paymentMethod, shippingAddress } = req.body;

    // Obtener carrito
    let cart = await Carrito.findOne({ userId: req.userId }).populate('items.product');
    
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'El carrito está vacío'
      });
    }

    // Validar stock y preparar items
    const items = [];
    for (const cartItem of cart.items) {
      const product = cartItem.product;
      
      if (!product || !product.isAvailable()) {
        return res.status(400).json({
          success: false,
          message: `El producto "${product?.name || 'desconocido'}" no está disponible`
        });
      }

      if (cartItem.quantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Stock insuficiente para "${product.name}". Disponible: ${product.stock}`
        });
      }

      items.push({
        product: product._id,
        quantity: cartItem.quantity,
        price: product.price
      });
    }

    // Calcular total
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Crear pedido
    const pedido = new Pedido({
      userId: req.userId,
      items,
      total,
      paymentMethod,
      shippingAddress,
      status: 'pending'
    });

    await pedido.save();

    // Actualizar stock de productos
    for (const item of items) {
      await Producto.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      });
    }

    // Limpiar carrito
    await cart.clear();

    await pedido.populate('userId', 'name email');
    await pedido.populate('items.product');

    res.status(201).json({
      success: true,
      message: 'Compra registrada exitosamente',
      data: pedido
    });
  } catch (error) {
    console.error('Error creando pedido:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear el pedido',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Cambiar estado del pedido
// @access  Private (administradores y vendedores)
router.put('/:id/status', auth, authorize('administrador', 'vendedor'), [
  body('status').isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled']).withMessage('Estado inválido')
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

    const order = await Pedido.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado'
      });
    }

    const { status } = req.body;

    // Cambiar estado
    await order.changeStatus(status, req.userId, req.user.role);

    await order.populate('userId', 'name email');
    await order.populate('items.product');

    res.json({
      success: true,
      message: `Estado del pedido cambiado a ${status}`,
      data: order
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Error al cambiar el estado del pedido'
    });
  }
});

// @route   POST /api/orders/:id/cancel
// @desc    Cancelar pedido
// @access  Private
router.post('/:id/cancel', auth, [
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const order = await Pedido.findById(req.params.id).populate('items.product');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado'
      });
    }

    // Verificar permisos
    if (req.user.role === 'cliente' && order.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para cancelar este pedido'
      });
    }

    if (!order.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'Este pedido no puede ser cancelado en su estado actual'
      });
    }

    const { reason } = req.body;

    // Cambiar estado a cancelado
    await order.changeStatus('cancelled', req.userId, req.user.role);
    
    if (reason) {
      order.cancellationReason = reason;
      await order.save();
    }

    // Restaurar stock si estaba en proceso
    if (['processing', 'shipped'].includes(order.status)) {
      for (const item of order.items) {
        await Producto.findByIdAndUpdate(item.product._id, {
          $inc: { stock: item.quantity }
        });
      }
    }

    await order.populate('userId', 'name email');

    res.json({
      success: true,
      message: 'Pedido cancelado exitosamente',
      data: order
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Error al cancelar el pedido'
    });
  }
});

module.exports = router;

