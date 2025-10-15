const express = require('express');
const router = express.Router();
const Ambulance = require('../models/Ambulance');
const User = require('../models/User');

// Register new ambulance
router.post('/register', async (req, res) => {
  try {
    const { vehicleNumber, rfidTag, operatorId, organization, equipment } = req.body;

    // Check if ambulance already exists
    const existing = await Ambulance.findOne({ vehicleNumber });
    if (existing) {
      return res.status(400).json({ error: 'Ambulance already registered' });
    }

    const ambulance = new Ambulance({
      vehicleNumber,
      rfidTag,
      operator: operatorId,
      organization,
      equipment
    });

    await ambulance.save();

    // Update user's ambulance reference
    if (operatorId) {
      await User.findByIdAndUpdate(operatorId, { ambulanceId: ambulance._id });
    }

    res.status(201).json({
      message: 'Ambulance registered successfully',
      ambulance
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to register ambulance', message: error.message });
  }
});

// Get all ambulances
router.get('/', async (req, res) => {
  try {
    const { status, organization } = req.query;
    const query = {};

    if (status) query.status = status;
    if (organization) query.organization = organization;

    const ambulances = await Ambulance.find(query)
      .populate('operator', 'name phone email');

    res.json({ ambulances });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch ambulances' });
  }
});

// Get ambulance by ID
router.get('/:id', async (req, res) => {
  try {
    const ambulance = await Ambulance.findById(req.params.id)
      .populate('operator', 'name phone email');

    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    res.json({ ambulance });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch ambulance' });
  }
});

// Update ambulance status
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    const ambulance = await Ambulance.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true }
    );

    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    res.json({ message: 'Status updated successfully', ambulance });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Get nearby ambulances
router.post('/nearby', async (req, res) => {
  try {
    const { coordinates, radius = 5000 } = req.body;

    const ambulances = await Ambulance.find({
      currentLocation: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates
          },
          $maxDistance: radius
        }
      },
      status: 'available'
    }).populate('operator', 'name phone');

    res.json({ ambulances });
  } catch (error) {
    res.status(500).json({ error: 'Failed to find nearby ambulances' });
  }
});

module.exports = router;
