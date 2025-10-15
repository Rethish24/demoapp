const User = require('../models/User');
const axios = require('axios');

/**
 * Calculate route using Google Maps API
 */
async function calculateRoute(origin, destination) {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
      // Fallback to simple calculation if no API key
      return {
        polyline: '',
        distance: calculateDistance(origin, destination),
        estimatedDuration: Math.floor(calculateDistance(origin, destination) / 50 * 60), // Assume 50 km/h
        trafficCondition: 'unknown'
      };
    }

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/directions/json`,
      {
        params: {
          origin: `${origin[1]},${origin[0]}`,
          destination: `${destination[1]},${destination[0]}`,
          mode: 'driving',
          departure_time: 'now',
          traffic_model: 'best_guess',
          key: apiKey
        }
      }
    );

    if (response.data.status === 'OK') {
      const route = response.data.routes[0];
      const leg = route.legs[0];

      return {
        polyline: route.overview_polyline.points,
        distance: leg.distance.value,
        estimatedDuration: leg.duration_in_traffic?.value || leg.duration.value,
        trafficCondition: leg.duration_in_traffic ? 'real-time' : 'estimated'
      };
    }

    throw new Error('Route calculation failed');
  } catch (error) {
    console.error('Route calculation error:', error.message);
    
    // Fallback calculation
    return {
      polyline: '',
      distance: calculateDistance(origin, destination),
      estimatedDuration: Math.floor(calculateDistance(origin, destination) / 50 * 60),
      trafficCondition: 'estimated'
    };
  }
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
function calculateDistance(coord1, coord2) {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = coord1[1] * Math.PI / 180;
  const φ2 = coord2[1] * Math.PI / 180;
  const Δφ = (coord2[1] - coord1[1]) * Math.PI / 180;
  const Δλ = (coord2[0] - coord1[0]) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

/**
 * Find nearby police officers
 */
async function findNearbyPolice(coordinates, radius = 5000) {
  try {
    // In production, use real-time location from a cache (Redis)
    // For now, return police officers with active status
    const officers = await User.find({
      role: 'police_officer',
      isActive: true
    }).select('name phone badgeNumber fcmToken');

    // Filter by geolocation if available
    // For demo, return all active officers
    return officers.map(officer => ({
      ...officer.toObject(),
      distance: Math.random() * radius // Mock distance
    }));
  } catch (error) {
    console.error('Find nearby police error:', error);
    return [];
  }
}

/**
 * Find nearby drivers
 */
async function findNearbyDrivers(coordinates, radius = 500) {
  try {
    // In production, use real-time location from a cache (Redis)
    // For now, return drivers with active status
    const drivers = await User.find({
      role: 'public_driver',
      isActive: true,
      fcmToken: { $exists: true, $ne: null }
    }).select('name phone fcmToken');

    // Filter by geolocation if available
    return drivers.map(driver => ({
      ...driver.toObject(),
      distance: Math.random() * radius // Mock distance
    }));
  } catch (error) {
    console.error('Find nearby drivers error:', error);
    return [];
  }
}

/**
 * Check if point is within polygon (route)
 */
function isPointInRoute(point, route, buffer = 100) {
  // Simplified version - in production, use proper geospatial query
  return true;
}

module.exports = {
  calculateRoute,
  calculateDistance,
  findNearbyPolice,
  findNearbyDrivers,
  isPointInRoute
};
