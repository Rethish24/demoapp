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

export const getActiveEmergencies = (officerId) => {
  return api.get(`/police/emergencies/${officerId}`);
};

export const acknowledgeEmergency = (emergencyId, officerId) => {
  return api.post('/police/acknowledge', { emergencyId, officerId });
};

export const recordPoliceAction = (emergencyId, officerId, action, location) => {
  return api.post('/police/action', {
    emergencyId,
    officerId,
    action,
    location
  });
};

export const controlTrafficLight = (intersectionId, emergencyId, newState, duration) => {
  return api.post('/traffic/control', {
    intersectionId,
    emergencyId,
    newState,
    duration
  });
};

export default api;
