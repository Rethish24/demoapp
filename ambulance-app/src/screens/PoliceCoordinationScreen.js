import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity
} from 'react-native';
import { getEmergencyDetails } from '../services/api';
import { connectSocket } from '../services/socketService';

export default function PoliceCoordinationScreen({ route }) {
  const { emergencyId } = route.params;
  const [policeActions, setPoliceActions] = useState([]);
  const [assignedOfficers, setAssignedOfficers] = useState([]);

  useEffect(() => {
    loadData();
    setupSocketListener();
  }, []);

  const loadData = async () => {
    try {
      const response = await getEmergencyDetails(emergencyId);
      setPoliceActions(response.data.emergency.policeActions || []);
      setAssignedOfficers(response.data.emergency.assignedPolice || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const setupSocketListener = () => {
    const socket = connectSocket();
    
    socket.on('police:action', (data) => {
      setPoliceActions(prev => [data, ...prev]);
    });
  };

  const renderActionItem = ({ item }) => (
    <View style={styles.actionCard}>
      <View style={styles.actionHeader}>
        <Text style={styles.actionType}>{item.action}</Text>
        <Text style={styles.actionTime}>
          {new Date(item.timestamp).toLocaleTimeString()}
        </Text>
      </View>
      {item.location && (
        <Text style={styles.actionLocation}>
          Location: {item.location.coordinates[1].toFixed(4)}, {item.location.coordinates[0].toFixed(4)}
        </Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Police Coordination</Text>
        <Text style={styles.subtitle}>
          {assignedOfficers.length} officers assigned
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Actions</Text>
        {policeActions.length === 0 ? (
          <Text style={styles.emptyText}>No police actions yet</Text>
        ) : (
          <FlatList
            data={policeActions}
            renderItem={renderActionItem}
            keyExtractor={(item, index) => index.toString()}
            style={styles.list}
          />
        )}
      </View>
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
    marginBottom: 20
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333'
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5
  },
  section: {
    flex: 1
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15
  },
  list: {
    flex: 1
  },
  actionCard: {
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
  actionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5
  },
  actionType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333'
  },
  actionTime: {
    fontSize: 12,
    color: '#999'
  },
  actionLocation: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'monospace'
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 50,
    fontSize: 16
  }
});
