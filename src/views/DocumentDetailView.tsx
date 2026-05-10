/**
 * Document Detail View Component
 * Displays a single document with metadata, page viewer, and direct open option.
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Share,
  Alert,
  ActivityIndicator,
  BackHandler,
  Modal,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { WebView } from 'react-native-webview';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchBar } from '../components/SearchBar';
import { SearchModal } from '../components/SearchModal';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { Footer } from '../components/Footer';
import { fetchRepositoryDetail, fetchDocumentFileUrl } from '../services';

type DocumentCategory =
  | 'Press Releases'
  | 'Circulars'
  | 'Legislations'
  | 'Reports'
  | 'Other Publications';

interface DocumentData {
  id: string;
  title: string;
  description: string;
  content?: string;
  category: DocumentCategory;
  source: string;
  size: string;
  pages: number;
  date: string;
  format?: string;
  verified: boolean;
  previewUrl: string;
}

interface DocumentDetailViewProps {
  document: DocumentData;
  onBack: () => void;
}

const getCategoryBgColor = (category: DocumentCategory) => {
  switch (category) {
    case 'Press Releases':
      return '#102B4C';
    case 'Circulars':
      return '#0F3B4C';
    case 'Legislations':
      return '#1B3A4B';
    case 'Reports':
      return Colors.accent;
    case 'Other Publications':
      return '#0F4A6A';
    default:
      return Colors.primary;
  }
};

export const DocumentDetailView: React.FC<DocumentDetailViewProps> = ({
  document: doc,
  onBack,
}) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const [showDocInfo, setShowDocInfo] = React.useState(true);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [resolvedFileUrl, setResolvedFileUrl] = useState<string | null>(null);
  const [resolvingUrl, setResolvingUrl] = useState(false);
  const [showWebView, setShowWebView] = useState(false);
  const [webViewUrl, setWebViewUrl] = useState('');
  const [webViewLoading, setWebViewLoading] = useState(false);
  const [webViewError, setWebViewError] = useState<string | null>(null);

  const categoryBgColor = getCategoryBgColor(doc.category);

  // Resolve a direct file URL for this document.
  // Strategy: REST API via post ID first (most reliable), then GraphQL, then give up.
  useEffect(() => {
    let cancelled = false;

    const resolveFileUrl = async () => {
      console.log(
        '[DocumentDetail] resolving URL for doc:',
        doc.id,
        'previewUrl:',
        doc.previewUrl,
      );
      // 1. If the previewUrl is already a direct file link, use it immediately.
      const previewPath = (doc.previewUrl || '').split('?')[0].split('#')[0];
      if (/\.(pdf|docx?|xlsx?|pptx?|zip)$/i.test(previewPath)) {
        console.log('[DocumentDetail] previewUrl is already a direct file URL');
        if (!cancelled) setResolvedFileUrl(doc.previewUrl);
        return;
      }

      setResolvingUrl(true);

      // Hard timeout — always clear the spinner after 15 s at the latest.
      const safetyTimer = setTimeout(() => {
        if (!cancelled) {
          console.warn(
            '[DocumentDetail] resolution timed out — clearing spinner',
          );
          setResolvingUrl(false);
        }
      }, 15000);

      try {
        // 2. Try REST API using the numeric doc ID (most reliable).
        if (doc.id) {
          const restUrl = await fetchDocumentFileUrl(doc.id);
          console.log('[DocumentDetail] REST resolved URL:', restUrl);
          if (restUrl && !cancelled) {
            setResolvedFileUrl(restUrl);
            return;
          }
        }

        // 3. Fall back to GraphQL metaDebug lookup.
        if (doc.previewUrl) {
          try {
            const url = new URL(doc.previewUrl);
            const uri = url.pathname.endsWith('/')
              ? url.pathname
              : url.pathname + '/';
            if (uri.includes('/repository/')) {
              const detail = await fetchRepositoryDetail(uri);
              if (detail?.metaDebug && !cancelled) {
                let meta = detail.metaDebug;
                if (typeof meta === 'string') {
                  try {
                    meta = JSON.parse(meta);
                  } catch {
                    /* use as-is */
                  }
                }
                const findFileUrl = (obj: any): string | null => {
                  if (!obj || typeof obj !== 'object') return null;
                  for (const val of Object.values(obj)) {
                    if (typeof val === 'string') {
                      const m =
                        /https?:\/\/[^\s"']*\.(pdf|docx?|xlsx?|pptx?|zip)/i.exec(
                          val,
                        );
                      if (m) return m[0];
                    }
                    const nested = findFileUrl(val);
                    if (nested) return nested;
                  }
                  return null;
                };
                let fileUrl: string | null = null;
                if (typeof meta === 'string') {
                  fileUrl =
                    /https?:\/\/[^\s"']+\.(pdf|docx?|xlsx?|pptx?|zip)/i.exec(
                      meta,
                    )?.[0] ?? null;
                } else if (typeof meta === 'object' && meta !== null) {
                  const metaObj = meta as Record<string, any>;
                  for (const k of [
                    '_repo_pdf',
                    '_pdf',
                    'pdf_url',
                    'file_url',
                    'download_url',
                  ]) {
                    if (
                      typeof metaObj[k] === 'string' &&
                      metaObj[k].startsWith('http')
                    ) {
                      fileUrl = metaObj[k];
                      break;
                    }
                  }
                  if (!fileUrl) fileUrl = findFileUrl(meta);
                }
                if (fileUrl) {
                  setResolvedFileUrl(fileUrl);
                  return;
                }
              }
            }
          } catch (err) {
            console.warn('[DocumentDetail] GraphQL fallback error:', err);
          }
        }

        console.warn(
          '[DocumentDetail] could not resolve a direct file URL — fallback will be previewUrl:',
          doc.previewUrl,
        );
      } finally {
        clearTimeout(safetyTimer);
        if (!cancelled) setResolvingUrl(false);
      }
    };

    resolveFileUrl();
    return () => {
      cancelled = true;
    };
  }, [doc.id, doc.previewUrl]);

  // Handle hardware back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        onBack();
        return true;
      },
    );

    return () => backHandler.remove();
  }, [onBack]);

  // Only use a URL as the effective open target if it points to an actual file
  const isDirectFileUrl = (url: string) => {
    const path = url.split('?')[0].split('#')[0];
    return /\.(pdf|docx?|xlsx?|pptx?|zip)$/i.test(path);
  };

  // Best direct-file URL we have, or fall back to previewUrl so the button is never dead
  const effectiveOpenUrl: string =
    (resolvedFileUrl && isDirectFileUrl(resolvedFileUrl)
      ? resolvedFileUrl
      : isDirectFileUrl(doc.previewUrl)
      ? doc.previewUrl
      : resolvedFileUrl || doc.previewUrl || '') || '';

  const handleShare = async () => {
    try {
      await Share.share({
        title: doc.title,
        message: `${doc.title}\n\nSource: ${doc.source}\n\n${doc.previewUrl}`,
      });
    } catch {
      // User cancelled
    }
  };

  const handleOpenDocument = () => {
    const url = effectiveOpenUrl;
    console.log(
      '[DocumentDetail] handleOpenDocument — effectiveOpenUrl:',
      url,
      'resolvedFileUrl:',
      resolvedFileUrl,
      'previewUrl:',
      doc.previewUrl,
    );
    if (!url) {
      Alert.alert(
        'No file available',
        resolvingUrl
          ? 'Still resolving the document link — please wait a moment.'
          : 'A document link could not be found for this file.',
      );
      return;
    }

    if (!isDirectFileUrl(url)) {
      Alert.alert(
        'Document Unavailable',
        'The direct file link for this document could not be found. Please try again later or check your connection.',
      );
      return;
    }

    // Open in in-app WebView
    setWebViewUrl(url);
    setShowWebView(true);
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < doc.pages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background.secondary },
      ]}
    >
      {/* Search Bar - Fixed */}
      <View style={styles.searchSection}>
        <SearchBar
          onPress={() => setShowSearchModal(true)}
          placeholder="Search articles..."
        />
      </View>

      {/* Back + Action Icons - Fixed */}
      <View
        style={[
          styles.headerRow,
          { backgroundColor: colors.background.secondary },
        ]}
      >
        <TouchableOpacity
          onPress={onBack}
          activeOpacity={0.7}
          style={styles.backRow}
        >
          <Icon name="arrow-back" size={22} color={colors.text.primary} />
          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.backText}
          >
            Back
          </Typography>
        </TouchableOpacity>
        <View style={styles.actionIcons}>
          <TouchableOpacity
            onPress={handleShare}
            activeOpacity={0.7}
            style={styles.iconBtn}
          >
            <Icon
              name="share-social-outline"
              size={22}
              color={colors.text.primary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Category + Verified Badge */}
        <View style={styles.badgeRow}>
          <View
            style={[styles.categoryBadge, { backgroundColor: categoryBgColor }]}
          >
            <Typography
              variant="span"
              color={Colors.white}
              style={styles.categoryLabel}
            >
              {doc.category}
            </Typography>
          </View>
          {doc.verified && (
            <View style={styles.verifiedBadge}>
              <Icon name="shield-checkmark" size={14} color="#1F9254" />
              <Typography
                variant="span"
                color="#1F9254"
                style={styles.verifiedText}
              >
                Verified Source
              </Typography>
            </View>
          )}
        </View>

        {/* Title */}
        <Typography
          variant="h2"
          color={colors.text.primary}
          style={styles.docTitle}
        >
          {doc.title}
        </Typography>

        {/* Description */}
        <Typography
          variant="p"
          color={colors.text.secondary}
          style={styles.docDescription}
        >
          {doc.description}
        </Typography>

        {/* ── Open Banner ── */}
        <TouchableOpacity
          style={[
            styles.openBanner,
            { opacity: resolvingUrl || effectiveOpenUrl ? 1 : 0.5 },
          ]}
          onPress={handleOpenDocument}
          activeOpacity={0.8}
          disabled={resolvingUrl || !effectiveOpenUrl}
        >
          {resolvingUrl ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Icon name="open-outline" size={24} color={Colors.white} />
          )}
          <View style={styles.openBannerText}>
            <Typography
              variant="p"
              color={Colors.white}
              style={styles.openBannerTitle}
            >
              {resolvingUrl
                ? 'Resolving document link…'
                : effectiveOpenUrl
                ? 'View Document'
                : 'No file available'}
            </Typography>
            {effectiveOpenUrl ? (
              <Typography
                variant="span"
                color="rgba(255,255,255,0.75)"
                style={styles.openBannerUrl}
                numberOfLines={1}
              >
                {effectiveOpenUrl.split('/').pop()}
              </Typography>
            ) : !resolvingUrl ? (
              <Typography
                variant="span"
                color="rgba(255,255,255,0.75)"
                style={styles.openBannerUrl}
              >
                Could not find a direct file link for this document
              </Typography>
            ) : null}
          </View>
          {!resolvingUrl && effectiveOpenUrl && (
            <Icon name="open-outline" size={18} color="rgba(255,255,255,0.8)" />
          )}
        </TouchableOpacity>

        {/* Document Information - Collapsible */}
        <TouchableOpacity
          style={[
            styles.docInfoHeader,
            { borderBottomColor: colors.background.tertiary },
          ]}
          onPress={() => setShowDocInfo(!showDocInfo)}
          activeOpacity={0.7}
        >
          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.docInfoTitle}
          >
            DOCUMENT INFORMATION
          </Typography>
          <Icon
            name={showDocInfo ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.text.muted}
          />
        </TouchableOpacity>

        {showDocInfo && (
          <View
            style={[
              styles.docInfoContent,
              { backgroundColor: colors.background.primary },
            ]}
          >
            {/* Source */}
            <View style={styles.infoRow}>
              <View style={styles.infoIconWrap}>
                <Icon name="business-outline" size={18} color={Colors.accent} />
              </View>
              <View style={styles.infoTextWrap}>
                <Typography
                  variant="span"
                  color={colors.text.muted}
                  style={styles.infoLabel}
                >
                  Source
                </Typography>
                <Typography
                  variant="p"
                  color={colors.text.primary}
                  style={styles.infoValue}
                >
                  {doc.source}
                </Typography>
              </View>
            </View>

            <View
              style={[
                styles.infoSeparator,
                { backgroundColor: colors.background.tertiary },
              ]}
            />

            {/* Published */}
            <View style={styles.infoRow}>
              <View style={styles.infoIconWrap}>
                <Icon name="calendar-outline" size={18} color={Colors.accent} />
              </View>
              <View style={styles.infoTextWrap}>
                <Typography
                  variant="span"
                  color={colors.text.muted}
                  style={styles.infoLabel}
                >
                  Published
                </Typography>
                <Typography
                  variant="p"
                  color={colors.text.primary}
                  style={styles.infoValue}
                >
                  {doc.date}
                </Typography>
              </View>
            </View>
          </View>
        )}

        {/* Page Navigation - Top (only shown when page count is known) */}
        {doc.pages > 0 && (
          <View
            style={[
              styles.pageNavBar,
              { backgroundColor: colors.background.primary },
            ]}
          >
            <TouchableOpacity
              onPress={goToPrevPage}
              activeOpacity={0.7}
              disabled={currentPage <= 1}
              style={styles.pageNavBtn}
            >
              <Icon
                name="chevron-back"
                size={18}
                color={currentPage <= 1 ? colors.text.muted : Colors.accent}
              />
              <Typography
                variant="span"
                color={currentPage <= 1 ? colors.text.muted : Colors.accent}
                style={styles.pageNavText}
              >
                Prev
              </Typography>
            </TouchableOpacity>

            <View style={styles.pageNavCenter}>
              <Typography
                variant="p"
                color={colors.text.primary}
                style={styles.pageNavCount}
              >
                Page {currentPage} of {doc.pages}
              </Typography>
              <Typography
                variant="span"
                color={colors.text.muted}
                style={styles.pageNavHint}
              >
                Scroll to read • Swipe to navigate
              </Typography>
            </View>

            <TouchableOpacity
              onPress={goToNextPage}
              activeOpacity={0.7}
              disabled={currentPage >= doc.pages}
              style={styles.pageNavBtn}
            >
              <Typography
                variant="span"
                color={
                  currentPage >= doc.pages ? colors.text.muted : Colors.accent
                }
                style={styles.pageNavText}
              >
                Next
              </Typography>
              <Icon
                name="chevron-forward"
                size={18}
                color={
                  currentPage >= doc.pages ? colors.text.muted : Colors.accent
                }
              />
            </TouchableOpacity>
          </View>
        )}

        {/* Document Content Viewer */}
        <View
          style={[
            styles.contentViewer,
            { backgroundColor: colors.background.primary },
          ]}
        >
          {/* Content header */}
          <View style={styles.contentHeader}>
            <Typography
              variant="span"
              color={colors.text.muted}
              style={styles.contentSource}
            >
              {doc.source}
            </Typography>
            {doc.pages > 0 && (
              <Typography
                variant="span"
                color={colors.text.muted}
                style={styles.contentPageNum}
              >
                Page {currentPage}
              </Typography>
            )}
          </View>

          {/* Teal left border content */}
          <View style={styles.contentBody}>
            <View style={styles.tealBorder} />
            <View style={styles.contentText}>
              <Typography
                variant="p"
                color={colors.text.primary}
                style={styles.contentParagraph}
              >
                {doc.content ||
                  'No content available. Tap View Document above to open the full file.'}
              </Typography>
            </View>
          </View>
        </View>

        {/* Document Footer */}
        <View
          style={[
            styles.docFooter,
            { backgroundColor: colors.background.primary },
          ]}
        >
          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.footerTitle}
            numberOfLines={1}
          >
            {doc.title}
          </Typography>
          <Typography
            variant="span"
            color={colors.text.muted}
            style={styles.footerDate}
          >
            {doc.date}
          </Typography>
        </View>

        {/* Bottom Page Navigation (only shown when page count is known) */}
        {doc.pages > 0 && (
          <View
            style={[
              styles.bottomPageNav,
              { backgroundColor: colors.background.primary },
            ]}
          >
            <TouchableOpacity
              onPress={goToPrevPage}
              activeOpacity={0.7}
              disabled={currentPage <= 1}
              style={styles.bottomNavBtn}
            >
              <Icon
                name="chevron-back"
                size={16}
                color={currentPage <= 1 ? colors.text.muted : Colors.accent}
              />
              <Typography
                variant="span"
                color={currentPage <= 1 ? colors.text.muted : Colors.accent}
                style={styles.bottomNavText}
              >
                Previous
              </Typography>
            </TouchableOpacity>

            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.bottomNavCount}
            >
              {currentPage} / {doc.pages}
            </Typography>

            <TouchableOpacity
              onPress={goToNextPage}
              activeOpacity={0.7}
              disabled={currentPage >= doc.pages}
              style={styles.bottomNavBtn}
            >
              <Typography
                variant="span"
                color={
                  currentPage >= doc.pages ? colors.text.muted : Colors.accent
                }
                style={styles.bottomNavText}
              >
                Next
              </Typography>
              <Icon
                name="chevron-forward"
                size={16}
                color={
                  currentPage >= doc.pages ? colors.text.muted : Colors.accent
                }
              />
            </TouchableOpacity>
          </View>
        )}
        <Footer />
      </ScrollView>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={styles.fab} activeOpacity={0.85} />

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />

      {/* WebView Modal for Document Viewing */}
      <Modal
        visible={showWebView}
        animationType="slide"
        onRequestClose={() => setShowWebView(false)}
      >
        <StatusBar barStyle="dark-content" backgroundColor="white" />
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
          {/* Header */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#E0E0E0',
              backgroundColor: 'white',
            }}
          >
            <TouchableOpacity
              onPress={() => setShowWebView(false)}
              style={{ padding: 8 }}
            >
              <Icon name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Typography
              variant="h3"
              color="#333"
              style={{ flex: 1, marginLeft: 8 }}
            >
              Document
            </Typography>
            <TouchableOpacity
              onPress={() => Linking.openURL(webViewUrl)}
              style={{ padding: 8 }}
            >
              <Icon name="open-outline" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          {/* WebView */}
          <WebView
            source={{ uri: webViewUrl }}
            startInLoadingState={true}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            scalesPageToFit={true}
            style={{ flex: 1 }}
            onLoadStart={() => {
              console.log('[WebView] Loading started for:', webViewUrl);
              setWebViewLoading(true);
              setWebViewError(null);
            }}
            onLoad={() => {
              console.log('[WebView] Loaded successfully:', webViewUrl);
              setWebViewLoading(false);
              setWebViewError(null);
            }}
            onError={syntheticEvent => {
              console.error('[WebView] Load error:', syntheticEvent);
              setWebViewLoading(false);
              setWebViewError('Failed to load document. Please try again.');
            }}
            onHttpError={syntheticEvent => {
              console.error('[WebView] HTTP error:', syntheticEvent);
              setWebViewLoading(false);
              // If direct file URL fails, try to WordPress page as fallback
              if (
                webViewUrl &&
                !webViewUrl.includes('/repository/') &&
                doc.previewUrl &&
                webViewUrl !== doc.previewUrl
              ) {
                console.log(
                  '[WebView] Falling back to WordPress page:',
                  doc.previewUrl,
                );
                setWebViewUrl(doc.previewUrl);
                setWebViewError(null);
                setWebViewLoading(true);
              } else {
                setWebViewError(
                  `HTTP Error ${syntheticEvent.nativeEvent.statusCode}: ${syntheticEvent.nativeEvent.description}`,
                );
              }
            }}
            renderLoading={() => (
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <ActivityIndicator size="large" color="#333" />
                <Typography
                  variant="span"
                  color="#333"
                  style={{ marginTop: 16 }}
                >
                  Loading document...
                </Typography>
              </View>
            )}
            renderError={() => (
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: 32,
                }}
              >
                <Icon name="alert-circle-outline" size={48} color="#FF6B6B" />
                <Typography
                  variant="h3"
                  color="#333"
                  style={{ marginTop: 16, textAlign: 'center' }}
                >
                  Failed to Load Document
                </Typography>
                <Typography
                  variant="span"
                  color="#666"
                  style={{ marginTop: 8, textAlign: 'center' }}
                >
                  {webViewError ||
                    'Please check your connection and try again.'}
                </Typography>
                <TouchableOpacity
                  onPress={() => {
                    setWebViewError(null);
                    setWebViewLoading(true);
                  }}
                  style={{
                    marginTop: 24,
                    paddingHorizontal: 24,
                    paddingVertical: 12,
                    backgroundColor: Colors.accent,
                    borderRadius: 8,
                  }}
                >
                  <Typography variant="span" color="white">
                    Retry
                  </Typography>
                </TouchableOpacity>
              </View>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
};

export default DocumentDetailView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 80,
  },
  openBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.accent,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  openBannerText: {
    flex: 1,
    gap: 2,
  },
  openBannerTitle: {
    fontWeight: '700',
    fontSize: 15,
  },
  openBannerUrl: {
    fontSize: 11,
  },

  // Search Bar
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 20,
  },

  // Header Row
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: '500',
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconBtn: {
    padding: 4,
  },

  // Badges
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 10,
  },
  categoryBadge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5ED',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedText: {
    marginLeft: 4,
    fontSize: 11,
    fontWeight: '600',
  },

  // Title + Description
  docTitle: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  docDescription: {
    fontSize: 14,
    lineHeight: 21,
    paddingHorizontal: 16,
    marginBottom: 20,
  },

  // Document Information - Collapsible
  docInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  docInfoTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  docInfoContent: {
    marginHorizontal: 16,
    borderRadius: 12,
    paddingVertical: 4,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E8F6F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoSeparator: {
    height: 1,
    marginLeft: 66,
    marginRight: 16,
  },

  // Page Navigation Bar
  pageNavBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  pageNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageNavText: {
    fontSize: 13,
    fontWeight: '600',
  },
  pageNavCenter: {
    alignItems: 'center',
  },
  pageNavCount: {
    fontSize: 14,
    fontWeight: '700',
  },
  pageNavHint: {
    fontSize: 10,
    marginTop: 2,
  },

  // Content Viewer
  contentViewer: {
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  contentSource: {
    fontSize: 11,
    fontWeight: '500',
  },
  contentPageNum: {
    fontSize: 11,
    fontWeight: '500',
  },
  contentBody: {
    flexDirection: 'row',
    padding: 16,
  },
  tealBorder: {
    width: 3,
    backgroundColor: Colors.accent,
    borderRadius: 2,
    marginRight: 14,
  },
  contentText: {
    flex: 1,
  },
  contentParagraph: {
    fontSize: 14,
    lineHeight: 22,
  },

  // Document Footer
  docFooter: {
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  footerTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  footerDate: {
    fontSize: 11,
  },

  // Bottom Page Navigation
  bottomPageNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  bottomNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bottomNavText: {
    fontSize: 13,
    fontWeight: '600',
  },
  bottomNavCount: {
    fontSize: 15,
    fontWeight: '700',
  },

  // WhatsApp FAB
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
