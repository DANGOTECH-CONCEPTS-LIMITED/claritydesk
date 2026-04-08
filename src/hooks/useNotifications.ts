import { useState, useEffect, useCallback, useRef } from 'react';
import { notificationService } from '../services/NotificationService';
import type { Notification } from '../components/NotificationDrawer';

export type NotificationTapData = {
  type: string;
  postId?: string;
  url?: string;
};

export function useNotifications(onNotificationTapped?: (data: NotificationTapData) => void) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  // Always call the latest version of the callback without stale closures
  const onTappedRef = useRef(onNotificationTapped);
  onTappedRef.current = onNotificationTapped;

  const loadNotifications = useCallback(async () => {
    const stored = await notificationService.getStoredNotifications();
    setNotifications(stored);
  }, []);

  useEffect(() => {
    loadNotifications();

    let unsubscribeMessage: (() => void) | undefined;
    let unsubscribeTokenRefresh: (() => void) | undefined;

    const setup = async () => {
      try {
        const messaging = (await import('@react-native-firebase/messaging')).default;
        await notificationService.requestPermission();

        const token = await notificationService.getToken();
        if (token) {
          await notificationService.registerWithBackend(token);
        }

        // Re-register whenever FCM issues a new token
        unsubscribeTokenRefresh = messaging().onTokenRefresh(async newToken => {
          console.log('[FCM] Token refreshed');
          await notificationService.clearRegisteredToken();
          await notificationService.registerWithBackend(newToken);
        });

        unsubscribeMessage = messaging().onMessage(async remoteMessage => {
          const notification = notificationService.fromRemoteMessage(remoteMessage);
          await notificationService.saveNotification(notification);
          setNotifications(prev => [notification, ...prev]);
        });

        messaging().onNotificationOpenedApp(async remoteMessage => {
          const notification = notificationService.fromRemoteMessage(remoteMessage);
          await notificationService.saveNotification(notification);
          await loadNotifications();
          const type = remoteMessage.data?.type as string | undefined;
          if (type && onTappedRef.current) {
            onTappedRef.current({
              type,
              postId: remoteMessage.data?.postId as string | undefined,
              url: remoteMessage.data?.url as string | undefined,
            });
          }
        });

        const initial = await messaging().getInitialNotification();
        if (initial) {
          const notification = notificationService.fromRemoteMessage(initial);
          await notificationService.saveNotification(notification);
          await loadNotifications();
          const type = initial.data?.type as string | undefined;
          if (type && onTappedRef.current) {
            onTappedRef.current({
              type,
              postId: initial.data?.postId as string | undefined,
              url: initial.data?.url as string | undefined,
            });
          }
        }
      } catch (e) {
        console.log('[Notifications] Firebase not configured yet:', e);
      }
    };

    setup();

    return () => {
      if (unsubscribeMessage) { unsubscribeMessage(); }
      if (unsubscribeTokenRefresh) { unsubscribeTokenRefresh(); }
    };
  }, [loadNotifications]);

  const markAllRead = useCallback(async () => {
    await notificationService.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return { notifications, markAllRead, unreadCount };
}
