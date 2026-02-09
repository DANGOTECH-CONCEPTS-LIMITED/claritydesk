/**
 * Notification Drawer Component
 * Slides in from the RIGHT side (notification icon side)
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from './Typography';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

const DRAWER_WIDTH = 320;

export interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

interface NotificationDrawerProps {
  visible: boolean;
  onClose: () => void;
  notifications?: Notification[];
  onMarkAllRead: () => void;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'New Fact-check published',
    description: 'Voter registration deadline in 5 days',
    time: '2 hours ago',
    read: false,
  },
  {
    id: '2',
    title: 'Election update',
    description: 'Voter registration deadline in 5 days',
    time: '5 hours ago',
    read: false,
  },
  {
    id: '3',
    title: 'New explainer available',
    description: 'Voter registration deadline in 5 days',
    time: '1 day ago',
    read: true,
  },
];

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  visible,
  onClose,
  notifications = MOCK_NOTIFICATIONS,
  onMarkAllRead,
}) => {
  const { colors: themeColors } = useTheme();
  const slideAnim = useRef(new Animated.Value(DRAWER_WIDTH)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: DRAWER_WIDTH,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slideAnim, overlayAnim]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: DRAWER_WIDTH,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(overlayAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Overlay */}
        <Animated.View
          style={[styles.overlay, { opacity: overlayAnim }]}
        >
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={handleClose}
          />
        </Animated.View>

        {/* Drawer - slides from RIGHT */}
        <Animated.View
          style={[
            styles.drawer,
            { backgroundColor: themeColors.background.primary, transform: [{ translateX: slideAnim }] },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Icon name="notifications-outline" size={22} color={themeColors.text.primary} />
              <Typography variant="h3" color={themeColors.text.primary} style={styles.headerTitle}>
                Notifications
              </Typography>
            </View>
            <TouchableOpacity onPress={handleClose} activeOpacity={0.7}>
              <Icon name="close" size={24} color={themeColors.text.primary} />
            </TouchableOpacity>
          </View>

          {/* Mark all as read */}
          <TouchableOpacity
            style={styles.markAllButton}
            onPress={onMarkAllRead}
            activeOpacity={0.7}
          >
            <Typography variant="p" color={Colors.accent} style={styles.markAllText}>
              Mark all as read
            </Typography>
          </TouchableOpacity>

          {/* Notification List */}
          <ScrollView
            style={styles.list}
            showsVerticalScrollIndicator={false}
          >
            {notifications.map(notification => (
              <View key={notification.id} style={[styles.notificationItem, { borderTopColor: themeColors.background.tertiary }]}>
                <View style={styles.notificationContent}>
                  {!notification.read && <View style={styles.unreadDot} />}
                  <View style={styles.textContent}>
                    <Typography
                      variant="p"
                      color={themeColors.text.primary}
                      fontWeight={notification.read ? 'normal' : 'bold'}
                      style={styles.notificationTitle}
                    >
                      {notification.title}
                    </Typography>
                    <Typography variant="span" color={themeColors.text.secondary}>
                      {notification.description}
                    </Typography>
                    <Typography variant="span" color={themeColors.text.muted} style={styles.timeText}>
                      {notification.time}
                    </Typography>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  drawer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: Colors.white,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  markAllButton: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  markAllText: {
    fontSize: 14,
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
  },
  notificationItem: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.background.tertiary,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.accent,
    marginTop: 4,
    marginRight: 10,
  },
  textContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 14,
    marginBottom: 2,
  },
  timeText: {
    marginTop: 4,
    fontSize: 11,
  },
});
