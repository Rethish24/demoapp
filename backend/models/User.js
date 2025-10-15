const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['ambulance_operator', 'police_officer', 'public_driver', 'admin'],
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // For Ambulance Operators
  ambulanceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ambulance'
  },
  // For Police Officers
  badgeNumber: {
    type: String,
    sparse: true
  },
  jurisdiction: {
    type: String
  },
  // For Public Drivers
  vehicleInfo: {
    make: String,
    model: String,
    year: Number,
    licensePlate: String
  },
  // Verification
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  // Push Notification Tokens
  fcmToken: String,
  apnsToken: String,
  // Biometric Data (hashed)
  biometricHash: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
