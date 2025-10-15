const express = require('express');
const router = express.Router();
const Emergency = require('../models/Emergency');
const User = require('../models/User');

// Record police action
router.post('/action', async (req, res) => {
  try {
    const { emergencyId, officerId, action, location } = req.body;

    const emergency = await Emergency.findById(emergencyId);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Add police action
    emergency.policeActions.push({
      officer: officerId,
      action,
      location: {
        type: 'Point',
        coordinates: location
      },
      timestamp: new Date()
    });

    // Add to assigned police if not already
    if (!emergency.assignedPolice.includes(officerId)) {
      emergency.assignedPolice.push(officerId);
    }

    // Add to timeline
    emergency.timeline.push({
      event: 'Police action',
      timestamp: new Date(),
      details: { action, officerId }
    });

    await emergency.save();

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.emit('police:action', {
        emergencyId,
        action,
        location,
        officerId
      });
    }

    res.json({ message: 'Police action recorded successfully' });
  } catch (error) {
    console.error('Police action error:', error);
    res.status(500).json({ error: 'Failed to record police action' });
  }
});

// Get emergencies for a police officer (in their jurisdiction)
router.get('/emergencies/:officerId', async (req, res) => {
  try {
    const officer = await User.findById(req.params.officerId);
    if (!officer) {
      return res.status(404).json({ error: 'Officer not found' });
    }

    // For now, return all active emergencies
    // In production, filter by jurisdiction
    const emergencies = await Emergency.find({ status: 'active' })
      .populate('ambulance')
      .populate('operator', 'name phone')
      .sort('-startTime');

    res.json({ emergencies });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch emergencies' });
  }
});

// Acknowledge emergency alert
router.post('/acknowledge', async (req, res) => {
  try {
    const { emergencyId, officerId } = req.body;

    const emergency = await Emergency.findById(emergencyId);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    if (!emergency.assignedPolice.includes(officerId)) {
      emergency.assignedPolice.push(officerId);
    }

    emergency.timeline.push({
      event: 'Police acknowledged',
      timestamp: new Date(),
      details: { officerId }
    });

    await emergency.save();

    res.json({ message: 'Emergency acknowledged' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to acknowledge emergency' });
  }
});

module.exports = router;
