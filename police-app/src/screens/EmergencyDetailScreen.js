import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { acknowledgeEmergency, recordPoliceAction } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EmergencyDetailScreen({ route, navigation }) {
  const { emergency } = route.params;
  const [action, setAction] = useState('');
  const [isAcknowledged, setIsAcknowledged] = useState(false);

  const handleAcknowledge = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      await acknowledgeEmergency(emergency._id, userId);
      setIsAcknowledged(true);
      Alert.alert('Success', 'Emergency acknowledged');
    } catch (error) {
      Alert.alert('Error', 'Failed to acknowledge emergency');
    }
  };

  const handleRecordAction = async () => {
    if (!action.trim()) {
      Alert.alert('Error', 'Please enter an action');
      return;
    }

    try {
      const userId = await AsyncStorage.getItem('userId');
      await recordPoliceAction(emergency._id, userId, action, [0, 0]); // Location would be actual GPS
      Alert.alert('Success', 'Action recorded');
      setAction('');
    } catch (error) {
      Alert.alert('Error', 'Failed to record action');
    }
  };

  const quickActions = [
    '🚦 Traffic lights controlled',
    '🚔 Escort provided',
    '🚸 Intersection cleared',
    '📢 Route cleared',
    '✅ Path secured'
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Emergency Details</Text>
        <Text style={styles.emergencyId}>#{emergency._id.slice(-6)}</Text>
      </View>

      {emergency.destination && (
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: emergency.destination.coordinates[1],
              longitude: emergency.destination.coordinates[0],
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
          >
            <Marker
              coordinate={{
                latitude: emergency.destination.coordinates[1],
                longitude: emergency.destination.coordinates[0]
              }}
              title="Destination"
              pinColor="blue"
            />
          </MapView>
        </View>
      )}

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Ambulance Information</Text>
        <Text style={styles.infoText}>
          Vehicle: {emergency.ambulance?.vehicleNumber || 'N/A'}
        </Text>
        <Text style={styles.infoText}>
          Organization: {emergency.ambulance?.organization || 'N/A'}
        </Text>
        <Text style={styles.infoText}>
          Status: {emergency.ambulance?.status || 'N/A'}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Destination</Text>
        <Text style={styles.infoText}>
          {emergency.destination?.facilityName || 'Hospital'}
        </Text>
        <Text style={styles.infoSubtext}>
          {emergency.destination?.address || ''}
        </Text>
        {emergency.currentRoute && (
          <Text style={styles.infoText}>
            Distance: {(emergency.currentRoute.distance / 1000).toFixed(1)} km | 
            ETA: {Math.ceil(emergency.currentRoute.estimatedDuration / 60)} min
          </Text>
        )}
      </View>

      {!isAcknowledged && (
        <TouchableOpacity
          style={styles.acknowledgeButton}
          onPress={handleAcknowledge}
        >
          <Text style={styles.acknowledgeButtonText}>
            ✓ Acknowledge Emergency
          </Text>
        </TouchableOpacity>
      )}

      <View style={styles.actionSection}>
        <Text style={styles.sectionTitle}>Record Action</Text>
        <Text style={styles.sectionSubtitle}>Quick Actions:</Text>
        <View style={styles.quickActionsContainer}>
          {quickActions.map((qa, index) => (
            <TouchableOpacity
              key={index}
              style={styles.quickActionButton}
              onPress={() => setAction(qa)}
            >
              <Text style={styles.quickActionText}>{qa}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.actionInput}
          placeholder="Enter action taken..."
          value={action}
          onChangeText={setAction}
          multiline
        />

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleRecordAction}
        >
          <Text style={styles.submitButtonText}>Submit Action</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.actionsHistory}>
        <Text style={styles.sectionTitle}>Actions History</Text>
        {emergency.policeActions && emergency.policeActions.length > 0 ? (
          emergency.policeActions.map((pa, index) => (
            <View key={index} style={styles.historyItem}>
              <Text style={styles.historyAction}>{pa.action}</Text>
              <Text style={styles.historyTime}>
                {new Date(pa.timestamp).toLocaleString()}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No actions recorded yet</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff'
  },
  emergencyId: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9
  },
  mapContainer: {
    height: 200,
    margin: 15,
    borderRadius: 10,
    overflow: 'hidden'
  },
  map: {
    flex: 1
  },
  infoCard: {
    backgroundColor: '#fff',
    margin: 15,
    marginTop: 0,
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5
  },
  infoSubtext: {
    fontSize: 12,
    color: '#999'
  },
  acknowledgeButton: {
    backgroundColor: '#4CAF50',
    margin: 15,
    marginTop: 0,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  acknowledgeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  actionSection: {
    backgroundColor: '#fff',
    margin: 15,
    marginTop: 0,
    padding: 15,
    borderRadius: 10
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10
  },
  quickActionsContainer: {
    marginBottom: 15
  },
  quickActionButton: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 5,
    marginBottom: 5
  },
  quickActionText: {
    fontSize: 14,
    color: '#333'
  },
  actionInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
    minHeight: 80,
    textAlignVertical: 'top'
  },
  submitButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center'
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  actionsHistory: {
    backgroundColor: '#fff',
    margin: 15,
    marginTop: 0,
    marginBottom: 30,
    padding: 15,
    borderRadius: 10
  },
  historyItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  historyAction: {
    fontSize: 14,
    color: '#333',
    marginBottom: 3
  },
  historyTime: {
    fontSize: 12,
    color: '#999'
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    padding: 20
  }
});
