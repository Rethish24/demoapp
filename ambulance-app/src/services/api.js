import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:5000/api'; // Change to your server IP

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const login = (email, password) => {
  return api.post('/auth/login', { email, password });
};

export const requestEmergency = (data) => {
  return api.post('/emergency/create', data);
};

export const updateLocation = (emergencyId, location, speed, heading) => {
  return api.post('/emergency/update-location', {
    emergencyId,
    location,
    speed,
    heading
  });
};

export const getEmergencyDetails = (emergencyId) => {
  return api.get(`/emergency/${emergencyId}`);
};

export const completeEmergency = (emergencyId) => {
  return api.post('/emergency/complete', { emergencyId });
};

export const updateFCMToken = (userId, fcmToken) => {
  return api.post('/auth/update-fcm-token', { userId, fcmToken });
};

export default api;
