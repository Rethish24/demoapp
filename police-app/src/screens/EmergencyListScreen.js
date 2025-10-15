import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl
} from 'react-native';
import { getActiveEmergencies } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EmergencyListScreen({ navigation }) {
  const [emergencies, setEmergencies] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEmergencies();
  }, []);

  const loadEmergencies = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await getActiveEmergencies(userId);
      setEmergencies(response.data.emergencies || []);
    } catch (error) {
      console.error('Error loading emergencies:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEmergencies();
    setRefreshing(false);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('EmergencyDetail', { emergency: item })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Emergency #{item._id.slice(-6)}</Text>
        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
          <Text style={styles.priorityText}>{item.priority?.toUpperCase()}</Text>
        </View>
      </View>
      
      <Text style={styles.cardInfo}>
        🚑 Vehicle: {item.ambulance?.vehicleNumber || 'N/A'}
      </Text>
      <Text style={styles.cardInfo}>
        🏥 {item.destination?.facilityName || 'Hospital'}
      </Text>
      <Text style={styles.cardInfo}>
        👮 {item.assignedPolice?.length || 0} officers assigned
      </Text>
      <Text style={styles.cardTime}>
        Started: {new Date(item.startTime).toLocaleString()}
      </Text>

      {item.currentRoute && (
        <View style={styles.routeInfo}>
          <Text style={styles.routeText}>
            Distance: {(item.currentRoute.distance / 1000).toFixed(1)} km | 
            ETA: {Math.ceil(item.currentRoute.estimatedDuration / 60)} min
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Active Emergencies</Text>
        <Text style={styles.subtitle}>{emergencies.length} active</Text>
      </View>

      <FlatList
        data={emergencies}
        renderItem={renderItem}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No active emergencies</Text>
          </View>
        }
      />
    </View>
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
  list: {
    padding: 15
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333'
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5
  },
  priorityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  cardInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5
  },
  cardTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 5
  },
  routeInfo: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee'
  },
  routeText: {
    fontSize: 13,
    color: '#2196F3',
    fontWeight: '500'
  },
  emptyState: {
    padding: 50,
    alignItems: 'center'
  },
  emptyText: {
    fontSize: 16,
    color: '#999'
  }
});
