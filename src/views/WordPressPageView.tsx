/**
 * WordPress Page View Component
 * Displays content from a WordPress page
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
  ScrollView,
  Image,
} from 'react-native';
import { WebView } from 'react-native-webview';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { useTheme } from '../utils/ThemeContext';
import { useWordPressPage } from '../hooks';
import { Colors } from '../utils/colors';
import { formatAuthors } from '../utils/graphqlUtils';

interface WordPressPageViewProps {
  pageId?: number;
  pagePath?: string;
  apiUrl?: string;
  onBack: () => void;
}

const buildHtmlContent = (
  content: string,
  isDark: boolean,
  textColor: string,
  bgColor: string,
  mutedColor: string,
) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=3.0" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 16px;
      line-height: 1.7;
      color: ${textColor};
      background-color: ${bgColor};
      padding: 0 16px 40px;
      word-wrap: break-word;
    }
    h1 { font-size: 26px; font-weight: 700; margin: 20px 0 12px; color: ${textColor}; }
    h2 { font-size: 22px; font-weight: 700; margin: 18px 0 10px; color: ${textColor}; }
    h3 { font-size: 18px; font-weight: 600; margin: 16px 0 8px; color: ${textColor}; }
    h4 { font-size: 16px; font-weight: 600; margin: 14px 0 6px; color: ${textColor}; }
    p { margin-bottom: 12px; color: ${textColor}; }
    strong, b { font-weight: 700; color: ${textColor}; }
    em, i { font-style: italic; }
    a { color: #3A86FF; text-decoration: underline; }
    img { max-width: 100%; height: auto; margin: 12px 0; border-radius: 4px; display: block; }
    ul, ol { margin-bottom: 12px; padding-left: 20px; }
    li { margin-bottom: 6px; color: ${textColor}; }
    blockquote {
      border-left: 4px solid #3A86FF;
      padding-left: 16px;
      margin: 12px 0;
      font-style: italic;
      color: ${mutedColor};
    }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; overflow-x: auto; display: block; }
    th, td { border: 1px solid ${
      isDark ? '#444' : '#ddd'
    }; padding: 8px 10px; text-align: left; color: ${textColor}; white-space: nowrap; }
    th { background-color: ${
      isDark ? '#2a2a2a' : '#f5f5f5'
    }; font-weight: 600; }
    canvas { max-width: 100%; }
    iframe { width: 100%; border: none; }
    figure { margin: 16px 0; }
    figcaption { font-size: 13px; color: ${mutedColor}; text-align: center; margin-top: 6px; }
    pre { background-color: ${
      isDark ? '#1e1e1e' : '#f4f4f4'
    }; padding: 12px; border-radius: 6px; overflow-x: auto; margin: 12px 0; }
    code { font-family: monospace; font-size: 14px; }
    hr { border: none; border-top: 1px solid ${
      isDark ? '#444' : '#eee'
    }; margin: 20px 0; }
    .wp-block-image { margin: 16px 0; text-align: center; }
    .wp-block-image img { border-radius: 8px; margin: 0 auto; }
    .wp-block-table { overflow-x: auto; }
    .aligncenter { display: block; margin: 0 auto; text-align: center; }
    .alignleft { float: left; margin-right: 16px; margin-bottom: 8px; }
    .alignright { float: right; margin-left: 16px; margin-bottom: 8px; }
    .wp-block-columns { display: flex; flex-wrap: wrap; gap: 16px; margin: 16px 0; }
    .wp-block-column { flex: 1; min-width: 200px; }
    .has-text-align-center { text-align: center; }
    .wp-block-separator { border: none; border-top: 1px solid ${
      isDark ? '#444' : '#eee'
    }; margin: 20px 0; }
  </style>
</head>
<body>
  ${content}
</body>
</html>`;

export const WordPressPageView: React.FC<WordPressPageViewProps> = ({
  pageId,
  pagePath,
  apiUrl = 'https://claritydesk.org',
  onBack,
}) => {
  const { colors, darkMode } = useTheme();
  const { data, actions, isOffline } = useWordPressPage({ onBack });
  const [authors, setAuthors] = useState<
    Array<{ name: string; avatarUrl?: string }>
  >([]);

  React.useEffect(() => {
    if (pagePath) {
      actions.loadPageByPath(pagePath);
    } else if (pageId) {
      actions.loadPage(apiUrl, pageId);
    }
  }, [pageId, pagePath, apiUrl]);

  // Extract and format authors when page changes
  React.useEffect(() => {
    const { page } = data;
    if (page) {
      const seen = new Set<string>();
      const merged: Array<{ name: string; avatarUrl?: string }> = [];

      // Add coauthors
      for (const a of page.coAuthors ?? []) {
        const key = (a?.name || '').toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          merged.push({
            name: a?.name || 'ClarityDesk',
            avatarUrl: a?.avatar?.url,
          });
        }
      }

      // Add main author
      if (page.author?.node) {
        const key = (page.author.node.name || '').toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          merged.push({
            name: page.author.node.name || 'ClarityDesk',
            avatarUrl: page.author.node.avatar?.url,
          });
        }
      }

      setAuthors(merged);
    }
  }, [data.page]);

  const { page, loading, error, isFromCache } = data;

  // Log the raw page response so we can inspect bold/chart HTML
  React.useEffect(() => {
    if (page) {
      console.log('[WordPressPageView] page loaded:', {
        id: page.id,
        slug: page.slug,
        title: page.title?.rendered,
        contentLength: page.content?.rendered?.length,
        contentPreview: page.content?.rendered?.substring(0, 1000),
      });
    }
  }, [page]);

  const handleWebViewNavigation = (request: {
    url: string;
    navigationType?: string;
  }) => {
    const { url, navigationType } = request;

    // Always allow the initial page load and resource loads (iframes, scripts, images)
    if (!url || url === 'about:blank' || url.startsWith('data:')) {
      return true;
    }

    // Only intercept explicit link taps (iOS reports 'click'; Android reports 'other' for everything
    // so we never block on Android to avoid killing iframes and embedded charts)
    if (navigationType === 'click') {
      Linking.openURL(url).catch(err =>
        console.error('[WordPressPageView] Failed to open link:', err),
      );
      return false;
    }

    return true;
  };

  // Relay WebView-side console.log / debug info to the RN console
  const handleWebViewMessage = (event: { nativeEvent: { data: string } }) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      console.log('[WordPressPageView WebView]', msg);
    } catch {
      console.log('[WordPressPageView WebView raw]', event.nativeEvent.data);
    }
  };

  // Injected into the WebView to surface DOM info and forward console.log to RN
  const debugScript = `
    (function() {
      var orig = console.log;
      console.log = function() {
        orig.apply(console, arguments);
        try {
          window.ReactNativeWebView.postMessage(JSON.stringify(Array.from(arguments).map(String)));
        } catch(e) {}
      };
      window.addEventListener('load', function() {
        var info = {
          strongTags: document.querySelectorAll('strong, b').length,
          iframes: document.querySelectorAll('iframe').length,
          bodyPreview: document.body.innerHTML.substring(0, 600),
        };
        window.ReactNativeWebView.postMessage(JSON.stringify(info));
      });
    })();
    true;
  `;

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
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageHeader}>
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
          {authors.length > 0 && (
            <View style={styles.authorSection}>
              <View style={styles.avatarStack}>
                {authors
                  .slice(0, 3)
                  .map((a, i) =>
                    a.avatarUrl ? (
                      <Image
                        key={i}
                        source={{ uri: a.avatarUrl }}
                        style={[
                          styles.authorAvatar,
                          i > 0 && { marginLeft: -8 },
                        ]}
                      />
                    ) : null,
                  )}
              </View>
              <Typography
                variant="span"
                color={colors.text.muted}
                style={styles.authorText}
              >
                By {formatAuthors(authors)}
              </Typography>
            </View>
          )}
        </View>

        {page.content?.rendered ? (
          <WebView
            style={styles.webView}
            source={{
              html: buildHtmlContent(
                page.content.rendered,
                darkMode,
                colors.text.primary,
                colors.background.primary,
                colors.text.muted,
              ),
              // baseUrl lets the WebView treat this as claritydesk.org content,
              // which removes the data: URI sandbox that blocks iframes and external scripts
              baseUrl: 'https://claritydesk.org',
            }}
            originWhitelist={['*']}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            mixedContentMode="always"
            allowsInlineMediaPlayback={true}
            allowsFullscreenVideo={true}
            onShouldStartLoadWithRequest={handleWebViewNavigation}
            injectedJavaScript={debugScript}
            onMessage={handleWebViewMessage}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={[styles.center, styles.noContent]}>
            <Typography variant="p" color={colors.text.muted}>
              No content available.
            </Typography>
          </View>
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
  webView: {
    flex: 1,
  },
  pageHeader: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.accent,
  },
  authorText: {
    fontSize: 14,
  },
  noContent: {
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
  title: {
    marginBottom: 20,
  },
});
