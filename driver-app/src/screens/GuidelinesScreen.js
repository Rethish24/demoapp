import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image
} from 'react-native';

export default function GuidelinesScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Emergency Vehicle Guidelines</Text>
        <Text style={styles.headerSubtitle}>Every Second Counts - Help Save Lives</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🚨 When You Hear a Siren</Text>
        <View style={styles.guidelineBox}>
          <Text style={styles.guidelineText}>
            • Remain calm and check your mirrors
          </Text>
          <Text style={styles.guidelineText}>
            • Identify the direction of the emergency vehicle
          </Text>
          <Text style={styles.guidelineText}>
            • Signal your intention to pull over
          </Text>
          <Text style={styles.guidelineText}>
            • Move to the RIGHT side of the road
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>✅ DO's</Text>
        <View style={styles.doBox}>
          <Text style={styles.doText}>✓ Pull over to the right side</Text>
          <Text style={styles.doText}>✓ Stop completely if necessary</Text>
          <Text style={styles.doText}>✓ Wait for the emergency vehicle to pass</Text>
          <Text style={styles.doText}>✓ Check before resuming driving</Text>
          <Text style={styles.doText}>✓ Stay alert for more emergency vehicles</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>❌ DON'Ts</Text>
        <View style={styles.dontBox}>
          <Text style={styles.dontText}>✗ Don't stop in an intersection</Text>
          <Text style={styles.dontText}>✗ Don't pull to the left side</Text>
          <Text style={styles.dontText}>✗ Don't speed up or race the ambulance</Text>
          <Text style={styles.dontText}>✗ Don't block crosswalks</Text>
          <Text style={styles.dontText}>✗ Don't follow the emergency vehicle</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📍 Special Situations</Text>
        
        <View style={styles.situationCard}>
          <Text style={styles.situationTitle}>At an Intersection</Text>
          <Text style={styles.situationText}>
            Do NOT stop in the middle. Clear the intersection first, then pull over to the right.
          </Text>
        </View>

        <View style={styles.situationCard}>
          <Text style={styles.situationTitle}>On a Highway</Text>
          <Text style={styles.situationText}>
            Move to the right lane and reduce speed. If shoulders are wide enough, pull onto the shoulder.
          </Text>
        </View>

        <View style={styles.situationCard}>
          <Text style={styles.situationTitle}>One-Way Street</Text>
          <Text style={styles.situationText}>
            Pull to the nearest side (right or left) to create a clear path down the middle.
          </Text>
        </View>

        <View style={styles.situationCard}>
          <Text style={styles.situationTitle}>In Heavy Traffic</Text>
          <Text style={styles.situationText}>
            Move as far to the right as safely possible. Even small adjustments help create space.
          </Text>
        </View>
      </View>

      <View style={styles.impactSection}>
        <Text style={styles.impactTitle}>Your Impact Matters</Text>
        <Text style={styles.impactText}>
          Every second saved can make the difference between life and death. 
          By following these guidelines, you're helping emergency services reach 
          those in need faster.
        </Text>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>4-6 minutes</Text>
          <Text style={styles.statLabel}>Critical time window for cardiac arrest</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>60 seconds</Text>
          <Text style={styles.statLabel}>Average time saved when drivers cooperate</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Thank you for being a responsible driver and helping save lives! 🙏
        </Text>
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
    backgroundColor: '#FF9800',
    padding: 30,
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center'
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    marginTop: 8,
    opacity: 0.9
  },
  section: {
    margin: 20,
    marginBottom: 10
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15
  },
  guidelineBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  guidelineText: {
    fontSize: 15,
    color: '#333',
    marginBottom: 10,
    lineHeight: 22
  },
  doBox: {
    backgroundColor: '#E8F5E9',
    padding: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#4CAF50'
  },
  doText: {
    fontSize: 15,
    color: '#2E7D32',
    marginBottom: 10,
    lineHeight: 22
  },
  dontBox: {
    backgroundColor: '#FFEBEE',
    padding: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#F44336'
  },
  dontText: {
    fontSize: 15,
    color: '#C62828',
    marginBottom: 10,
    lineHeight: 22
  },
  situationCard: {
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
  situationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9800',
    marginBottom: 8
  },
  situationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20
  },
  impactSection: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  impactTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center'
  },
  impactText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 20
  },
  statBox: {
    alignItems: 'center',
    marginBottom: 15
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF9800',
    marginBottom: 5
  },
  statLabel: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center'
  },
  footer: {
    backgroundColor: '#4CAF50',
    padding: 20,
    margin: 20,
    marginTop: 10,
    marginBottom: 40,
    borderRadius: 10,
    alignItems: 'center'
  },
  footerText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 24
  }
});
