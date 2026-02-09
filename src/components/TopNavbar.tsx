/**
 * Top Navigation Bar Component
 * Displays menu icon, SVG logo with brand name, and notification icon
 */

import React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import Logo from '../assets/removebg-preview.svg';

interface TopNavbarProps {
  onMenuPress: () => void;
  onNotificationPress: () => void;
  notificationCount?: number;
  style?: ViewStyle;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  onMenuPress,
  onNotificationPress,
  notificationCount = 0,
  style,
}) => {
  const { darkMode, colors: themeColors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background.primary }, style]}>
      <StatusBar
        barStyle={darkMode ? 'light-content' : 'dark-content'}
        backgroundColor={themeColors.background.primary}
      />

      {/* Menu Icon */}
      <TouchableOpacity
        style={styles.iconButton}
        onPress={onMenuPress}
        activeOpacity={0.7}
      >
        <Icon name="menu" size={28} color={themeColors.text.primary} />
      </TouchableOpacity>

      {/* Logo */}
      <View style={styles.logoContainer}>
        <Logo width={44} height={44} />
        <Text style={[styles.logoText, { color: themeColors.text.primary }]}>THE CLARITYDESK</Text>
      </View>

      {/* Notification Icon */}
      <TouchableOpacity
        style={styles.iconButton}
        onPress={onNotificationPress}
        activeOpacity={0.7}
      >
        <Icon name="notifications-outline" size={26} color={themeColors.text.primary} />
        {notificationCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {notificationCount > 99 ? '99+' : notificationCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  iconButton: {
    padding: 8,
    position: 'relative',
  },
  logoContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: Colors.primary,
    letterSpacing: 1.5,
    marginTop: 2,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: Colors.accent,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
});
