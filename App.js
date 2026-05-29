// App.js
// Root of the app — sets up navigation and global state

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { AppProvider } from './src/context/AppContext';
import { registerForNotifications } from './src/utils/notifications';
import { colors } from './src/utils/theme';

import DashboardScreen from './src/screens/DashboardScreen';
import RouteScreen from './src/screens/RouteScreen';
import VehiclesScreen from './src/screens/VehiclesScreen';
import FleetScreen from './src/screens/FleetScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

function TabIcon({ name, focused }) {
  return (
    <Ionicons
      name={focused ? name : `${name}-outline`}
      size={22}
      color={focused ? colors.accentLight : colors.textMuted}
    />
  );
}

export default function App() {
  useEffect(() => {
    // Ask for notification permission when app launches
    registerForNotifications();
  }, []);

  return (
    <AppProvider>
      <StatusBar style="light" />
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: colors.bg0,
              borderTopColor: colors.border,
              borderTopWidth: 0.5,
              height: 60,
              paddingBottom: 8,
            },
            tabBarActiveTintColor: colors.accentLight,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarLabelStyle: { fontSize: 11 },
          }}
        >
          <Tab.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{
              tabBarLabel: 'Drive',
              tabBarIcon: ({ focused }) => <TabIcon name="radio" focused={focused} />,
            }}
          />
          <Tab.Screen
            name="Route"
            component={RouteScreen}
            options={{
              tabBarLabel: 'Route',
              tabBarIcon: ({ focused }) => <TabIcon name="map" focused={focused} />,
            }}
          />
          <Tab.Screen
            name="Vehicles"
            component={VehiclesScreen}
            options={{
              tabBarLabel: 'Vehicles',
              tabBarIcon: ({ focused }) => <TabIcon name="car-sport" focused={focused} />,
            }}
          />
          <Tab.Screen
            name="Fleet"
            component={FleetScreen}
            options={{
              tabBarLabel: 'Fleet',
              tabBarIcon: ({ focused }) => <TabIcon name="layers" focused={focused} />,
            }}
          />
          <Tab.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              tabBarLabel: 'Settings',
              tabBarIcon: ({ focused }) => <TabIcon name="settings" focused={focused} />,
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}
