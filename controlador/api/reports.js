/**
 * RUTAS API: Reportes
 * Endpoints para reportes y estadísticas (solo administradores)
 */

const express = require('express');
const Usuario = require('../../models/Usuario');
const Producto = require('../../models/Producto');
const Pedido = require('../../models/Pedido');
const { auth, authorize } = require('../../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación y rol de administrador
router.use(auth);
router.use(authorize('administrador'));

// @route   GET /api/reports/general
// @desc    Obtener reportes generales del sistema
// @access  Private (solo administradores)
router.get('/general', async (req, res) => {
  try {
    // Estadísticas de usuarios
    const users = await Usuario.find();
    const userStats = {
      total: users.length,
      administradores: users.filter(u => u.role === 'administrador').length,
      vendedores: users.filter(u => u.role === 'vendedor').length,
      clientes: users.filter(u => u.role === 'cliente').length,
      activos: users.filter(u => u.active !== false).length,
      inactivos: users.filter(u => u.active === false).length
    };

    // Estadísticas de productos
    const products = await Producto.find();
    const productStats = {
      total: products.length,
      approved: products.filter(p => p.status === 'approved').length,
      pending: products.filter(p => p.status === 'pending').length,
      rejected: products.filter(p => p.status === 'rejected').length,
      active: products.filter(p => p.active !== false).length
    };

    // Estadísticas de pedidos
    const orders = await Pedido.find();
    const orderStats = {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      processing: orders.filter(o => o.status === 'processing').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
      totalRevenue: orders
        .filter(o => o.status === 'delivered')
        .reduce((sum, o) => sum + o.total, 0)
    };

    // Ingresos mensuales
    const now = new Date();
    const monthlyRevenue = orders
      .filter(o => {
        const orderDate = new Date(o.createdAt);
        return orderDate.getMonth() === now.getMonth() &&
               orderDate.getFullYear() === now.getFullYear() &&
               o.status === 'delivered';
      })
      .reduce((sum, o) => sum + o.total, 0);

    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
    const lastMonthRevenue = orders
      .filter(o => {
        const orderDate = new Date(o.createdAt);
        return orderDate.getMonth() === lastMonth.getMonth() &&
               orderDate.getFullYear() === lastMonth.getFullYear() &&
               o.status === 'delivered';
      })
      .reduce((sum, o) => sum + o.total, 0);

    const revenueGrowth = lastMonthRevenue > 0
      ? ((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1)
      : 0;

    const reports = {
      users: userStats,
      products: productStats,
      orders: orderStats,
      revenue: {
        currentMonth: monthlyRevenue,
        lastMonth: lastMonthRevenue,
        growth: parseFloat(revenueGrowth)
      }
    };

    res.json({
      success: true,
      message: 'Reportes obtenidos exitosamente',
      data: reports
    });
  } catch (error) {
    console.error('Error obteniendo reportes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los reportes'
    });
  }
});

// @route   GET /api/reports/seller/:sellerId
// @desc    Obtener reportes de un vendedor específico
// @access  Private (solo administradores)
router.get('/seller/:sellerId', async (req, res) => {
  try {
    const { sellerId } = req.params;

    // Obtener pedidos del vendedor
    const products = await Producto.find({ sellerId });
    const productIds = products.map(p => p._id);
    
    const orders = await Pedido.find({
      'items.product': { $in: productIds }
    });

    const stats = {
      totalOrders: orders.length,
      totalRevenue: orders
        .filter(o => o.status === 'delivered')
        .reduce((sum, o) => sum + o.total, 0),
      pendingOrders: orders.filter(o => o.status === 'pending').length,
      processingOrders: orders.filter(o => o.status === 'processing').length,
      shippedOrders: orders.filter(o => o.status === 'shipped').length,
      deliveredOrders: orders.filter(o => o.status === 'delivered').length,
      totalProducts: products.length,
      approvedProducts: products.filter(p => p.status === 'approved').length
    };

    res.json({
      success: true,
      message: 'Reportes del vendedor obtenidos exitosamente',
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener reportes del vendedor'
    });
  }
});

// @route   GET /api/reports/products-by-category
// @desc    Obtener reportes de productos por categoría
// @access  Private (solo administradores)
router.get('/products-by-category', async (req, res) => {
  try {
    const products = await Producto.find({ active: true });
    
    const byCategory = {};
    products.forEach(product => {
      const category = product.category || 'Sin categoría';
      if (!byCategory[category]) {
        byCategory[category] = {
          category: category,
          total: 0,
          approved: 0,
          pending: 0,
          totalStock: 0
        };
      }
      byCategory[category].total++;
      if (product.status === 'approved') byCategory[category].approved++;
      if (product.status === 'pending') byCategory[category].pending++;
      byCategory[category].totalStock += product.stock || 0;
    });

    const data = Object.values(byCategory);

    res.json({
      success: true,
      message: 'Reportes por categoría obtenidos exitosamente',
      data: data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener reportes por categoría'
    });
  }
});

module.exports = router;

