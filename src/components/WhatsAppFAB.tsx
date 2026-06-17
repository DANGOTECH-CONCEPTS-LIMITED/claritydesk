import React from 'react';
import { Alert, StyleProp, TouchableOpacity, ViewStyle } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../utils/colors';
import { openWhatsAppChat } from '../utils/whatsapp';

interface WhatsAppFABProps {
  style: StyleProp<ViewStyle>;
  iconSize?: number;
  iconColor?: string;
  activeOpacity?: number;
  message?: string;
  phone?: string;
}

export const WhatsAppFAB: React.FC<WhatsAppFABProps> = ({
  style,
  iconSize = 28,
  iconColor = Colors.white,
  activeOpacity = 0.8,
  message,
  phone,
}) => {
  const handlePress = () => {
    openWhatsAppChat({ message, phone }).catch(() => {
      Alert.alert('Could not open WhatsApp', 'Please try again in a moment.');
    });
  };

  return (
    <TouchableOpacity
      style={style}
      onPress={handlePress}
      activeOpacity={activeOpacity}
    >
      <Icon name="logo-whatsapp" size={iconSize} color={iconColor} />
    </TouchableOpacity>
  );
};
