import { useState, useEffect, useCallback } from 'react';
import { notificationService } from '../services/NotificationService';
import type { Notification } from '../components/NotificationDrawer';

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const loadNotifications = useCallback(async () => {
    const stored = await notificationService.getStoredNotifications();
    setNotifications(stored);
  }, []);

  useEffect(() => {
    loadNotifications();

    let unsubscribe: (() => void) | undefined;

    const setup = async () => {
      try {
        const messaging = (await import('@react-native-firebase/messaging')).default;
        await notificationService.requestPermission();
        await notificationService.getToken();

        unsubscribe = messaging().onMessage(async remoteMessage => {
          const notification = notificationService.fromRemoteMessage(remoteMessage);
          await notificationService.saveNotification(notification);
          setNotifications(prev => [notification, ...prev]);
        });

        messaging().onNotificationOpenedApp(async remoteMessage => {
          const notification = notificationService.fromRemoteMessage(remoteMessage);
          await notificationService.saveNotification(notification);
          await loadNotifications();
        });

        const initial = await messaging().getInitialNotification();
        if (initial) {
          const notification = notificationService.fromRemoteMessage(initial);
          await notificationService.saveNotification(notification);
          await loadNotifications();
        }
      } catch (e) {
        console.log('[Notifications] Firebase not configured yet:', e);
      }
    };

    setup();

    return () => {
      if (unsubscribe) {unsubscribe();}
    };
  }, [loadNotifications]);

  const markAllRead = useCallback(async () => {
    await notificationService.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return { notifications, markAllRead, unreadCount };
}
