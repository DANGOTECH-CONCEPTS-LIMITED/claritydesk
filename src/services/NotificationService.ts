import { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Notification } from '../components/NotificationDrawer';

const NOTIFICATIONS_KEY = 'claritydesk_notifications';

const getMessaging = async () => {
  const mod = await import('@react-native-firebase/messaging');
  return mod.default;
};

class NotificationService {
  async requestPermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        const messaging = await getMessaging();
        const authStatus = await messaging().requestPermission();
        return (
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL
        );
      }
      return true;
    } catch {
      return false;
    }
  }

  async getToken(): Promise<string | null> {
    try {
      const messaging = await getMessaging();
      const token = await messaging().getToken();
      console.log('[FCM] Device token:', token);
      return token;
    } catch (error) {
      console.log('[FCM] Failed to get token (Firebase not configured yet):', error);
      return null;
    }
  }

  async getStoredNotifications(): Promise<Notification[]> {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  async saveNotification(notification: Notification): Promise<void> {
    const existing = await this.getStoredNotifications();
    const updated = [notification, ...existing].slice(0, 50);
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  }

  async markAllRead(): Promise<void> {
    const notifications = await this.getStoredNotifications();
    const updated = notifications.map(n => ({ ...n, read: true }));
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  }

  formatTimeAgo(timestamp: number): string {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 60) {return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;}
    if (hours < 24) {return `${hours} hour${hours !== 1 ? 's' : ''} ago`;}
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  }

  fromRemoteMessage(
    message: FirebaseMessagingTypes.RemoteMessage,
  ): Notification {
    return {
      id: message.messageId || String(Date.now()),
      title: message.notification?.title || 'ClarityDesk',
      description: message.notification?.body || '',
      time: this.formatTimeAgo(Date.now()),
      read: false,
    };
  }
}

export const notificationService = new NotificationService();
