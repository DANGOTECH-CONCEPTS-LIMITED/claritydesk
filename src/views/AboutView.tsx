/**
 * About View Component
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchModal } from '../components/SearchModal';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

const HORIZONTAL_PADDING = 16;

interface AboutViewProps {
  onBack: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onBack: _onBack }) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  // Dynamic styles based on theme
  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.white,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 8,
    },
    fab: {
      position: 'absolute',
      bottom: 16,
      right: 16,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: '#25D366',
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 6,
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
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

        {/* Title */}
        <Typography variant="h2" color={colors.text.primary} style={styles.title}>
          About Us
        </Typography>

        {/* Content */}
        <View style={styles.contentSection}>
          <Typography variant="p" color={colors.text.primary} style={styles.text}>
            The ClarityDesk is a leading fact-checking and media verification
            platform dedicated to promoting truth, accuracy, and accountability
            in public discourse.
          </Typography>

          <Typography variant="p" color={colors.text.primary} style={styles.text}>
            Our team of experienced journalists and researchers works tirelessly
            to verify claims, debunk misinformation, and provide context to help
            citizens make informed decisions.
          </Typography>

          <Typography variant="h3" color={colors.text.primary} style={styles.sectionTitle}>
            Our Mission
          </Typography>

          <Typography variant="p" color={colors.text.primary} style={styles.text}>
            To combat misinformation and promote media literacy through rigorous
            fact-checking, data journalism, and public education.
          </Typography>
        </View>
      </ScrollView>

      {/* WhatsApp FAB */}
      <TouchableOpacity style={dynamicStyles.fab} onPress={openWhatsApp} activeOpacity={0.8}>
        <Icon name="logo-whatsapp" size={28} color={colors.white} />
      </TouchableOpacity>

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
    paddingBottom: 80,
  },

  // Search
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 14,
    paddingBottom: 20,
  },

  // Title
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 24,
    paddingBottom: 16,
  },

  // Content
  contentSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  text: {
    fontSize: 17,
    lineHeight: 28,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 12,
  },
});
