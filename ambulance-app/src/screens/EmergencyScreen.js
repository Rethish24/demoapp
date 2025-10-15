import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert
} from 'react-native';
import { getEmergencyDetails, completeEmergency } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socketService';

export default function EmergencyScreen({ route, navigation }) {
  const { emergencyId } = route.params;
  const [emergency, setEmergency] = useState(null);
  const [policeActions, setPoliceActions] = useState([]);
  const [eta, setEta] = useState(null);

  useEffect(() => {
    loadEmergencyDetails();
    setupSocketListeners();

    return () => {
      disconnectSocket();
    };
  }, []);

  const loadEmergencyDetails = async () => {
    try {
      const response = await getEmergencyDetails(emergencyId);
      setEmergency(response.data.emergency);
      setPoliceActions(response.data.emergency.policeActions || []);
    } catch (error) {
      console.error('Error loading emergency:', error);
    }
  };

  const setupSocketListeners = () => {
    const socket = connectSocket();

    socket.emit('join:emergency', emergencyId);

    socket.on('police:action', (data) => {
      setPoliceActions(prev => [...prev, data]);
      Alert.alert('Police Update', `Action: ${data.action}`);
    });

    socket.on('traffic:status', (data) => {
      Alert.alert('Traffic Update', `Light controlled at ${data.intersectionId}`);
    });
  };

  const handleCompleteEmergency = () => {
    Alert.alert(
      'Complete Emergency',
      'Mark this emergency as completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Complete', 
          onPress: async () => {
            try {
              await completeEmergency(emergencyId);
              navigation.navigate('Home');
            } catch (error) {
              Alert.alert('Error', 'Failed to complete emergency');
            }
          }
        }
      ]
    );
  };

  if (!emergency) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Emergency Active</Text>
        <Text style={styles.priority}>Priority: {emergency.priority.toUpperCase()}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Destination</Text>
        <Text style={styles.cardText}>{emergency.destination.facilityName}</Text>
        <Text style={styles.cardSubtext}>{emergency.destination.address}</Text>
        {emergency.currentRoute && (
          <>
            <Text style={styles.cardLabel}>Distance:</Text>
            <Text style={styles.cardValue}>{(emergency.currentRoute.distance / 1000).toFixed(1)} km</Text>
            <Text style={styles.cardLabel}>ETA:</Text>
            <Text style={styles.cardValue}>{Math.ceil(emergency.currentRoute.estimatedDuration / 60)} min</Text>
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Police Coordination</Text>
        <Text style={styles.cardText}>
          {emergency.assignedPolice?.length || 0} officers assigned
        </Text>
        {policeActions.length > 0 && (
          <View style={styles.actionsList}>
            {policeActions.slice(-5).map((action, index) => (
              <View key={index} style={styles.actionItem}>
                <Text style={styles.actionText}>{action.action}</Text>
                <Text style={styles.actionTime}>
                  {new Date(action.timestamp).toLocaleTimeString()}
                </Text>
              </View>
            ))}
          </View>
        )}
        <TouchableOpacity
          style={styles.coordinationButton}
          onPress={() => navigation.navigate('PoliceCoordination', { emergencyId })}
        >
          <Text style={styles.coordinationButtonText}>View All Actions</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Traffic Control</Text>
        <Text style={styles.cardText}>
          {emergency.trafficLightsControlled?.length || 0} intersections controlled
        </Text>
        <Text style={styles.cardSubtext}>
          Green wave activated along route
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Drivers Notified</Text>
        <Text style={styles.cardText}>
          {emergency.notifiedDrivers?.length || 0} nearby drivers alerted
        </Text>
        <Text style={styles.cardSubtext}>
          {emergency.notifiedDrivers?.filter(d => d.acknowledged).length || 0} acknowledged
        </Text>
      </View>

      <TouchableOpacity
        style={styles.mapButton}
        onPress={() => navigation.navigate('RouteMap', { emergencyId })}
      >
        <Text style={styles.mapButtonText}>View Live Map</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.completeButton}
        onPress={handleCompleteEmergency}
      >
        <Text style={styles.completeButtonText}>Complete Emergency</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20
  },
  header: {
    marginBottom: 20
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333'
  },
  priority: {
    fontSize: 16,
    color: '#FF0000',
    fontWeight: '600',
    marginTop: 5
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10
  },
  cardText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5
  },
  cardSubtext: {
    fontSize: 14,
    color: '#666'
  },
  cardLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 10
  },
  cardValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333'
  },
  actionsList: {
    marginTop: 15
  },
  actionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  actionText: {
    fontSize: 14,
    color: '#333'
  },
  actionTime: {
    fontSize: 12,
    color: '#999'
  },
  coordinationButton: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#2196F3',
    borderRadius: 5,
    alignItems: 'center'
  },
  coordinationButtonText: {
    color: '#fff',
    fontWeight: '600'
  },
  mapButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15
  },
  mapButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  completeButton: {
    backgroundColor: '#FF5722',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 30
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});
