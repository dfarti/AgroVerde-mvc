/**
 * RUTAS API: Productos
 * Endpoints para CRUD de productos
 */

const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Producto = require('../../models/Producto');
const { auth, authorize } = require('../../middleware/auth');

const router = express.Router();

// @route   GET /api/products
// @desc    Obtener todos los productos (con filtros)
// @access  Public (pero filtra según rol)
router.get('/', async (req, res) => {
  try {
    const { status, category, sellerId, search, active } = req.query;
    
    // Construir filtro
    const filter = {};
    
    // Si no es admin, solo mostrar productos aprobados
    if (!req.user || req.user.role !== 'administrador') {
      filter.status = 'approved';
      filter.active = true;
    } else {
      if (status) filter.status = status;
      if (active !== undefined) filter.active = active === 'true';
    }
    
    if (category) filter.category = category;
    if (sellerId) filter.sellerId = sellerId;
    
    // Búsqueda de texto
    let query = Producto.find(filter).populate('sellerId', 'name email');
    
    if (search) {
      query = query.find({ $text: { $search: search } });
    }
    
    const products = await query.sort({ createdAt: -1 });
    
    res.json({
      success: true,
      message: 'Productos obtenidos exitosamente',
      data: products
    });
  } catch (error) {
    console.error('Error obteniendo productos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los productos'
    });
  }
});

// @route   GET /api/products/:id
// @desc    Obtener producto por ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Producto.findById(req.params.id)
      .populate('sellerId', 'name email');
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    // Verificar permisos
    if (product.status !== 'approved' && 
        (!req.user || (req.user.role !== 'administrador' && req.user._id.toString() !== product.sellerId._id.toString()))) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para ver este producto'
      });
    }

    res.json({
      success: true,
      message: 'Producto obtenido exitosamente',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener el producto'
    });
  }
});

// @route   POST /api/products
// @desc    Crear nuevo producto
// @access  Private (vendedores y administradores)
router.post('/', auth, authorize('vendedor', 'administrador'), [
  body('name').trim().notEmpty().withMessage('El nombre es obligatorio'),
  body('description').trim().notEmpty().withMessage('La descripción es obligatoria'),
  body('price').isFloat({ min: 0 }).withMessage('El precio debe ser un número positivo'),
  body('stock').isInt({ min: 0 }).withMessage('El stock debe ser un número entero positivo'),
  body('category').isIn(['Frutas', 'Verduras', 'Granos', 'Hierbas', 'Otros']).withMessage('Categoría inválida')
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

    const { name, description, price, stock, category, image } = req.body;

    const producto = new Producto({
      name,
      description,
      price,
      stock,
      category,
      image: image || '',
      sellerId: req.userId,
      status: 'pending'
    });

    await producto.save();
    await producto.populate('sellerId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente. Pendiente de aprobación.',
      data: producto
    });
  } catch (error) {
    console.error('Error creando producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear el producto'
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Actualizar producto
// @access  Private (vendedor dueño o administrador)
router.put('/:id', auth, async (req, res) => {
  try {
    const product = await Producto.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    // Verificar permisos
    if (req.user.role !== 'administrador' && 
        product.sellerId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para actualizar este producto'
      });
    }

    // Si un vendedor actualiza, vuelve a estado pendiente
    if (req.user.role === 'vendedor') {
      req.body.status = 'pending';
    }

    Object.assign(product, req.body);
    await product.save();
    await product.populate('sellerId', 'name email');

    res.json({
      success: true,
      message: 'Producto actualizado exitosamente',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al actualizar el producto'
    });
  }
});

// @route   POST /api/products/:id/approve
// @desc    Aprobar producto
// @access  Private (solo administradores)
router.post('/:id/approve', auth, authorize('administrador'), async (req, res) => {
  try {
    const product = await Producto.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    await product.approve();
    await product.populate('sellerId', 'name email');

    res.json({
      success: true,
      message: 'Producto aprobado exitosamente',
      data: product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Error al aprobar el producto'
    });
  }
});

// @route   POST /api/products/:id/reject
// @desc    Rechazar producto
// @access  Private (solo administradores)
router.post('/:id/reject', auth, authorize('administrador'), async (req, res) => {
  try {
    const product = await Producto.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    await product.reject();
    await product.populate('sellerId', 'name email');

    res.json({
      success: true,
      message: 'Producto rechazado',
      data: product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Error al rechazar el producto'
    });
  }
});

// @route   DELETE /api/products/:id
// @desc    Eliminar producto (soft delete)
// @access  Private (vendedor dueño o administrador)
router.delete('/:id', auth, async (req, res) => {
  try {
    const product = await Producto.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    // Verificar permisos
    if (req.user.role !== 'administrador' && 
        product.sellerId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para eliminar este producto'
      });
    }

    product.active = false;
    await product.save();

    res.json({
      success: true,
      message: 'Producto eliminado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el producto'
    });
  }
});

module.exports = router;

