import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import * as Device from 'expo-device';

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const NotificationService = {
  // Register for push notifications
  registerForPushNotifications: async () => {
    if (Platform.OS === 'web') return;

    let token;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        return;
      }
      
      try {
        const tokenData = await Notifications.getExpoPushTokenAsync();
        token = tokenData.data;
      } catch (e) {
        console.log(e);
      }
    }

    return token;
  },

  registerTokenWithBackend: async (token: string) => {
    // Placeholder for backend registration
    // console.log('Registering push token:', token);
  },

  unregisterTokenFromBackend: async (token: string) => {
    // Placeholder for backend unregistration
    // console.log('Unregistering push token:', token);
  },

  // Add listeners
  addNotificationReceivedListener: (callback: (notification: Notifications.Notification) => void) => {
    if (Platform.OS === 'web') {
      return { remove: () => {} };
    }
    return Notifications.addNotificationReceivedListener(callback);
  },

  // Map our service method to the correct Expo method
  addNotificationResponseListener: (callback: (response: Notifications.NotificationResponse) => void) => {
    if (Platform.OS === 'web') {
      return { remove: () => {} };
    }
    // Correct Expo method is addNotificationResponseReceivedListener
    return Notifications.addNotificationResponseReceivedListener(callback);
  },
};
