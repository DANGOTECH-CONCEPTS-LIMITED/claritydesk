/**
 * Error Card Component
 * Displays error messages in a card format
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Typography } from './Typography';

interface ErrorCardProps {
  message: string;
  onDismiss?: () => void;
  visible?: boolean;
}

export const ErrorCard: React.FC<ErrorCardProps> = ({
  message,
  onDismiss,
  visible = true,
}) => {
  if (!visible || !message) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Typography variant="p" color="#C62828" fontWeight="500" style={styles.message}>{message}</Typography>
        {onDismiss && (
          <TouchableOpacity onPress={onDismiss} style={styles.dismissButton}>
            <Typography variant="h3" color="#C62828">✕</Typography>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
    marginBottom: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  message: {
    flex: 1,
  },
  dismissButton: {
    marginLeft: 8,
    padding: 4,
  },
});
