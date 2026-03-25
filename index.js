/**
 * @format
 */

import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import App from './App';
import { name as appName } from './app.json';

// Must be registered outside of any component - handles background notifications
try {
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('[FCM] Background message:', remoteMessage);
  });
} catch (e) {
  console.log('[FCM] Firebase not configured yet');
}

AppRegistry.registerComponent(appName, () => App);
