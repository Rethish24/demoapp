const express = require('express');
const router = express.Router();
const Emergency = require('../models/Emergency');

// Acknowledge ambulance alert
router.post('/acknowledge', async (req, res) => {
  try {
    const { emergencyId, driverId } = req.body;

    const emergency = await Emergency.findById(emergencyId);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Find and update the notification
    const notification = emergency.notifiedDrivers.find(
      nd => nd.driver.toString() === driverId
    );

    if (notification) {
      notification.acknowledged = true;
    }

    await emergency.save();

    res.json({ message: 'Alert acknowledged' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to acknowledge alert' });
  }
});

// Get nearby emergencies
router.post('/nearby-emergencies', async (req, res) => {
  try {
    const { coordinates, radius = 1000 } = req.body;

    const emergencies = await Emergency.find({
      status: 'active',
      'startLocation': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates
          },
          $maxDistance: radius
        }
      }
    }).populate('ambulance', 'vehicleNumber');

    res.json({ emergencies });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch nearby emergencies' });
  }
});

// Update driver location
router.post('/update-location', async (req, res) => {
  try {
    const { driverId, coordinates } = req.body;

    // In production, store this in a cache (Redis) for real-time tracking
    // For now, we'll just acknowledge the update

    res.json({ message: 'Location updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update location' });
  }
});

module.exports = router;
