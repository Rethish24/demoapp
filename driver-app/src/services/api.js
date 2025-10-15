import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const login = (email, password) => {
  return api.post('/auth/login', { email, password });
};

export const register = (userData) => {
  return api.post('/auth/register', userData);
};

export const updateDriverLocation = (driverId, coordinates) => {
  return api.post('/driver/update-location', { driverId, coordinates });
};

export const acknowledgeAlert = (emergencyId, driverId) => {
  return api.post('/driver/acknowledge', { emergencyId, driverId });
};

export const getNearbyEmergencies = (coordinates, radius) => {
  return api.post('/driver/nearby-emergencies', { coordinates, radius });
};

export default api;
