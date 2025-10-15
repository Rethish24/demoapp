const express = require('express');
const router = express.Router();
const Emergency = require('../models/Emergency');
const Ambulance = require('../models/Ambulance');
const { calculateRoute, findNearbyPolice, findNearbyDrivers } = require('../utils/geoUtils');
const { sendPushNotification } = require('../utils/notifications');
const { controlTrafficLights } = require('../utils/trafficControl');

// Create new emergency request
router.post('/create', async (req, res) => {
  try {
    const { 
      ambulanceId, 
      operatorId, 
      startLocation, 
      destination, 
      priority,
      patientInfo 
    } = req.body;

    // Validate ambulance
    const ambulance = await Ambulance.findById(ambulanceId);
    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    // Create emergency
    const emergency = new Emergency({
      ambulance: ambulanceId,
      operator: operatorId,
      startLocation: {
        type: 'Point',
        coordinates: startLocation.coordinates,
        address: startLocation.address
      },
      destination: {
        type: 'Point',
        coordinates: destination.coordinates,
        address: destination.address,
        facilityName: destination.facilityName
      },
      priority,
      patientInfo,
      status: 'active',
      timeline: [{
        event: 'Emergency request created',
        timestamp: new Date()
      }]
    });

    await emergency.save();

    // Update ambulance status
    ambulance.status = 'on_route';
    ambulance.currentLocation = {
      type: 'Point',
      coordinates: startLocation.coordinates
    };
    await ambulance.save();

    // Calculate optimal route
    const route = await calculateRoute(
      startLocation.coordinates,
      destination.coordinates
    );
    
    emergency.currentRoute = route;
    await emergency.save();

    // Find and notify nearby police
    const nearbyPolice = await findNearbyPolice(
      startLocation.coordinates,
      5000 // 5km radius
    );

    // Send notifications to police
    for (const officer of nearbyPolice) {
      await sendPushNotification(officer.fcmToken, {
        title: 'Emergency Alert',
        body: `Ambulance ${ambulance.vehicleNumber} requires assistance`,
        data: {
          emergencyId: emergency._id.toString(),
          priority,
          type: 'emergency_alert'
        }
      });
    }

    // Find and notify nearby drivers
    const nearbyDrivers = await findNearbyDrivers(
      startLocation.coordinates,
      500 // 500m radius
    );

    for (const driver of nearbyDrivers) {
      await sendPushNotification(driver.fcmToken, {
        title: 'Ambulance Alert',
        body: 'Ambulance approaching. Please clear the way.',
        data: {
          emergencyId: emergency._id.toString(),
          type: 'ambulance_approaching'
        }
      });
      
      emergency.notifiedDrivers.push({
        driver: driver._id,
        distance: driver.distance,
        notifiedAt: new Date(),
        acknowledged: false
      });
    }

    await emergency.save();

    // Control traffic lights along the route
    await controlTrafficLights(emergency._id, route);

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    if (io) {
      io.emit('emergency:created', {
        emergencyId: emergency._id,
        ambulanceId: ambulance._id,
        location: startLocation.coordinates,
        destination: destination.coordinates
      });
    }

    res.status(201).json({
      message: 'Emergency request created successfully',
      emergency: {
        id: emergency._id,
        route,
        estimatedDuration: route.estimatedDuration,
        notifiedPolice: nearbyPolice.length,
        notifiedDrivers: nearbyDrivers.length
      }
    });
  } catch (error) {
    console.error('Emergency creation error:', error);
    res.status(500).json({ error: 'Failed to create emergency request', message: error.message });
  }
});

// Update ambulance location
router.post('/update-location', async (req, res) => {
  try {
    const { emergencyId, location, speed, heading } = req.body;

    const emergency = await Emergency.findById(emergencyId);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Update ambulance location
    const ambulance = await Ambulance.findById(emergency.ambulance);
    ambulance.currentLocation = {
      type: 'Point',
      coordinates: location
    };
    ambulance.speed = speed;
    ambulance.heading = heading;
    await ambulance.save();

    // Find newly nearby drivers and notify them
    const nearbyDrivers = await findNearbyDrivers(location, 500);
    
    for (const driver of nearbyDrivers) {
      // Check if already notified
      const alreadyNotified = emergency.notifiedDrivers.some(
        nd => nd.driver.toString() === driver._id.toString()
      );
      
      if (!alreadyNotified) {
        await sendPushNotification(driver.fcmToken, {
          title: 'Ambulance Alert',
          body: 'Ambulance approaching. Please clear the way.',
          data: {
            emergencyId: emergency._id.toString(),
            type: 'ambulance_approaching'
          }
        });
        
        emergency.notifiedDrivers.push({
          driver: driver._id,
          distance: driver.distance,
          notifiedAt: new Date(),
          acknowledged: false
        });
      }
    }

    await emergency.save();

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.emit('ambulance:location', {
        emergencyId: emergency._id,
        location,
        speed,
        heading
      });
    }

    res.json({ message: 'Location updated successfully' });
  } catch (error) {
    console.error('Location update error:', error);
    res.status(500).json({ error: 'Failed to update location' });
  }
});

// Complete emergency
router.post('/complete', async (req, res) => {
  try {
    const { emergencyId } = req.body;

    const emergency = await Emergency.findById(emergencyId);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    emergency.status = 'completed';
    emergency.endTime = new Date();
    emergency.responseTime = Math.floor(
      (emergency.endTime - emergency.startTime) / 1000
    );
    emergency.timeline.push({
      event: 'Emergency completed',
      timestamp: new Date()
    });

    await emergency.save();

    // Update ambulance status
    const ambulance = await Ambulance.findById(emergency.ambulance);
    ambulance.status = 'available';
    await ambulance.save();

    res.json({
      message: 'Emergency completed successfully',
      responseTime: emergency.responseTime
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete emergency' });
  }
});

// Get active emergencies
router.get('/active', async (req, res) => {
  try {
    const emergencies = await Emergency.find({ status: 'active' })
      .populate('ambulance')
      .populate('operator', 'name phone')
      .sort('-startTime');

    res.json({ emergencies });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch emergencies' });
  }
});

// Get emergency details
router.get('/:id', async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id)
      .populate('ambulance')
      .populate('operator', 'name phone')
      .populate('assignedPolice', 'name badgeNumber phone');

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    res.json({ emergency });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch emergency details' });
  }
});

module.exports = router;
