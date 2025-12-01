/**
 * MODELO: Usuario
 * Esquema de Mongoose para usuarios en MongoDB
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const usuarioSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true,
    maxlength: [100, 'El nombre no puede exceder 100 caracteres']
  },
  email: {
    type: String,
    required: [true, 'El correo electrónico es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'El formato del correo electrónico no es válido']
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
    select: false // No incluir en consultas por defecto
  },
  phone: {
    type: String,
    required: [true, 'El teléfono es obligatorio'],
    trim: true,
    match: [/^[0-9+\-\s()]+$/, 'El formato del teléfono no es válido']
  },
  address: {
    type: String,
    trim: true,
    default: ''
  },
  role: {
    type: String,
    enum: ['administrador', 'vendedor', 'cliente'],
    required: [true, 'El rol es obligatorio'],
    default: 'cliente'
  },
  uniqueId: {
    type: String,
    trim: true,
    sparse: true, // Permite múltiples null pero valores únicos
    validate: {
      validator: function(v) {
        if (!v) return true; // Opcional
        if (this.role === 'administrador') {
          return /^ADM-\d{3}$/.test(v);
        }
        if (this.role === 'vendedor') {
          return /^VEN-\d{3}$/.test(v);
        }
        return true;
      },
      message: 'El formato del ID único no es válido'
    }
  },
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true, // Crea createdAt y updatedAt automáticamente
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para mejorar búsquedas
usuarioSchema.index({ email: 1 });
usuarioSchema.index({ uniqueId: 1 });
usuarioSchema.index({ role: 1 });

// Hash de contraseña antes de guardar
usuarioSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Método para comparar contraseñas
usuarioSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Método para obtener datos públicos (sin contraseña)
usuarioSchema.methods.getPublicData = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

// Método estático para buscar por credenciales
usuarioSchema.statics.findByCredentials = async function(email, password, uniqueId = null) {
  const user = await this.findOne({ email }).select('+password');
  
  if (!user) {
    throw new Error('Usuario no encontrado');
  }
  
  // Verificar ID único si es necesario
  if (email.toLowerCase().endsWith('@agroverde.com')) {
    if (!uniqueId || user.uniqueId !== uniqueId) {
      throw new Error('ID único incorrecto');
    }
  }
  
  // Verificar contraseña
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new Error('Contraseña incorrecta');
  }
  
  return user;
};

const Usuario = mongoose.model('Usuario', usuarioSchema);

module.exports = Usuario;

