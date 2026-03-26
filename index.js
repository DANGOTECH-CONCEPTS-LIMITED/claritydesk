/**
 * @format
 */

import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from './App';
import { name as appName } from './app.json';

const NOTIFICATIONS_KEY = 'claritydesk_notifications';

// Must be registered outside of any component - handles background/quit-state notifications
try {
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('[FCM] Background message:', remoteMessage);

    const notification = {
      id: remoteMessage.messageId || String(Date.now()),
      title: remoteMessage.notification?.title || 'ClarityDesk',
      description: remoteMessage.notification?.body || '',
      time: 'just now',
      read: false,
    };

    try {
      const stored = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
      const existing = stored ? JSON.parse(stored) : [];
      const updated = [notification, ...existing].slice(0, 50);
      await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('[FCM] Failed to save background notification:', e);
    }
  });
} catch (e) {
  console.log('[FCM] Firebase not configured yet');
}

AppRegistry.registerComponent(appName, () => App);
