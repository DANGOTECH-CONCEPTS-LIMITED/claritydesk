/**
 * Offline Banner Component
 * Displays a banner when there's no internet connection
 * Shows different messages based on whether cached data is available
 * Non-blocking: allows full interaction with the app while visible
 */

import React from 'react';
import {
  View,
  StyleSheet,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from './Typography';
import { Colors } from '../utils/colors';

interface OfflineModalProps {
  visible: boolean;
  hasCache?: boolean;
  cacheAge?: number; // in minutes
}

export const OfflineModal: React.FC<OfflineModalProps> = ({ 
  visible, 
  hasCache = false,
  cacheAge,
}) => {
  const getMessage = () => {
    if (hasCache) {
      if (cacheAge !== undefined) {
        const hours = Math.floor(cacheAge / 60);
        const minutes = cacheAge % 60;
        const timeAgo = hours > 0 
          ? `${hours}h ${minutes}m ago` 
          : `${minutes}m ago`;
        return `Offline - Showing cached data (${timeAgo})`;
      }
      return 'Offline - Showing cached data';
    }
    return 'No Internet Connection';
  };

  const getIcon = () => {
    return hasCache ? 'cloud-done-outline' : 'cloud-offline';
  };

  const getBannerColor = () => {
    return hasCache ? Colors.status.warning : Colors.status.error;
  };

  if (!visible) return null;

  return (
    <View style={styles.container} pointerEvents="box-none">
      <View style={[styles.banner, { backgroundColor: getBannerColor() }]} pointerEvents="none">
        <Icon name={getIcon()} size={20} color={Colors.white} />
        <Typography variant="p" color={Colors.white} style={styles.text}>
          {getMessage()}
        </Typography>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 999,
  },
  banner: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  text: {
    flex: 1,
  },
});
