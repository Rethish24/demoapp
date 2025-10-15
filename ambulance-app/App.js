import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import EmergencyScreen from './src/screens/EmergencyScreen';
import RouteMapScreen from './src/screens/RouteMapScreen';
import PoliceCoordinationScreen from './src/screens/PoliceCoordinationScreen';

const Stack = createStackNavigator();

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      setIsAuthenticated(!!token);
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return null; // Show splash screen
  }

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName={isAuthenticated ? 'Home' : 'Login'}
        screenOptions={{
          headerStyle: { backgroundColor: '#FF0000' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' }
        }}
      >
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ title: 'Ambulance Operator' }}
        />
        <Stack.Screen 
          name="Emergency" 
          component={EmergencyScreen}
          options={{ title: 'Active Emergency' }}
        />
        <Stack.Screen 
          name="RouteMap" 
          component={RouteMapScreen}
          options={{ title: 'Route Navigation' }}
        />
        <Stack.Screen 
          name="PoliceCoordination" 
          component={PoliceCoordinationScreen}
          options={{ title: 'Police Coordination' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
