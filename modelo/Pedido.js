/**
 * MODELO: Pedido
 * Esquema de Mongoose para pedidos en MongoDB
 */

const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Producto',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });

const pedidoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El usuario es obligatorio']
  },
  items: {
    type: [itemSchema],
    required: [true, 'El pedido debe tener al menos un item'],
    validate: {
      validator: function(items) {
        return items && items.length > 0;
      },
      message: 'El pedido debe tener al menos un item'
    }
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    required: [true, 'El método de pago es obligatorio'],
    enum: ['credit-card', 'debit-card', 'cash-on-delivery', 'bank-transfer']
  },
  shippingAddress: {
    type: String,
    required: [true, 'La dirección de envío es obligatoria'],
    trim: true
  },
  deliveredAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },
  cancellationReason: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices
pedidoSchema.index({ userId: 1 });
pedidoSchema.index({ status: 1 });
pedidoSchema.index({ createdAt: -1 });

// Virtual para calcular total (si no está guardado)
pedidoSchema.virtual('calculatedTotal').get(function() {
  return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
});

// Métodos del modelo
pedidoSchema.methods.updateTotal = function() {
  this.total = this.calculatedTotal;
  return this;
};

pedidoSchema.methods.canBeCancelled = function() {
  return ['pending', 'processing'].includes(this.status);
};

pedidoSchema.methods.changeStatus = function(newStatus, userId, userRole) {
  const validTransitions = {
    'pending': ['processing', 'cancelled'],
    'processing': ['shipped', 'cancelled'],
    'shipped': ['delivered', 'cancelled'],
    'delivered': [],
    'cancelled': []
  };

  if (!validTransitions[this.status] || !validTransitions[this.status].includes(newStatus)) {
    throw new Error(`No se puede cambiar de ${this.status} a ${newStatus}`);
  }

  this.status = newStatus;
  
  if (newStatus === 'delivered') {
    this.deliveredAt = new Date();
  } else if (newStatus === 'cancelled') {
    this.cancelledAt = new Date();
  }

  return this.save();
};

const Pedido = mongoose.model('Pedido', pedidoSchema);

module.exports = Pedido;

