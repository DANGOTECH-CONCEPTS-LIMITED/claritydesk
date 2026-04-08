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
  TextStyle,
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
  notificationType?: string;
  postId?: string;
  url?: string;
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
  const cardBackground = React.useMemo(
    () =>
      themeColors === Colors ? '#F4F7FB' : themeColors.background.secondary,
    [themeColors],
  );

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
        <Animated.View style={[styles.overlay, { opacity: overlayAnim }]}>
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
            {
              backgroundColor: themeColors.background.primary,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Icon
                name="notifications-outline"
                size={22}
                color={themeColors.text.primary}
              />
              <Typography
                variant="h3"
                color={themeColors.text.primary}
                style={styles.headerTitle}
              >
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
            <Typography
              variant="p"
              color={Colors.accent}
              style={styles.markAllText}
            >
              Mark all as read
            </Typography>
          </TouchableOpacity>

          {/* Notification List */}
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {notifications.map(notification => {
              const descriptionStyle = StyleSheet.flatten([
                styles.notificationDescription,
                !notification.read ? styles.detailIndented : null,
              ]) as TextStyle;

              const timeStyle = StyleSheet.flatten([
                styles.timeText,
                !notification.read ? styles.detailIndented : null,
              ]) as TextStyle;

              return (
                <View
                  key={notification.id}
                  style={[
                    styles.notificationItem,
                    { backgroundColor: cardBackground },
                  ]}
                >
                  <View style={styles.notificationContent}>
                    <View style={styles.textContent}>
                      <View style={styles.titleRow}>
                        <View
                          style={[
                            styles.leadingIndicator,
                            notification.read
                              ? styles.leadingIndicatorHidden
                              : undefined,
                          ]}
                        >
                          {!notification.read && (
                            <View style={styles.unreadDot} />
                          )}
                        </View>
                        <Typography
                          variant="p"
                          color={themeColors.text.primary}
                          fontWeight="bold"
                          style={styles.notificationTitle}
                        >
                          {notification.title}
                        </Typography>
                      </View>
                      <Typography
                        variant="span"
                        color={themeColors.text.secondary}
                        style={descriptionStyle}
                      >
                        {notification.description}
                      </Typography>
                      <Typography
                        variant="span"
                        color={themeColors.text.muted}
                        style={timeStyle}
                      >
                        {notification.time}
                      </Typography>
                    </View>
                  </View>
                </View>
              );
            })}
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
  listContent: {
    paddingBottom: 40,
  },
  notificationItem: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    marginBottom: 16,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  leadingIndicator: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadingIndicatorHidden: {
    width: 0,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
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
  notificationDescription: {
    fontSize: 13,
    color: Colors.text.secondary,
  },
  detailIndented: {
    marginLeft: 20,
  },
});
