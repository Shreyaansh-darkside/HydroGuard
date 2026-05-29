// src/utils/notifications.js
// Handles push notification setup and sending risk alerts

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

// Configure how notifications appear when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registerForNotifications() {
  // Notifications only work on real devices, not simulators
  if (!Device.isDevice) {
    console.log('Notifications require a physical device');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

export async function sendRiskAlert(riskScore, riskTitle) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `⚠️ HydroGuard Alert — ${riskTitle}`,
      body: riskScore >= 65
        ? 'HIGH hydroplaning risk detected! Reduce speed immediately.'
        : 'Moderate hydroplaning risk. Slow down and drive carefully.',
      sound: true,
    },
    trigger: null, // null = send immediately
  });
}
