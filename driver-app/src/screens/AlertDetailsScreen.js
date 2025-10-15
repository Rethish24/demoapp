import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions
} from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';

const { width, height } = Dimensions.get('window');

export default function AlertDetailsScreen({ route, navigation }) {
  const { alert } = route.params || {};

  return (
    <ScrollView style={styles.container}>
      <View style={styles.alertHeader}>
        <Text style={styles.alertTitle}>🚨 Ambulance Alert</Text>
        <Text style={styles.alertPriority}>CRITICAL PRIORITY</Text>
      </View>

      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: alert?.location?.[1] || 37.78825,
            longitude: alert?.location?.[0] || -122.4324,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <Marker
            coordinate={{
              latitude: alert?.location?.[1] || 37.78825,
              longitude: alert?.location?.[0] || -122.4324
            }}
            title="Ambulance"
            pinColor="red"
          />
          
          <Circle
            center={{
              latitude: alert?.location?.[1] || 37.78825,
              longitude: alert?.location?.[0] || -122.4324
            }}
            radius={500}
            fillColor="rgba(255, 0, 0, 0.1)"
            strokeColor="rgba(255, 0, 0, 0.5)"
            strokeWidth={2}
          />
        </MapView>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Alert Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Direction:</Text>
          <Text style={styles.infoValue}>Approaching from your left</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Distance:</Text>
          <Text style={styles.infoValue}>~300 meters</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>ETA:</Text>
          <Text style={styles.infoValue}>30 seconds</Text>
        </View>
      </View>

      <View style={styles.instructionsCard}>
        <Text style={styles.instructionsTitle}>What to do:</Text>
        <View style={styles.instruction}>
          <Text style={styles.instructionNumber}>1</Text>
          <Text style={styles.instructionText}>
            Safely reduce speed and pull over to the RIGHT side of the road
          </Text>
        </View>
        <View style={styles.instruction}>
          <Text style={styles.instructionNumber}>2</Text>
          <Text style={styles.instructionText}>
            Come to a complete STOP if necessary
          </Text>
        </View>
        <View style={styles.instruction}>
          <Text style={styles.instructionNumber}>3</Text>
          <Text style={styles.instructionText}>
            Wait for the ambulance to pass completely
          </Text>
        </View>
        <View style={styles.instruction}>
          <Text style={styles.instructionNumber}>4</Text>
          <Text style={styles.instructionText}>
            Resume driving only when safe to do so
          </Text>
        </View>
      </View>

      <View style={styles.warningCard}>
        <Text style={styles.warningText}>
          ⚠️ Do NOT stop in the middle of an intersection. Proceed through it first, then pull over.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>Got It</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  alertHeader: {
    backgroundColor: '#FF0000',
    padding: 20,
    alignItems: 'center'
  },
  alertTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff'
  },
  alertPriority: {
    fontSize: 14,
    color: '#fff',
    marginTop: 5,
    opacity: 0.9
  },
  mapContainer: {
    height: 250,
    margin: 20,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  map: {
    width: '100%',
    height: '100%'
  },
  infoCard: {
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
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  infoLabel: {
    fontSize: 14,
    color: '#666'
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333'
  },
  instructionsCard: {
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
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15
  },
  instruction: {
    flexDirection: 'row',
    marginBottom: 15,
    alignItems: 'flex-start'
  },
  instructionNumber: {
    width: 30,
    height: 30,
    backgroundColor: '#FF9800',
    borderRadius: 15,
    textAlign: 'center',
    lineHeight: 30,
    color: '#fff',
    fontWeight: 'bold',
    marginRight: 15
  },
  instructionText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20
  },
  warningCard: {
    backgroundColor: '#FFF3CD',
    margin: 20,
    marginTop: 0,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFE69C'
  },
  warningText: {
    fontSize: 14,
    color: '#856404',
    textAlign: 'center'
  },
  backButton: {
    backgroundColor: '#4CAF50',
    margin: 20,
    marginTop: 0,
    marginBottom: 40,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});
