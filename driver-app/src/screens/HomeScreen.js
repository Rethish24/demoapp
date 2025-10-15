import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  PermissionsAndroid,
  Platform
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { connectSocket } from '../services/socketService';
import { updateDriverLocation, acknowledgeAlert } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }) {
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [currentAlert, setCurrentAlert] = useState(null);
  const [location, setLocation] = useState(null);
  const [alertHistory, setAlertHistory] = useState([]);

  useEffect(() => {
    requestLocationPermission();
    setupSocketListener();
    startLocationTracking();
  }, []);

  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        console.log('Location permission granted');
      }
    }
  };

  const startLocationTracking = () => {
    Geolocation.watchPosition(
      async (position) => {
        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        setLocation(coords);

        // Send location to server
        try {
          const userId = await AsyncStorage.getItem('userId');
          await updateDriverLocation(userId, [coords.longitude, coords.latitude]);
        } catch (error) {
          console.error('Location update error:', error);
        }
      },
      (error) => console.error('Location error:', error),
      { enableHighAccuracy: true, distanceFilter: 50, interval: 10000 }
    );
  };

  const setupSocketListener = () => {
    const socket = connectSocket();

    socket.on('ambulance:approaching', (data) => {
      if (alertsEnabled) {
        showAmbulanceAlert(data);
      }
    });

    socket.on('ambulance:nearby', (data) => {
      if (alertsEnabled) {
        setCurrentAlert(data);
        playAlertSound();
      }
    });
  };

  const showAmbulanceAlert = (data) => {
    Alert.alert(
      '🚨 AMBULANCE ALERT',
      'An ambulance is approaching from your area. Please pull over to the right.',
      [
        {
          text: 'View Details',
          onPress: () => navigation.navigate('AlertDetails', { alert: data })
        },
        {
          text: 'Acknowledge',
          onPress: () => handleAcknowledge(data.emergencyId)
        }
      ],
      { cancelable: false }
    );
  };

  const handleAcknowledge = async (emergencyId) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      await acknowledgeAlert(emergencyId, userId);
      
      setAlertHistory([
        { emergencyId, timestamp: new Date(), acknowledged: true },
        ...alertHistory
      ]);

      Alert.alert('Thank You', 'Your cooperation helps save lives!');
    } catch (error) {
      console.error('Acknowledge error:', error);
    }
  };

  const playAlertSound = () => {
    // In production, play alert sound
    console.log('🔔 Alert sound playing');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Driver Alert System</Text>
        <Text style={styles.subtitle}>Help Save Lives</Text>
      </View>

      <View style={styles.alertToggle}>
        <View style={styles.toggleInfo}>
          <Text style={styles.toggleTitle}>Emergency Alerts</Text>
          <Text style={styles.toggleSubtitle}>
            Receive notifications when ambulances are nearby
          </Text>
        </View>
        <Switch
          value={alertsEnabled}
          onValueChange={setAlertsEnabled}
          trackColor={{ false: '#767577', true: '#4CAF50' }}
          thumbColor={alertsEnabled ? '#fff' : '#f4f3f4'}
        />
      </View>

      {currentAlert && (
        <View style={styles.activeAlert}>
          <Text style={styles.activeAlertTitle}>🚨 ACTIVE ALERT</Text>
          <Text style={styles.activeAlertText}>
            Ambulance approaching from your area
          </Text>
          <Text style={styles.activeAlertDistance}>
            Estimated distance: {currentAlert.distance || 'calculating...'}
          </Text>
          <TouchableOpacity
            style={styles.acknowledgeButton}
            onPress={() => handleAcknowledge(currentAlert.emergencyId)}
          >
            <Text style={styles.acknowledgeButtonText}>Acknowledge & Clear Path</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity
        style={styles.guidelinesCard}
        onPress={() => navigation.navigate('Guidelines')}
      >
        <Text style={styles.cardIcon}>📖</Text>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Emergency Guidelines</Text>
          <Text style={styles.cardSubtitle}>
            Learn what to do when an ambulance approaches
          </Text>
        </View>
      </TouchableOpacity>

      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Your Contribution</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{alertHistory.length}</Text>
            <Text style={styles.statLabel}>Alerts Acknowledged</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {alertHistory.filter(a => a.acknowledged).length}
            </Text>
            <Text style={styles.statLabel}>Paths Cleared</Text>
          </View>
        </View>
        <Text style={styles.statsMessage}>
          Thank you for being a responsible driver! 🙏
        </Text>
      </View>

      {alertHistory.length > 0 && (
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Recent Alerts</Text>
          {alertHistory.slice(0, 5).map((alert, index) => (
            <View key={index} style={styles.historyItem}>
              <Text style={styles.historyText}>
                {alert.acknowledged ? '✅' : '⚪'} Alert {index + 1}
              </Text>
              <Text style={styles.historyTime}>
                {new Date(alert.timestamp).toLocaleTimeString()}
              </Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity
        style={styles.settingsButton}
        onPress={() => navigation.navigate('Settings')}
      >
        <Text style={styles.settingsButtonText}>⚙️ Settings</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  header: {
    backgroundColor: '#FF9800',
    padding: 20,
    alignItems: 'center'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff'
  },
  subtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 5
  },
  alertToggle: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  toggleInfo: {
    flex: 1,
    marginRight: 15
  },
  toggleTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333'
  },
  toggleSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5
  },
  activeAlert: {
    backgroundColor: '#FF0000',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 10,
    alignItems: 'center'
  },
  activeAlertTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10
  },
  activeAlertText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 5
  },
  activeAlertDistance: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 15
  },
  acknowledgeButton: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25
  },
  acknowledgeButtonText: {
    color: '#FF0000',
    fontSize: 16,
    fontWeight: 'bold'
  },
  guidelinesCard: {
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  cardIcon: {
    fontSize: 40,
    marginRight: 15
  },
  cardContent: {
    flex: 1
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666'
  },
  statsCard: {
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center'
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15
  },
  statItem: {
    alignItems: 'center'
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF9800'
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 5
  },
  statsMessage: {
    fontSize: 14,
    color: '#4CAF50',
    textAlign: 'center',
    fontStyle: 'italic'
  },
  historySection: {
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  historyText: {
    fontSize: 14,
    color: '#333'
  },
  historyTime: {
    fontSize: 12,
    color: '#999'
  },
  settingsButton: {
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 0,
    marginBottom: 40,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  settingsButtonText: {
    fontSize: 16,
    color: '#333'
  }
});
