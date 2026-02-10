/**
 * WordPress Page View Component
 * Displays content from a WordPress page
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { useTheme } from '../utils/ThemeContext';
import { useWordPressPage } from '../hooks';

interface WordPressPageViewProps {
  pageId?: number;
  apiUrl?: string;
  onBack: () => void;
}

export const WordPressPageView: React.FC<WordPressPageViewProps> = ({
  pageId,
  apiUrl = 'https://your-wordpress-site.com', // TODO: Update this URL
  onBack,
}) => {
  const { colors } = useTheme();
  const { data, actions } = useWordPressPage({ onBack });

  React.useEffect(() => {
    if (pageId) {
      actions.loadPage(apiUrl, pageId);
    }
  }, [pageId, apiUrl]);

  const { page, loading, error } = data;

  if (loading) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Typography variant="p" color={colors.text.primary} style={styles.loadingText}>
          Loading page...
        </Typography>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: colors.background.primary }]}>
        <TouchableOpacity onPress={actions.onBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text.primary}>
          Error
        </Typography>
        <Typography variant="p" color={colors.text.muted} style={styles.errorText}>
          {error}
        </Typography>
      </View>
    );
  }

  if (!page) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: colors.background.primary }]}>
        <TouchableOpacity onPress={actions.onBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text.primary}>
          Page Not Found
        </Typography>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background.primary }]}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity onPress={actions.onBack} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color={colors.text.primary} />
      </TouchableOpacity>
      <Typography variant="h1" color={colors.text.primary} style={styles.title}>
        {page.title?.rendered || 'Untitled Page'}
      </Typography>
      <Typography
        variant="p"
        color={colors.text.primary}
        style={styles.contentText}
      >
        {/* Note: In a real app, you'd use a proper HTML renderer like react-native-render-html */}
        {page.content?.rendered?.replace(/<[^>]*>/g, '') || 'No content available.'} {/* Basic HTML stripping for demo */}
      </Typography>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: 16,
    marginBottom: 16,
  },
  loadingText: {
    marginTop: 16,
  },
  errorText: {
    marginTop: 8,
    textAlign: 'center',
  },
  content: {
    padding: 16,
  },
  title: {
    marginBottom: 16,
  },
  contentText: {
    lineHeight: 24,
  },
});