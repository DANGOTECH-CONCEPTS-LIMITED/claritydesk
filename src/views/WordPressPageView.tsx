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
  Linking,
  useWindowDimensions,
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { useTheme } from '../utils/ThemeContext';
import { useWordPressPage } from '../hooks';
import { Colors } from '../utils/colors';

interface WordPressPageViewProps {
  pageId?: number;
  pagePath?: string;
  apiUrl?: string;
  onBack: () => void;
}

export const WordPressPageView: React.FC<WordPressPageViewProps> = ({
  pageId,
  pagePath,
  apiUrl = 'https://claritydesk.org',
  onBack,
}) => {
  const { colors } = useTheme();
  const { data, actions, isOffline } = useWordPressPage({ onBack });
  const { width } = useWindowDimensions();

  React.useEffect(() => {
    if (pagePath) {
      actions.loadPageByPath(pagePath);
    } else if (pageId) {
      actions.loadPage(apiUrl, pageId);
    }
  }, [pageId, pagePath, apiUrl]);

  const { page, loading, error, isFromCache } = data;

  // Handle link presses
  const handleLinkPress = (event: any, href: string) => {
    if (href) {
      Linking.openURL(href).catch(err => {
        console.error('Failed to open link:', err);
      });
    }
  };

  // Custom styles for HTML content
  const tagsStyles = {
    body: {
      color: colors.text.primary,
      fontSize: 16,
      lineHeight: 24,
    },
    p: {
      marginBottom: 12,
      color: colors.text.primary,
    },
    h1: {
      fontSize: 28,
      fontWeight: '700',
      marginBottom: 16,
      marginTop: 20,
      color: colors.text.primary,
    },
    h2: {
      fontSize: 24,
      fontWeight: '700',
      marginBottom: 14,
      marginTop: 18,
      color: colors.text.primary,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600',
      marginBottom: 12,
      marginTop: 16,
      color: colors.text.primary,
    },
    h4: {
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 10,
      marginTop: 14,
      color: colors.text.primary,
    },
    a: {
      color: Colors.accent,
      textDecorationLine: 'underline',
    },
    img: {
      marginVertical: 12,
    },
    ul: {
      marginBottom: 12,
      paddingLeft: 20,
    },
    ol: {
      marginBottom: 12,
      paddingLeft: 20,
    },
    li: {
      marginBottom: 8,
      color: colors.text.primary,
    },
    strong: {
      fontWeight: '700',
    },
    em: {
      fontStyle: 'italic',
    },
    blockquote: {
      borderLeftWidth: 4,
      borderLeftColor: Colors.accent,
      paddingLeft: 16,
      marginVertical: 12,
      fontStyle: 'italic',
      color: colors.text.muted,
    },
  } as const;

  const classesStyles = {
    'wp-block-image': {
      marginVertical: 16,
      alignItems: 'center',
    },
    'wp-block-social-links': {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      marginVertical: 16,
    },
    'wp-social-link': {
      backgroundColor: Colors.accent,
      borderRadius: 24,
      padding: 8,
    },
  } as const;

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          styles.center,
          { backgroundColor: colors.background.primary },
        ]}
      >
        <ActivityIndicator size="large" color={colors.accent} />
        <Typography
          variant="p"
          color={colors.text.primary}
          style={styles.loadingText}
        >
          Loading page...
        </Typography>
      </View>
    );
  }

  if (error && !page) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: colors.background.primary },
        ]}
      >
        <TouchableOpacity onPress={actions.onBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.center}>
          {isOffline ? (
            <>
              <Icon
                name="cloud-offline-outline"
                size={64}
                color={colors.text.muted}
              />
              <Typography
                variant="h2"
                color={colors.text.primary}
                style={styles.errorTitle}
              >
                You're Offline
              </Typography>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.errorText}
              >
                No cached content available. Connect to the internet to load
                this page.
              </Typography>
            </>
          ) : (
            <>
              <Typography variant="h2" color={colors.text.primary}>
                Error
              </Typography>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.errorText}
              >
                {error}
              </Typography>
              <TouchableOpacity
                onPress={actions.refresh}
                style={styles.retryButton}
              >
                <Typography variant="p" color="#fff">
                  Retry
                </Typography>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  }

  if (!page) {
    return (
      <View
        style={[
          styles.container,
          styles.center,
          { backgroundColor: colors.background.primary },
        ]}
      >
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
    <View
      style={[styles.container, { backgroundColor: colors.background.primary }]}
    >
      {/* Offline / cached data banner */}
      {(isOffline || isFromCache) && (
        <View
          style={[
            styles.offlineBanner,
            { backgroundColor: isOffline ? '#E53E3E' : '#DD6B20' },
          ]}
        >
          <Icon
            name={isOffline ? 'cloud-offline-outline' : 'time-outline'}
            size={16}
            color="#fff"
          />
          <Typography
            variant="span"
            color="#fff"
            style={styles.offlineBannerText}
          >
            {isOffline
              ? 'Offline — showing cached data'
              : 'Showing cached data'}
          </Typography>
          {!isOffline && (
            <TouchableOpacity
              onPress={actions.refresh}
              style={styles.refreshButton}
            >
              <Icon name="refresh-outline" size={16} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      )}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        <TouchableOpacity onPress={actions.onBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Typography
          variant="h1"
          color={colors.text.primary}
          style={styles.title}
        >
          {page.title?.rendered || 'Untitled Page'}
        </Typography>

        {page.content?.rendered && (
          <RenderHtml
            contentWidth={width - 32}
            source={{ html: page.content.rendered }}
            tagsStyles={tagsStyles}
            classesStyles={classesStyles}
            defaultTextProps={{
              selectable: true,
            }}
            renderersProps={{
              a: {
                onPress: handleLinkPress,
              },
              img: {
                enableExperimentalPercentWidth: true,
              },
            }}
          />
        )}

        {!page.content?.rendered && (
          <Typography variant="p" color={colors.text.muted}>
            No content available.
          </Typography>
        )}
      </ScrollView>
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: 16,
    marginBottom: 8,
  },
  loadingText: {
    marginTop: 16,
  },
  errorTitle: {
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  retryButton: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  offlineBannerText: {
    flex: 1,
    fontSize: 13,
  },
  refreshButton: {
    padding: 4,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  title: {
    marginBottom: 20,
  },
});
