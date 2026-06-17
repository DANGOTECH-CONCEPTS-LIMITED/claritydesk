/**
 * TagPills Component
 * Reusable horizontal row of tag pills with wrap support.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../utils/ThemeContext';

interface TagPillsProps {
  tags: string[];
}

export const TagPills: React.FC<TagPillsProps> = ({ tags }) => {
  const { colors } = useTheme();

  return (
    <View style={styles.tagsRow}>
      {tags.map(tag => (
        <View
          key={tag}
          style={[styles.tag, { backgroundColor: colors.background.tertiary }]}
        >
          <Typography variant="span" color={colors.text.primary} style={styles.tagText}>
            {tag}
          </Typography>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 5,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
