/**
 * Reusable horizontal filter chips component
 * Used across views for category filtering (Fact-Checks, Explainers, etc.)
 */

import React from 'react';
import {
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  View,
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
  const renderItem = ({ item }: { item: string }) => {
    const isActive = item === activeFilter;
    return (
      <TouchableOpacity
        style={[styles.chip, isActive && styles.chipActive]}
        onPress={() => onFilterPress(item)}
        activeOpacity={0.7}
      >
        <Typography
          variant="span"
          color={isActive ? Colors.white : Colors.primary}
          style={styles.chipText}
        >
          {item}
        </Typography>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={filters}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      style={[styles.scroll, style]}
      keyExtractor={item => item}
      renderItem={renderItem}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
};

const styles = StyleSheet.create({
  scroll: {
    marginBottom: 16,
  },
  container: {
    paddingHorizontal: 16,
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
  separator: {
    width: 8,
  },
});
