import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { connectSocket } from '../services/socketService';

const { width, height } = Dimensions.get('window');

export default function RouteMapScreen({ route }) {
  const { emergencyId } = route.params || {};
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);

  useEffect(() => {
    setupSocketListener();
    
    // Mock data for demo
    setCurrentLocation({
      latitude: 37.78825,
      longitude: -122.4324
    });
    setDestination({
      latitude: 37.79825,
      longitude: -122.4224
    });
    setRouteCoordinates([
      { latitude: 37.78825, longitude: -122.4324 },
      { latitude: 37.79325, longitude: -122.4274 },
      { latitude: 37.79825, longitude: -122.4224 }
    ]);
  }, []);

  const setupSocketListener = () => {
    const socket = connectSocket();
    
    socket.on('ambulance:location', (data) => {
      if (data.emergencyId === emergencyId) {
        setCurrentLocation({
          latitude: data.location[1],
          longitude: data.location[0]
        });
      }
    });
  };

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={{
          latitude: currentLocation?.latitude || 37.78825,
          longitude: currentLocation?.longitude || -122.4324,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
      >
        {currentLocation && (
          <Marker
            coordinate={currentLocation}
            title="Ambulance"
            description="Current Location"
            pinColor="red"
          />
        )}
        
        {destination && (
          <Marker
            coordinate={destination}
            title="Hospital"
            description="Destination"
            pinColor="blue"
          />
        )}

        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#FF0000"
            strokeWidth={4}
          />
        )}
      </MapView>

      <View style={styles.infoBar}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>ETA</Text>
          <Text style={styles.infoValue}>8 min</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Distance</Text>
          <Text style={styles.infoValue}>3.2 km</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Speed</Text>
          <Text style={styles.infoValue}>65 km/h</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  map: {
    width: width,
    height: height
  },
  infoBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5
  },
  infoItem: {
    alignItems: 'center'
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5
  },
  infoValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333'
  }
});
