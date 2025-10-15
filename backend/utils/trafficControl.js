const axios = require('axios');
const TrafficLight = require('../models/TrafficLight');
const Emergency = require('../models/Emergency');

/**
 * Control a single traffic light
 */
async function controlTrafficLight(intersectionId, emergencyId, newState = 'green', duration = 30) {
  try {
    const trafficLight = await TrafficLight.findOne({ intersectionId });
    
    if (!trafficLight) {
      throw new Error('Traffic light not found');
    }

    if (!trafficLight.isControllable) {
      console.warn(`Traffic light ${intersectionId} is not controllable`);
      return { success: false, message: 'Traffic light is not controllable' };
    }

    const previousState = trafficLight.currentState;

    // Call external traffic control API
    if (trafficLight.apiEndpoint && trafficLight.apiKey) {
      try {
        await axios.post(
          trafficLight.apiEndpoint,
          {
            intersectionId,
            state: newState,
            duration,
            priority: 'emergency'
          },
          {
            headers: {
              'Authorization': `Bearer ${trafficLight.apiKey}`,
              'Content-Type': 'application/json'
            }
          }
        );
      } catch (apiError) {
        console.error('Traffic API error:', apiError.message);
        // Continue with local update even if API fails
      }
    } else {
      console.log(`🚦 Mock traffic light control: ${intersectionId} -> ${newState}`);
    }

    // Update traffic light state
    trafficLight.currentState = newState;
    trafficLight.lastControlled = new Date();
    
    // Record in history
    trafficLight.controlHistory.push({
      emergency: emergencyId,
      previousState,
      newState,
      timestamp: new Date(),
      duration
    });

    await trafficLight.save();

    // Update emergency record
    if (emergencyId) {
      await Emergency.findByIdAndUpdate(emergencyId, {
        $push: {
          trafficLightsControlled: {
            intersectionId,
            status: newState,
            controlledAt: new Date()
          }
        }
      });
    }

    console.log(`✅ Traffic light ${intersectionId} controlled: ${previousState} -> ${newState}`);

    return {
      success: true,
      intersectionId,
      previousState,
      newState,
      duration
    };
  } catch (error) {
    console.error('Traffic control error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Control traffic lights along a route
 */
async function controlTrafficLights(emergencyId, route) {
  try {
    if (!route.polyline) {
      console.warn('No route polyline available');
      return [];
    }

    // In production, decode polyline and find traffic lights along the route
    // For now, find traffic lights within a radius of the route
    
    const emergency = await Emergency.findById(emergencyId);
    if (!emergency) {
      return [];
    }

    // Find traffic lights near the destination
    const nearbyLights = await TrafficLight.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: emergency.destination.coordinates
          },
          $maxDistance: 2000 // 2km radius
        }
      },
      isControllable: true
    }).limit(10);

    const results = [];

    // Control each traffic light
    for (const light of nearbyLights) {
      const result = await controlTrafficLight(
        light.intersectionId,
        emergencyId,
        'green',
        45 // 45 seconds
      );
      results.push(result);

      // Add delay between controls to avoid overload
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log(`✅ Controlled ${results.length} traffic lights for emergency ${emergencyId}`);

    return results;
  } catch (error) {
    console.error('Bulk traffic control error:', error);
    return [];
  }
}

/**
 * Reset traffic light to normal operation
 */
async function resetTrafficLight(intersectionId) {
  try {
    const trafficLight = await TrafficLight.findOne({ intersectionId });
    
    if (!trafficLight) {
      return { success: false, message: 'Traffic light not found' };
    }

    // Call external API to reset
    if (trafficLight.apiEndpoint && trafficLight.apiKey) {
      try {
        await axios.post(
          `${trafficLight.apiEndpoint}/reset`,
          { intersectionId },
          {
            headers: {
              'Authorization': `Bearer ${trafficLight.apiKey}`
            }
          }
        );
      } catch (apiError) {
        console.error('Traffic API reset error:', apiError.message);
      }
    }

    trafficLight.currentState = 'red';
    await trafficLight.save();

    console.log(`✅ Traffic light ${intersectionId} reset to normal operation`);

    return { success: true };
  } catch (error) {
    console.error('Traffic reset error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Create green wave along route
 */
async function createGreenWave(emergencyId, route, ambulanceSpeed = 60) {
  try {
    // This is a sophisticated algorithm to time traffic lights
    // so the ambulance hits green lights all the way
    
    console.log(`🌊 Creating green wave for emergency ${emergencyId}`);
    
    // Implementation would calculate timing based on:
    // - Ambulance speed
    // - Distance between intersections
    // - Current traffic light states
    // - Traffic density
    
    // For now, just control all lights to green
    return await controlTrafficLights(emergencyId, route);
  } catch (error) {
    console.error('Green wave error:', error);
    return [];
  }
}

module.exports = {
  controlTrafficLight,
  controlTrafficLights,
  resetTrafficLight,
  createGreenWave
};
