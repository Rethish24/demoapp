import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  ScrollView,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen({ navigation }) {
  const [settings, setSettings] = useState({
    soundAlerts: true,
    vibration: true,
    pushNotifications: true,
    locationTracking: true,
    autoAcknowledge: false
  });

  const toggleSetting = (key) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            navigation.replace('Login');
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Sound Alerts</Text>
            <Text style={styles.settingSubtitle}>Play sound when ambulance approaches</Text>
          </View>
          <Switch
            value={settings.soundAlerts}
            onValueChange={() => toggleSetting('soundAlerts')}
            trackColor={{ false: '#767577', true: '#FF9800' }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Vibration</Text>
            <Text style={styles.settingSubtitle}>Vibrate on emergency alerts</Text>
          </View>
          <Switch
            value={settings.vibration}
            onValueChange={() => toggleSetting('vibration')}
            trackColor={{ false: '#767577', true: '#FF9800' }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Push Notifications</Text>
            <Text style={styles.settingSubtitle}>Receive push notifications</Text>
          </View>
          <Switch
            value={settings.pushNotifications}
            onValueChange={() => toggleSetting('pushNotifications')}
            trackColor={{ false: '#767577', true: '#FF9800' }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Location Tracking</Text>
            <Text style={styles.settingSubtitle}>
              Share location to receive proximity alerts
            </Text>
          </View>
          <Switch
            value={settings.locationTracking}
            onValueChange={() => toggleSetting('locationTracking')}
            trackColor={{ false: '#767577', true: '#FF9800' }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Auto Acknowledge</Text>
            <Text style={styles.settingSubtitle}>
              Automatically acknowledge alerts
            </Text>
          </View>
          <Switch
            value={settings.autoAcknowledge}
            onValueChange={() => toggleSetting('autoAcknowledge')}
            trackColor={{ false: '#767577', true: '#FF9800' }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        
        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuText}>App Version</Text>
          <Text style={styles.menuValue}>1.0.0</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuText}>Privacy Policy</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuText}>Terms of Service</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuText}>Contact Support</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 20,
    paddingVertical: 10
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
    paddingHorizontal: 20,
    paddingVertical: 10,
    textTransform: 'uppercase'
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  settingInfo: {
    flex: 1,
    marginRight: 15
  },
  settingTitle: {
    fontSize: 16,
    color: '#333',
    marginBottom: 3
  },
  settingSubtitle: {
    fontSize: 13,
    color: '#999'
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  menuText: {
    fontSize: 16,
    color: '#333'
  },
  menuValue: {
    fontSize: 16,
    color: '#999'
  },
  logoutButton: {
    backgroundColor: '#FF5722',
    margin: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 40
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});
