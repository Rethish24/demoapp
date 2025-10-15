const mongoose = require('mongoose');

const trafficLightSchema = new mongoose.Schema({
  intersectionId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  address: String,
  controllerType: {
    type: String,
    enum: ['smart', 'manual', 'hybrid'],
    default: 'manual'
  },
  apiEndpoint: String,
  apiKey: String,
  currentState: {
    type: String,
    enum: ['red', 'yellow', 'green', 'emergency_override'],
    default: 'red'
  },
  normalCycleTime: {
    type: Number,
    default: 90 // seconds
  },
  isControllable: {
    type: Boolean,
    default: false
  },
  lastControlled: Date,
  controlHistory: [{
    emergency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Emergency'
    },
    previousState: String,
    newState: String,
    controlledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    duration: Number
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

trafficLightSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('TrafficLight', trafficLightSchema);
