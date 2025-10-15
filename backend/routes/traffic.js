const express = require('express');
const router = express.Router();
const TrafficLight = require('../models/TrafficLight');
const { controlTrafficLight } = require('../utils/trafficControl');

// Register traffic light
router.post('/register', async (req, res) => {
  try {
    const { intersectionId, name, location, controllerType, apiEndpoint, apiKey } = req.body;

    const trafficLight = new TrafficLight({
      intersectionId,
      name,
      location: {
        type: 'Point',
        coordinates: location
      },
      controllerType,
      apiEndpoint,
      apiKey,
      isControllable: controllerType === 'smart' || controllerType === 'hybrid'
    });

    await trafficLight.save();

    res.status(201).json({
      message: 'Traffic light registered successfully',
      trafficLight
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to register traffic light', message: error.message });
  }
});

// Get all traffic lights
router.get('/', async (req, res) => {
  try {
    const trafficLights = await TrafficLight.find();
    res.json({ trafficLights });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch traffic lights' });
  }
});

// Control traffic light
router.post('/control', async (req, res) => {
  try {
    const { intersectionId, emergencyId, newState, duration } = req.body;

    const result = await controlTrafficLight(intersectionId, emergencyId, newState, duration);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to control traffic light', message: error.message });
  }
});

// Get nearby traffic lights
router.post('/nearby', async (req, res) => {
  try {
    const { coordinates, radius = 1000 } = req.body;

    const trafficLights = await TrafficLight.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates
          },
          $maxDistance: radius
        }
      }
    });

    res.json({ trafficLights });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch nearby traffic lights' });
  }
});

module.exports = router;
