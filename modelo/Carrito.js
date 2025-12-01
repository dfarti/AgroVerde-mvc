/**
 * MODELO: Carrito
 * Esquema de Mongoose para carritos en MongoDB
 */

const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Producto',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  }
}, { _id: false });

const carritoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true,
    unique: true // Un carrito por usuario
  },
  items: {
    type: [cartItemSchema],
    default: []
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índice
carritoSchema.index({ userId: 1 });

// Métodos del modelo
carritoSchema.methods.addItem = async function(productId, quantity) {
  const existingItem = this.items.find(item => 
    item.product.toString() === productId.toString()
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.items.push({ product: productId, quantity });
  }

  return this.save();
};

carritoSchema.methods.removeItem = function(productId) {
  this.items = this.items.filter(item => 
    item.product.toString() !== productId.toString()
  );
  return this.save();
};

carritoSchema.methods.updateQuantity = function(productId, quantity) {
  const item = this.items.find(item => 
    item.product.toString() === productId.toString()
  );

  if (!item) {
    throw new Error('El producto no está en el carrito');
  }

  if (quantity <= 0) {
    return this.removeItem(productId);
  }

  item.quantity = quantity;
  return this.save();
};

carritoSchema.methods.clear = function() {
  this.items = [];
  return this.save();
};

carritoSchema.methods.isEmpty = function() {
  return this.items.length === 0;
};

carritoSchema.methods.getItemCount = function() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
};

// Método para poblar productos y calcular totales
carritoSchema.methods.getPopulatedCart = async function() {
  await this.populate('items.product');
  
  const subtotal = this.items.reduce((sum, item) => {
    if (item.product && item.product.price) {
      return sum + (item.product.price * item.quantity);
    }
    return sum;
  }, 0);

  const shipping = subtotal > 100000 ? 0 : 10000; // Envío gratis sobre $100,000
  const total = subtotal + shipping;

  return {
    items: this.items,
    subtotal,
    shipping,
    total,
    itemCount: this.getItemCount(),
    isEmpty: this.isEmpty()
  };
};

const Carrito = mongoose.model('Carrito', carritoSchema);

module.exports = Carrito;

