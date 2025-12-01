/**
 * MODELO: Producto
 * Esquema de Mongoose para productos en MongoDB
 */

const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre del producto es obligatorio'],
    trim: true,
    maxlength: [200, 'El nombre no puede exceder 200 caracteres']
  },
  description: {
    type: String,
    required: [true, 'La descripción es obligatoria'],
    trim: true,
    maxlength: [2000, 'La descripción no puede exceder 2000 caracteres']
  },
  price: {
    type: Number,
    required: [true, 'El precio es obligatorio'],
    min: [0, 'El precio no puede ser negativo']
  },
  stock: {
    type: Number,
    required: [true, 'El stock es obligatorio'],
    min: [0, 'El stock no puede ser negativo'],
    default: 0
  },
  category: {
    type: String,
    required: [true, 'La categoría es obligatoria'],
    trim: true,
    enum: ['Frutas', 'Verduras', 'Granos', 'Hierbas', 'Otros']
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El vendedor es obligatorio']
  },
  image: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices
productoSchema.index({ sellerId: 1 });
productoSchema.index({ category: 1 });
productoSchema.index({ status: 1 });
productoSchema.index({ active: 1 });
productoSchema.index({ name: 'text', description: 'text' }); // Búsqueda de texto

// Métodos del modelo
productoSchema.methods.isAvailable = function() {
  return this.active && this.status === 'approved' && this.stock > 0;
};

productoSchema.methods.hasStock = function(quantity) {
  return this.stock >= quantity;
};

productoSchema.methods.reduceStock = function(quantity) {
  if (this.stock < quantity) {
    throw new Error('Stock insuficiente');
  }
  this.stock -= quantity;
  return this.save();
};

productoSchema.methods.increaseStock = function(quantity) {
  this.stock += quantity;
  return this.save();
};

productoSchema.methods.approve = function() {
  if (this.status !== 'pending') {
    throw new Error('Solo se pueden aprobar productos pendientes');
  }
  this.status = 'approved';
  return this.save();
};

productoSchema.methods.reject = function() {
  if (this.status !== 'pending') {
    throw new Error('Solo se pueden rechazar productos pendientes');
  }
  this.status = 'rejected';
  return this.save();
};

const Producto = mongoose.model('Producto', productoSchema);

module.exports = Producto;

