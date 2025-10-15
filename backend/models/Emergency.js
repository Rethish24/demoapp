const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  ambulance: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ambulance',
    required: true
  },
  operator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    },
    address: String
  },
  destination: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    },
    address: String,
    facilityName: String
  },
  currentRoute: {
    polyline: String,
    distance: Number,
    estimatedDuration: Number,
    trafficCondition: String
  },
  priority: {
    type: String,
    enum: ['critical', 'high', 'medium', 'low'],
    default: 'high'
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  },
  patientInfo: {
    age: Number,
    gender: String,
    condition: String,
    vitals: {
      heartRate: Number,
      bloodPressure: String,
      temperature: Number
    }
  },
  // Police coordination
  assignedPolice: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  policeActions: [{
    officer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    action: String,
    location: {
      type: {
        type: String,
        enum: ['Point']
      },
      coordinates: [Number]
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  // Traffic control
  trafficLightsControlled: [{
    intersectionId: String,
    status: String,
    controlledAt: Date
  }],
  // Notifications sent
  notifiedDrivers: [{
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    distance: Number,
    notifiedAt: Date,
    acknowledged: Boolean
  }],
  // Timeline
  timeline: [{
    event: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    details: mongoose.Schema.Types.Mixed
  }],
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  responseTime: Number, // in seconds
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create geospatial indexes
emergencySchema.index({ 'startLocation': '2dsphere' });
emergencySchema.index({ 'destination': '2dsphere' });
emergencySchema.index({ status: 1, startTime: -1 });

module.exports = mongoose.model('Emergency', emergencySchema);
