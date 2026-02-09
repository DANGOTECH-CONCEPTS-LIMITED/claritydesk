/**
 * FC Politics View Component
 */

import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

interface FCPoiliticsViewProps {
  onBack: () => void;
}

export const FCPoiliticsView: React.FC<FCPoiliticsViewProps> = ({ onBack }) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = React.useState('');

  // Dynamic styles based on theme
  const dynamicStyles = StyleSheet.create({
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.white,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 8,
    },
    searchInput: {
      flex: 1,
      marginLeft: 10,
      fontSize: 15,
      color: colors.text.primary,
      padding: 0,
    },
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
  });

  return (
    <View style={dynamicStyles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={dynamicStyles.searchContainer}>
            <Icon name="search-outline" size={20} color={colors.primary} />
            <TextInput
              style={dynamicStyles.searchInput}
              placeholder="Search"
              placeholderTextColor={colors.text.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backButton}>
            <Icon name="arrow-back" size={22} color={colors.text.primary} />
            <Typography variant="p" color={colors.text.primary} style={styles.backText}>
              Back
            </Typography>
          </TouchableOpacity>
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Typography variant="h3" color={colors.text.primary} style={styles.title}>
            FC POLITICS
          </Typography>
        </View>

        {/* Content */}
        <View style={styles.contentSection}>
          <Typography variant="p" color={colors.text.primary} style={styles.text}>
            Fact-checks related to political claims and statements.
          </Typography>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },
  // Search Bar
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 20,
  },
  // Header
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    fontSize: 15,
    fontWeight: '500',
  },
  titleSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  contentSection: {
    paddingHorizontal: 16,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
  },
});
