import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  PermissionsAndroid,
  Platform
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { requestEmergency, updateLocation } from '../services/api';
import { startLocationTracking } from '../services/locationService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }) {
  const [isEmergency, setIsEmergency] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [ambulanceInfo, setAmbulanceInfo] = useState(null);

  useEffect(() => {
    requestLocationPermission();
    loadAmbulanceInfo();
  }, []);

  const loadAmbulanceInfo = async () => {
    try {
      const info = await AsyncStorage.getItem('ambulanceInfo');
      if (info) {
        setAmbulanceInfo(JSON.parse(info));
      }
    } catch (error) {
      console.error('Error loading ambulance info:', error);
    }
  };

  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        getCurrentLocation();
      }
    } else {
      getCurrentLocation();
    }
  };

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      position => {
        setCurrentLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      error => {
        console.error('Location error:', error);
        Alert.alert('Error', 'Failed to get current location');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const handleRequestAssistance = () => {
    Alert.alert(
      'Request Emergency Assistance',
      'This will alert traffic police and nearby drivers. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: () => createEmergencyRequest() }
      ]
    );
  };

  const createEmergencyRequest = async () => {
    if (!currentLocation) {
      Alert.alert('Error', 'Location not available');
      return;
    }

    setLoading(true);

    try {
      const ambulanceId = await AsyncStorage.getItem('ambulanceId');
      const userId = await AsyncStorage.getItem('userId');

      // For demo, use predefined destination (hospital)
      const destination = {
        coordinates: [currentLocation.longitude + 0.01, currentLocation.latitude + 0.01],
        address: 'City Hospital',
        facilityName: 'City General Hospital'
      };

      const response = await requestEmergency({
        ambulanceId,
        operatorId: userId,
        startLocation: {
          coordinates: [currentLocation.longitude, currentLocation.latitude],
          address: 'Current Location'
        },
        destination,
        priority: 'critical',
        patientInfo: {
          condition: 'Critical',
          age: 45,
          gender: 'M'
        }
      });

      if (response.data.emergency) {
        setIsEmergency(true);
        await AsyncStorage.setItem('activeEmergencyId', response.data.emergency.id);
        
        // Start location tracking
        startLocationTracking(response.data.emergency.id);
        
        // Navigate to emergency screen
        navigation.navigate('Emergency', { 
          emergencyId: response.data.emergency.id,
          route: response.data.emergency.route
        });
      }
    } catch (error) {
      console.error('Emergency request error:', error);
      Alert.alert('Error', 'Failed to create emergency request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ambulance Operator</Text>
        {ambulanceInfo && (
          <Text style={styles.subtitle}>Vehicle: {ambulanceInfo.vehicleNumber}</Text>
        )}
      </View>

      <View style={styles.statusCard}>
        <Text style={styles.statusLabel}>Status</Text>
        <Text style={[styles.statusValue, isEmergency ? styles.statusActive : styles.statusAvailable]}>
          {isEmergency ? 'ON EMERGENCY' : 'AVAILABLE'}
        </Text>
      </View>

      {currentLocation && (
        <View style={styles.locationCard}>
          <Text style={styles.cardTitle}>Current Location</Text>
          <Text style={styles.coordinates}>
            {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.emergencyButton, isEmergency && styles.emergencyButtonActive]}
        onPress={handleRequestAssistance}
        disabled={loading || isEmergency}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="large" />
        ) : (
          <>
            <Text style={styles.emergencyButtonText}>
              {isEmergency ? 'EMERGENCY ACTIVE' : 'REQUEST ASSISTANCE'}
            </Text>
            <Text style={styles.emergencyButtonSubtext}>
              {isEmergency ? 'Tap to view details' : 'Alert police and clear traffic'}
            </Text>
          </>
        )}
      </TouchableOpacity>

      {isEmergency && (
        <TouchableOpacity
          style={styles.routeButton}
          onPress={() => navigation.navigate('RouteMap')}
        >
          <Text style={styles.routeButtonText}>View Route Map</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20
  },
  header: {
    marginBottom: 30
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333'
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5
  },
  statusCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5
  },
  statusValue: {
    fontSize: 24,
    fontWeight: 'bold'
  },
  statusAvailable: {
    color: '#4CAF50'
  },
  statusActive: {
    color: '#FF0000'
  },
  locationCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10
  },
  coordinates: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'monospace'
  },
  emergencyButton: {
    backgroundColor: '#FF0000',
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15
  },
  emergencyButtonActive: {
    backgroundColor: '#FF6B6B'
  },
  emergencyButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold'
  },
  emergencyButtonSubtext: {
    color: '#fff',
    fontSize: 14,
    marginTop: 5,
    opacity: 0.9
  },
  routeButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  routeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  }
});
