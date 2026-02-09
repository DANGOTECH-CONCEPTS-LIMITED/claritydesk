/**
 * About View Component
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { Colors } from '../utils/colors';

const HORIZONTAL_PADDING = 16;

interface AboutViewProps {
  onBack: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onBack: _onBack }) => {
  const [searchQuery, setSearchQuery] = React.useState('');

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Icon name="search-outline" size={20} color={Colors.primary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search articles..."
              placeholderTextColor={Colors.text.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Title */}
        <Typography variant="h2" color={Colors.primary} style={styles.title}>
          About Us
        </Typography>

        {/* Content */}
        <View style={styles.contentSection}>
          <Typography variant="p" color={Colors.primary} style={styles.text}>
            The ClarityDesk is a leading fact-checking and media verification
            platform dedicated to promoting truth, accuracy, and accountability
            in public discourse.
          </Typography>

          <Typography variant="p" color={Colors.primary} style={styles.text}>
            Our team of experienced journalists and researchers works tirelessly
            to verify claims, debunk misinformation, and provide context to help
            citizens make informed decisions.
          </Typography>

          <Typography variant="h3" color={Colors.primary} style={styles.sectionTitle}>
            Our Mission
          </Typography>

          <Typography variant="p" color={Colors.primary} style={styles.text}>
            To combat misinformation and promote media literacy through rigorous
            fact-checking, data journalism, and public education.
          </Typography>
        </View>
      </ScrollView>

      {/* WhatsApp FAB */}
      <TouchableOpacity style={styles.fab} onPress={openWhatsApp} activeOpacity={0.8}>
        <Icon name="logo-whatsapp" size={28} color={Colors.white} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 80,
  },

  // Search
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 14,
    paddingBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: Colors.text.primary,
    padding: 0,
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

  // FAB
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
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
