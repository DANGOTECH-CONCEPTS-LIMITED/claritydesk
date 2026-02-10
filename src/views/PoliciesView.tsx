/**
 * Policies View Component
 * Displays policies list with checkmarks
 */

import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchModal } from '../components/SearchModal';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

interface PoliciesViewProps {
  onBack: () => void;
}

const POLICIES = [
  { id: '1', title: 'Editorial Policy' },
  { id: '2', title: 'Privacy Policy' },
  { id: '3', title: 'Terms of Service' },
  { id: '4', title: 'Cookie Policy' },
  { id: '5', title: 'Community Guidelines' },
];

export const PoliciesView: React.FC<PoliciesViewProps> = ({ onBack }) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  
  const dividerColor = '#E0E0E0';

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      {/* Search Bar - Fixed */}
      <View style={styles.searchSection}>
        <TouchableOpacity
          style={[styles.searchContainer, { backgroundColor: colors.background.primary }]}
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
      <View style={[styles.header, { backgroundColor: colors.background.secondary }]}>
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
            POLICIES
          </Typography>
        </View>

        {/* Top Divider */}
        <View style={[styles.sectionDivider, { backgroundColor: dividerColor }]} />

        {/* Policy List Container - Light Gray Background */}
        <View style={styles.policyContainer}>
          {POLICIES.map((item, index) => (
            <React.Fragment key={item.id}>
              <TouchableOpacity
                style={styles.policyItem}
                onPress={() => {}}
                activeOpacity={0.7}
              >
                <View style={styles.policyLeft}>
                  <Icon name="checkmark-circle" size={22} color={Colors.accent} />
                  <Typography variant="p" color={colors.text.primary} style={styles.policyTitle}>
                    {item.title}
                  </Typography>
                </View>
                <Icon name="chevron-forward" size={20} color={colors.text.muted} />
              </TouchableOpacity>
              {index < POLICIES.length - 1 && (
                <View style={[styles.divider, { backgroundColor: dividerColor }]} />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* Bottom Divider */}
        <View style={[styles.sectionDivider, { backgroundColor: dividerColor }]} />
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
  container: {
    flex: 1,
  },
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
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
  // Policy Container - Light Gray Background
  policyContainer: {
    marginHorizontal: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    overflow: 'hidden',
  },
  policyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.white,
  },
  policyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  policyTitle: {
    flex: 1,
    marginLeft: 12,
  },
  divider: {
    height: 1,
  },
  sectionDivider: {
    height: 1,
    marginHorizontal: 16,
    marginBottom: 16,
  },
});
