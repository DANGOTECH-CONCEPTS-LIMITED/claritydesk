/**
 * Tip of the Day Modal
 * Displays a helpful tip in a centered modal overlay.
 */

import React from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from './Typography';
import { Colors } from '../utils/colors';
import type { DailyTip } from '../types';

interface TipOfTheDayModalProps {
  visible: boolean;
  onClose: () => void;
  tip: DailyTip | null;
  loading?: boolean;
}

/**
 * Strip HTML tags from content
 */
const stripHtml = (html: string): string => {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\\/g, '')
    .trim();
};

export const TipOfTheDayModal: React.FC<TipOfTheDayModalProps> = ({
  visible,
  onClose,
  tip,
  loading = false,
}) => {
  const insets = useSafeAreaInsets();
  const displayTitle = tip?.title || 'Tip of the Day';
  const displayContent = tip?.content ? stripHtml(tip.content) : '';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.overlay, { paddingTop: insets.top + 10 }]}>
          <TouchableWithoutFeedback>
            <View style={styles.card}>
              {/* Close Button - top right */}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={onClose}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Icon name="close" size={30} color={Colors.white} />
              </TouchableOpacity>

              {/* Icon + Title Row */}
              <View style={styles.header}>
                <View style={styles.iconContainer}>
                  <Icon name="bulb-outline" size={24} color={Colors.white} />
                </View>
                <Typography variant="h3" color={Colors.white} style={styles.title}>
                  {displayTitle}
                </Typography>
              </View>

              {/* Tip Message */}
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={Colors.white} />
                </View>
              ) : (
                <Typography variant="p" color={Colors.white} style={styles.message}>
                  {displayContent}
                </Typography>
              )}

              {/* Got it Button */}
              <TouchableOpacity
                style={styles.button}
                onPress={onClose}
                activeOpacity={0.7}
                disabled={loading}
              >
                <Typography variant="p" color={Colors.accent} style={styles.buttonText}>
                  Got it
                </Typography>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  card: {
    width: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 10,
    elevation: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  closeButton: {
    alignSelf: 'flex-end',
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
  },
  message: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  button: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
