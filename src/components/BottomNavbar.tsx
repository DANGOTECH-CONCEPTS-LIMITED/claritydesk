/**
 * Bottom Navigation Bar Component
 * Displays navigation tabs with icons and labels (labels only visible for active tab)
 */

import React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

export type TabName = 'home' | 'documents' | 'elections' | 'settings';

interface Tab {
  name: TabName;
  label: string;
  icon: string;
  activeIcon: string;
}

interface BottomNavbarProps {
  activeTab: TabName;
  onTabPress: (tab: TabName) => void;
  style?: ViewStyle;
}

const TABS: Tab[] = [
  {
    name: 'home',
    label: 'Home',
    icon: 'home-outline',
    activeIcon: 'home',
  },
  {
    name: 'documents',
    label: 'Documents',
    icon: 'document-text-outline',
    activeIcon: 'document-text',
  },
  {
    name: 'elections',
    label: 'Elections',
    icon: 'checkbox-outline',
    activeIcon: 'checkbox',
  },
  {
    name: 'settings',
    label: 'Settings',
    icon: 'settings-outline',
    activeIcon: 'settings',
  },
];

export const BottomNavbar: React.FC<BottomNavbarProps> = ({
  activeTab,
  onTabPress,
  style,
}) => {
  const { colors: themeColors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background.primary, borderTopColor: themeColors.background.tertiary }, style]}>
      {TABS.map(tab => {
        const isActive = activeTab === tab.name;
        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tab}
            onPress={() => onTabPress(tab.name)}
            activeOpacity={0.7}
          >
            <View style={styles.tabContent}>
              <Icon
                name={isActive ? tab.activeIcon : tab.icon}
                size={24}
                color={isActive ? Colors.accent : themeColors.text.primary}
              />
              <Text style={[styles.label, { color: themeColors.text.primary }, isActive && styles.labelActive]}>
                {tab.label}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.background.tertiary,
    paddingVertical: 8,
    paddingBottom: 12,
    elevation: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.primary,
  },
  labelActive: {
    color: Colors.accent,
    fontWeight: '600',
  },
});
