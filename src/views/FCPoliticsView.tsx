/**
 * FC Politics View Component
 */

import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchModal } from '../components/SearchModal';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

interface FCPoiliticsViewProps {
  onBack: () => void;
}

export const FCPoiliticsView: React.FC<FCPoiliticsViewProps> = ({ onBack }) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);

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
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
  });

  return (
    <View style={dynamicStyles.container}>
      {/* Search Bar - Fixed */}
      <View style={styles.searchSection}>
        <TouchableOpacity
          style={dynamicStyles.searchContainer}
          onPress={() => setShowSearchModal(true)}
          activeOpacity={0.7}
        >
          <Icon name="search-outline" size={20} color={colors.text.muted} />
          <Typography variant="p" color={colors.text.muted} style={styles.searchPlaceholder}>
            Search articles...
          </Typography>
        </TouchableOpacity>
      </View>

      {/* Back - Fixed */}
      <View style={[styles.header, { backgroundColor: colors.background.primary }]}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backButton}>
          <Icon name="arrow-back" size={22} color={colors.text.primary} />
          <Typography variant="p" color={colors.text.primary} style={styles.backText}>
            Back
          </Typography>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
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

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />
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
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },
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
