import { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { Platform, PermissionsAndroid } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Notification } from '../components/NotificationDrawer';
import { NOTIFICATION_ENDPOINTS } from '../config/notificationConfig';

const NOTIFICATIONS_KEY = 'claritydesk_notifications';
const REGISTERED_TOKEN_KEY = 'claritydesk_fcm_registered_token';
const NOTIFICATION_PREFS_KEY = 'claritydesk_notification_prefs';

export interface NotificationPrefs {
  pushEnabled: boolean;
  breakingNews: boolean;
  newFactChecks: boolean;
  electionUpdates: boolean;
}

const DEFAULT_PREFS: NotificationPrefs = {
  pushEnabled: true,
  breakingNews: true,
  newFactChecks: true,
  electionUpdates: true,
};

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

      // Android 13+ (API 33) requires a runtime permission request
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        return result === PermissionsAndroid.RESULTS.GRANTED;
      }

      // Android 12 and below: permission is granted automatically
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

  async registerWithBackend(token: string, prefs?: Partial<NotificationPrefs>): Promise<void> {
    try {
      // Avoid redundant registrations for the same token
      const lastRegistered = await AsyncStorage.getItem(REGISTERED_TOKEN_KEY);
      const currentPrefs = prefs ?? (await this.getPrefs());

      // Force re-register if prefs changed even if token is the same
      if (lastRegistered === token && !prefs) {
        return;
      }

      const response = await fetch(NOTIFICATION_ENDPOINTS.subscribe, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          platform: Platform.OS,
          subscribeBreakingNews: currentPrefs.breakingNews,
          subscribeFactChecks: currentPrefs.newFactChecks,
          subscribeElectionUpdates: currentPrefs.electionUpdates,
        }),
      });

      if (response.ok) {
        await AsyncStorage.setItem(REGISTERED_TOKEN_KEY, token);
        console.log('[FCM] Token registered with backend');
      } else {
        console.warn('[FCM] Backend registration failed:', response.status);
      }
    } catch (error) {
      console.error('[FCM] Failed to register token with backend:', error);
    }
  }

  async clearRegisteredToken(): Promise<void> {
    await AsyncStorage.removeItem(REGISTERED_TOKEN_KEY);
  }

  async getPrefs(): Promise<NotificationPrefs> {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATION_PREFS_KEY);
      return stored ? { ...DEFAULT_PREFS, ...JSON.parse(stored) } : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  }

  async savePrefs(prefs: NotificationPrefs): Promise<void> {
    await AsyncStorage.setItem(NOTIFICATION_PREFS_KEY, JSON.stringify(prefs));
  }

  async unregisterFromBackend(): Promise<void> {
    try {
      const messaging = await getMessaging();
      await messaging().deleteToken();
      await this.clearRegisteredToken();
      console.log('[FCM] Token deleted — unsubscribed from notifications');
    } catch (error) {
      console.warn('[FCM] Failed to delete token:', error);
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
      notificationType: message.data?.type as string | undefined,
      postId: message.data?.postId as string | undefined,
      url: message.data?.url as string | undefined,
    };
  }
}

export const notificationService = new NotificationService();
