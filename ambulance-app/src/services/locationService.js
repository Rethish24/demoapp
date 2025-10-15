import Geolocation from 'react-native-geolocation-service';
import { updateLocation } from './api';
import { connectSocket } from './socketService';

let locationWatchId = null;

export const startLocationTracking = (emergencyId) => {
  const socket = connectSocket();

  locationWatchId = Geolocation.watchPosition(
    (position) => {
      const { latitude, longitude, speed, heading } = position.coords;
      
      const location = [longitude, latitude];
      const speedKmh = (speed || 0) * 3.6; // Convert m/s to km/h

      // Send via API
      updateLocation(emergencyId, location, speedKmh, heading).catch(err => {
        console.error('Location update error:', err);
      });

      // Send via Socket for real-time updates
      socket.emit('ambulance:location:update', {
        emergencyId,
        location,
        speed: speedKmh,
        heading: heading || 0
      });
    },
    (error) => {
      console.error('Location tracking error:', error);
    },
    {
      enableHighAccuracy: true,
      distanceFilter: 10, // Update every 10 meters
      interval: 3000, // Update every 3 seconds
      fastestInterval: 2000
    }
  );

  console.log('📍 Location tracking started');
};

export const stopLocationTracking = () => {
  if (locationWatchId !== null) {
    Geolocation.clearWatch(locationWatchId);
    locationWatchId = null;
    console.log('📍 Location tracking stopped');
  }
};

export default { startLocationTracking, stopLocationTracking };
