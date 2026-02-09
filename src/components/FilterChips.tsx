/**
 * Reusable horizontal filter chips component
 * Used across views for category filtering (Fact-Checks, Explainers, etc.)
 */

import React from 'react';
import {
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Typography } from './Typography';
import { Colors } from '../utils/colors';

interface FilterChipsProps {
  filters: string[];
  activeFilter: string;
  onFilterPress: (filter: string) => void;
  style?: ViewStyle;
}

export const FilterChips: React.FC<FilterChipsProps> = ({
  filters,
  activeFilter,
  onFilterPress,
  style,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      style={[styles.scroll, style]}
      nestedScrollEnabled={true}
    >
      {filters.map(filter => {
        const isActive = filter === activeFilter;
        return (
          <TouchableOpacity
            key={filter}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onFilterPress(filter)}
            activeOpacity={0.7}
          >
            <Typography
              variant="span"
              color={isActive ? Colors.white : Colors.primary}
              style={styles.chipText}
            >
              {filter}
            </Typography>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    marginBottom: 16,
  },
  container: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#CCCCCC',
    backgroundColor: Colors.background.secondary,
  },
  chipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
    borderWidth: 0,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
