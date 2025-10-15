import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert
} from 'react-native';
import { getActiveEmergencies } from '../services/api';
import { connectSocket } from '../services/socketService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }) {
  const [activeEmergencies, setActiveEmergencies] = useState([]);
  const [officerInfo, setOfficerInfo] = useState(null);
  const [onDuty, setOnDuty] = useState(false);

  useEffect(() => {
    loadOfficerInfo();
    loadActiveEmergencies();
    setupSocketListener();
  }, []);

  const loadOfficerInfo = async () => {
    try {
      const name = await AsyncStorage.getItem('userName');
      const badgeNumber = await AsyncStorage.getItem('badgeNumber');
      setOfficerInfo({ name, badgeNumber });
    } catch (error) {
      console.error('Error loading officer info:', error);
    }
  };

  const loadActiveEmergencies = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await getActiveEmergencies(userId);
      setActiveEmergencies(response.data.emergencies || []);
    } catch (error) {
      console.error('Error loading emergencies:', error);
    }
  };

  const setupSocketListener = () => {
    const socket = connectSocket();
    
    socket.on('emergency:created', (data) => {
      Alert.alert(
        '🚨 New Emergency Alert',
        'An ambulance requires assistance in your area.',
        [
          { text: 'View Details', onPress: () => loadActiveEmergencies() },
          { text: 'Dismiss', style: 'cancel' }
        ]
      );
    });
  };

  const toggleDutyStatus = () => {
    setOnDuty(!onDuty);
    Alert.alert(
      'Status Updated',
      onDuty ? 'You are now off duty' : 'You are now on duty'
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Traffic Police</Text>
        {officerInfo && (
          <>
            <Text style={styles.subtitle}>{officerInfo.name}</Text>
            <Text style={styles.badge}>Badge: {officerInfo.badgeNumber}</Text>
          </>
        )}
      </View>

      <TouchableOpacity
        style={[styles.dutyButton, onDuty && styles.dutyButtonActive]}
        onPress={toggleDutyStatus}
      >
        <Text style={styles.dutyButtonText}>
          {onDuty ? '🟢 ON DUTY' : '🔴 OFF DUTY'}
        </Text>
      </TouchableOpacity>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{activeEmergencies.length}</Text>
          <Text style={styles.statLabel}>Active Emergencies</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {activeEmergencies.filter(e => e.assignedPolice?.length > 0).length}
          </Text>
          <Text style={styles.statLabel}>Assigned to You</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Emergencies</Text>
        {activeEmergencies.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No active emergencies</Text>
          </View>
        ) : (
          activeEmergencies.slice(0, 5).map((emergency, index) => (
            <TouchableOpacity
              key={index}
              style={styles.emergencyCard}
              onPress={() => navigation.navigate('EmergencyDetail', { emergency })}
            >
              <View style={styles.emergencyHeader}>
                <Text style={styles.emergencyTitle}>
                  Emergency #{emergency._id.slice(-6)}
                </Text>
                <Text style={[styles.priority, { color: getPriorityColor(emergency.priority) }]}>
                  {emergency.priority?.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.emergencyDestination}>
                Destination: {emergency.destination?.facilityName || 'Hospital'}
              </Text>
              <Text style={styles.emergencyTime}>
                {new Date(emergency.startTime).toLocaleTimeString()}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('TrafficTab')}
        >
          <Text style={styles.actionButtonText}>🚦 Traffic Control</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('EmergenciesTab')}
        >
          <Text style={styles.actionButtonText}>📋 View All Emergencies</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'critical': return '#FF0000';
    case 'high': return '#FF5722';
    case 'medium': return '#FF9800';
    case 'low': return '#4CAF50';
    default: return '#666';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 50
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff'
  },
  subtitle: {
    fontSize: 18,
    color: '#fff',
    marginTop: 5
  },
  badge: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 3
  },
  dutyButton: {
    backgroundColor: '#FF5722',
    margin: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  dutyButtonActive: {
    backgroundColor: '#4CAF50'
  },
  dutyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginHorizontal: 5,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3'
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center'
  },
  section: {
    padding: 20
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15
  },
  emptyState: {
    padding: 40,
    alignItems: 'center'
  },
  emptyText: {
    fontSize: 16,
    color: '#999'
  },
  emergencyCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2
  },
  emergencyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  emergencyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333'
  },
  priority: {
    fontSize: 12,
    fontWeight: 'bold'
  },
  emergencyDestination: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5
  },
  emergencyTime: {
    fontSize: 12,
    color: '#999'
  },
  quickActions: {
    padding: 20
  },
  actionButton: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2
  },
  actionButtonText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center'
  }
});
