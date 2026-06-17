/**
 * Document Detail View Component
 * Displays a single document with metadata, page viewer, and native PDF viewer.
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
  Platform,
} from 'react-native';
import Pdf from 'react-native-pdf';
import RNBlobUtil from 'react-native-blob-util';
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

  // URL resolution
  const [resolvedFileUrl, setResolvedFileUrl] = useState<string | null>(null);
  const [resolvingUrl, setResolvingUrl] = useState(false);

  // PDF viewer modal
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // Download
  const [downloading, setDownloading] = useState(false);

  const categoryBgColor = getCategoryBgColor(doc.category);

  // ── URL resolution ──────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const resolveFileUrl = async () => {
      const previewPath = (doc.previewUrl || '').split('?')[0].split('#')[0];
      if (/\.(pdf|docx?|xlsx?|pptx?|zip)$/i.test(previewPath)) {
        if (!cancelled) setResolvedFileUrl(doc.previewUrl);
        return;
      }

      setResolvingUrl(true);

      const safetyTimer = setTimeout(() => {
        if (!cancelled) {
          console.warn('[DocumentDetail] resolution timed out');
          setResolvingUrl(false);
        }
      }, 15_000);

      try {
        if (doc.id) {
          const restUrl = await fetchDocumentFileUrl(doc.id);
          if (restUrl && !cancelled) {
            setResolvedFileUrl(restUrl);
            return;
          }
        }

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
          '[DocumentDetail] could not resolve file URL — fallback:',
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

  // ── Hardware back ───────────────────────────────────────────────────────────
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const isDirectFileUrl = (url: string) => {
    const path = url.split('?')[0].split('#')[0];
    return /\.(pdf|docx?|xlsx?|pptx?|zip)$/i.test(path);
  };

  const isPdfUrl = (url: string) => {
    const path = url.split('?')[0].split('#')[0];
    return /\.pdf$/i.test(path);
  };

  const effectiveOpenUrl: string =
    (resolvedFileUrl && isDirectFileUrl(resolvedFileUrl)
      ? resolvedFileUrl
      : isDirectFileUrl(doc.previewUrl)
      ? doc.previewUrl
      : resolvedFileUrl || doc.previewUrl || '') || '';

  // ── Download ─────────────────────────────────────────────────────────────────
  const handleDownload = async (url: string) => {
    if (!url || downloading) return;

    // Derive a clean filename from the URL, fallback to doc title
    const rawFilename = url.split('/').pop()?.split('?')[0] || '';
    const filename =
      rawFilename || `${doc.title.replace(/[^a-z0-9]/gi, '_')}.pdf`;

    const downloadDir =
      Platform.OS === 'ios'
        ? RNBlobUtil.fs.dirs.DocumentDir
        : RNBlobUtil.fs.dirs.DownloadDir;

    const destPath = `${downloadDir}/${filename}`;

    setDownloading(true);
    try {
      const res = await RNBlobUtil.config({
        path: destPath,
        addAndroidDownloads:
          Platform.OS === 'android'
            ? {
                useDownloadManager: true,
                notification: true,
                title: doc.title || filename,
                description: 'Downloading document…',
                mediaScannable: true,
              }
            : undefined,
      }).fetch('GET', url);

      if (Platform.OS === 'ios') {
        // Open the iOS Share sheet so the user can save to Files / AirDrop / etc.
        await RNBlobUtil.ios.presentOptionsMenu(res.path());
      } else {
        Alert.alert('Download complete', `"${filename}" saved to Downloads.`);
      }
    } catch (err: any) {
      console.warn('[DocumentDetail] download error:', err);
      Alert.alert(
        'Download failed',
        err?.message || 'Please check your connection and try again.',
      );
    } finally {
      setDownloading(false);
    }
  };

  // ── Actions ─────────────────────────────────────────────────────────────────
  const handleShare = async () => {
    try {
      await Share.share({
        title: doc.title,
        message: `${doc.title}\n\nSource: ${doc.source}\n\n${doc.previewUrl}`,
      });
    } catch {
      /* user cancelled */
    }
  };

  const handleOpenDocument = () => {
    const url = effectiveOpenUrl;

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

    // Non-PDF formats: trigger download directly
    if (!isPdfUrl(url)) {
      handleDownload(url);
      return;
    }

    setPdfError(null);
    setShowPdfViewer(true);
  };

  const goToPrevPage = () => {
    if (currentPage > 1) setCurrentPage(p => p - 1);
  };
  const goToNextPage = () => {
    if (currentPage < doc.pages) setCurrentPage(p => p + 1);
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background.secondary },
      ]}
    >
      <View style={styles.searchSection}>
        <SearchBar
          onPress={() => setShowSearchModal(true)}
          placeholder="Search articles..."
        />
      </View>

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

        <Typography
          variant="h2"
          color={colors.text.primary}
          style={styles.docTitle}
        >
          {doc.title}
        </Typography>
        <Typography
          variant="p"
          color={colors.text.secondary}
          style={styles.docDescription}
        >
          {doc.description}
        </Typography>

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
            <Icon name="document-text-outline" size={24} color={Colors.white} />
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
            <Icon
              name="chevron-forward"
              size={18}
              color="rgba(255,255,255,0.8)"
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.docInfoHeader,
            { borderBottomColor: colors.background.tertiary },
          ]}
          onPress={() => setShowDocInfo(v => !v)}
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
                  Uploaded by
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
                  Published date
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

        <View
          style={[
            styles.contentViewer,
            { backgroundColor: colors.background.primary },
          ]}
        >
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

      <WhatsAppFAB style={styles.fab} activeOpacity={0.85} />
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />

      {/* ── Native PDF Viewer Modal ─────────────────────────────────────────── */}
      <Modal
        visible={showPdfViewer}
        animationType="slide"
        onRequestClose={() => setShowPdfViewer(false)}
      >
        <StatusBar barStyle="dark-content" backgroundColor="white" />
        <SafeAreaView style={styles.pdfModalContainer}>
          <View style={styles.pdfModalHeader}>
            {/* Close */}
            <TouchableOpacity
              onPress={() => setShowPdfViewer(false)}
              style={styles.pdfModalIconBtn}
            >
              <Icon name="close" size={24} color="#333" />
            </TouchableOpacity>

            {/* Title */}
            <Typography
              variant="h3"
              color="#333"
              style={styles.pdfModalTitle}
              numberOfLines={1}
            >
              {doc.title}
            </Typography>

            {/* Download — replaces the broken open-externally button */}
            <TouchableOpacity
              onPress={() => handleDownload(effectiveOpenUrl)}
              style={styles.pdfModalIconBtn}
              disabled={downloading}
              activeOpacity={0.7}
            >
              {downloading ? (
                <ActivityIndicator size="small" color="#333" />
              ) : (
                <Icon name="download-outline" size={24} color="#333" />
              )}
            </TouchableOpacity>
          </View>

          {pdfError ? (
            <View style={styles.pdfErrorContainer}>
              <Icon name="alert-circle-outline" size={52} color="#FF6B6B" />
              <Typography
                variant="h3"
                color="#333"
                style={styles.pdfErrorTitle}
              >
                Failed to Load PDF
              </Typography>
              <Typography
                variant="span"
                color="#666"
                style={styles.pdfErrorMessage}
              >
                {pdfError}
              </Typography>
              <View style={styles.pdfErrorActions}>
                <TouchableOpacity
                  onPress={() => setPdfError(null)}
                  style={[
                    styles.pdfErrorBtn,
                    { backgroundColor: Colors.accent },
                  ]}
                >
                  <Icon name="refresh" size={16} color="white" />
                  <Typography
                    variant="span"
                    color="white"
                    style={styles.pdfErrorBtnText}
                  >
                    Retry
                  </Typography>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDownload(effectiveOpenUrl)}
                  style={[styles.pdfErrorBtn, styles.pdfErrorBtnOutline]}
                  disabled={downloading}
                >
                  {downloading ? (
                    <ActivityIndicator size="small" color={Colors.accent} />
                  ) : (
                    <Icon
                      name="download-outline"
                      size={16}
                      color={Colors.accent}
                    />
                  )}
                  <Typography
                    variant="span"
                    color={Colors.accent}
                    style={styles.pdfErrorBtnText}
                  >
                    Download
                  </Typography>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <Pdf
              style={styles.pdfView}
              source={{ uri: effectiveOpenUrl, cache: true }}
              trustAllCerts={false}
              onLoadComplete={() => {
                setPdfError(null);
              }}
              onError={error => {
                setPdfError(
                  (error as any)?.message ||
                    'The PDF could not be rendered. Try downloading it instead.',
                );
              }}
              onPageChanged={page => setCurrentPage(page)}
              enablePaging={false}
              renderActivityIndicator={() => (
                <View style={styles.pdfLoadingOverlay}>
                  <ActivityIndicator size="large" color={Colors.accent} />
                  <Typography
                    variant="span"
                    color="#555"
                    style={styles.pdfLoadingText}
                  >
                    Loading PDF…
                  </Typography>
                </View>
              )}
            />
          )}
        </SafeAreaView>
      </Modal>
    </View>
  );
};

export default DocumentDetailView;

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 80 },

  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 15, fontWeight: '500' },
  actionIcons: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconBtn: { padding: 4 },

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
  openBannerText: { flex: 1, gap: 2 },
  openBannerTitle: { fontWeight: '700', fontSize: 15 },
  openBannerUrl: { fontSize: 11 },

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
  categoryLabel: { fontSize: 12, fontWeight: '600' },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5ED',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedText: { marginLeft: 4, fontSize: 11, fontWeight: '600' },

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

  docInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  docInfoTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 0.8 },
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
  infoTextWrap: { flex: 1 },
  infoLabel: { fontSize: 11, marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: '600' },
  infoSeparator: { height: 1, marginLeft: 66, marginRight: 16 },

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
  pageNavBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pageNavText: { fontSize: 13, fontWeight: '600' },
  pageNavCenter: { alignItems: 'center' },
  pageNavCount: { fontSize: 14, fontWeight: '700' },
  pageNavHint: { fontSize: 10, marginTop: 2 },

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
  contentSource: { fontSize: 11, fontWeight: '500' },
  contentPageNum: { fontSize: 11, fontWeight: '500' },
  contentBody: { flexDirection: 'row', padding: 16 },
  tealBorder: {
    width: 3,
    backgroundColor: Colors.accent,
    borderRadius: 2,
    marginRight: 14,
  },
  contentText: { flex: 1 },
  contentParagraph: { fontSize: 14, lineHeight: 22 },

  docFooter: {
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  footerTitle: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  footerDate: { fontSize: 11 },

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
  bottomNavBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bottomNavText: { fontSize: 13, fontWeight: '600' },
  bottomNavCount: { fontSize: 15, fontWeight: '700' },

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

  // ── PDF Modal ───────────────────────────────────────────────────────────────
  pdfModalContainer: { flex: 1, backgroundColor: '#fff' },
  pdfModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  pdfModalIconBtn: { padding: 8, minWidth: 44, alignItems: 'center' },
  pdfModalTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    marginHorizontal: 8,
  },
  pdfView: { flex: 1 },
  pdfLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    zIndex: 10,
  },
  pdfLoadingText: { marginTop: 14, fontSize: 14, color: '#555' },
  pdfErrorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 36,
  },
  pdfErrorTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  pdfErrorMessage: {
    marginTop: 8,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    color: '#666',
  },
  pdfErrorActions: { flexDirection: 'row', gap: 12, marginTop: 28 },
  pdfErrorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  pdfErrorBtnOutline: {
    borderWidth: 1.5,
    borderColor: Colors.accent,
    backgroundColor: 'transparent',
  },
  pdfErrorBtnText: { fontSize: 14, fontWeight: '600' },
});
