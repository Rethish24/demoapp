import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert
} from 'react-native';
import { controlTrafficLight } from '../services/api';

export default function TrafficControlScreen() {
  const [controlledLights, setControlledLights] = useState([]);

  // Mock traffic lights - in production, these would come from API
  const nearbyLights = [
    { id: 'INT-001', name: 'Main St & 1st Ave', status: 'red' },
    { id: 'INT-002', name: 'Main St & 2nd Ave', status: 'green' },
    { id: 'INT-003', name: 'Park Ave & 1st Ave', status: 'red' },
    { id: 'INT-004', name: 'Park Ave & 2nd Ave', status: 'yellow' },
  ];

  const handleControlLight = async (intersectionId, state) => {
    try {
      await controlTrafficLight(intersectionId, null, state, 60);
      
      setControlledLights([...controlledLights, intersectionId]);
      
      Alert.alert(
        'Success',
        `Traffic light ${intersectionId} set to ${state.toUpperCase()}`
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to control traffic light');
    }
  };

  const renderLightItem = ({ item }) => (
    <View style={styles.lightCard}>
      <View style={styles.lightHeader}>
        <Text style={styles.lightName}>{item.name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>
      <Text style={styles.lightId}>ID: {item.id}</Text>
      
      <View style={styles.controlButtons}>
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: '#4CAF50' }]}
          onPress={() => handleControlLight(item.id, 'green')}
        >
          <Text style={styles.controlButtonText}>🟢 GREEN</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: '#FF0000' }]}
          onPress={() => handleControlLight(item.id, 'red')}
        >
          <Text style={styles.controlButtonText}>🔴 RED</Text>
        </TouchableOpacity>
      </View>

      {controlledLights.includes(item.id) && (
        <Text style={styles.controlledText}>✓ Recently controlled</Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Traffic Control</Text>
        <Text style={styles.subtitle}>Nearby intersections</Text>
      </View>

      <View style={styles.warning}>
        <Text style={styles.warningText}>
          ⚠️ Only override traffic lights for active emergencies
        </Text>
      </View>

      <FlatList
        data={nearbyLights}
        renderItem={renderLightItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const getStatusColor = (status) => {
  switch (status) {
    case 'green': return '#4CAF50';
    case 'red': return '#FF0000';
    case 'yellow': return '#FF9800';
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
  warning: {
    backgroundColor: '#FFF3CD',
    padding: 15,
    margin: 15
  },
  warningText: {
    color: '#856404',
    fontSize: 14,
    textAlign: 'center'
  },
  list: {
    padding: 15
  },
  lightCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  lightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5
  },
  lightName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  lightId: {
    fontSize: 12,
    color: '#999',
    marginBottom: 15
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  controlButton: {
    flex: 1,
    padding: 12,
    borderRadius: 5,
    marginHorizontal: 5,
    alignItems: 'center'
  },
  controlButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold'
  },
  controlledText: {
    marginTop: 10,
    fontSize: 12,
    color: '#4CAF50',
    textAlign: 'center'
  }
});
