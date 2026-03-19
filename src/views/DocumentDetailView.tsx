/**
 * Document Detail View Component
 * Displays a single document with metadata, page viewer, and device download option.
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
  Modal,
  SafeAreaView,
  Platform,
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
import {
  downloadDocument,
  getSavedDocument,
  deleteSavedDocument,
  localPathToUri,
  savedDocumentExists,
  type SavedDocument,
} from '../services/OfflineStorageService';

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
  const [pdfViewerUrl, setPdfViewerUrl] = useState<string | null>(null);
  const [pdfViewerError, setPdfViewerError] = useState(false);
  const [pdfRetryKey, setPdfRetryKey] = useState(0);
  const [pdfWebViewLoading, setPdfWebViewLoading] = useState(false);
  const [savedDoc, setSavedDoc] = useState<SavedDocument | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0); // 0–100
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const [downloadTotalBytes, setDownloadTotalBytes] = useState(0);

  const categoryBgColor = getCategoryBgColor(doc.category);

  // Check if this document is already saved on the device
  useEffect(() => {
    getSavedDocument(doc.id).then(setSavedDoc);
  }, [doc.id]);

  // Resolve a direct file URL for this document.
  // Strategy: REST API via post ID first (most reliable), then GraphQL, then give up.
  useEffect(() => {
    let cancelled = false;

    const resolveFileUrl = async () => {
      // 1. If the previewUrl is already a direct file link, use it immediately.
      const previewPath = (doc.previewUrl || '').split('?')[0].split('#')[0];
      if (/\.(pdf|docx?|xlsx?|pptx?|zip)$/i.test(previewPath)) {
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

        console.warn('[DocumentDetail] could not resolve a direct file URL');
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

  // Only use a URL as the effective download target if it points to an actual file
  const isDirectFileUrl = (url: string) => {
    const path = url.split('?')[0].split('#')[0];
    return /\.(pdf|docx?|xlsx?|pptx?|zip)$/i.test(path);
  };

  // Best direct-file URL we have, or fall back to previewUrl so the button is never dead
  const effectiveDownloadUrl: string =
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

  const openSavedDocument = async (saved: SavedDocument) => {
    if (!saved.localPath) {
      return;
    }

    const exists = await savedDocumentExists(saved.localPath);
    if (!exists) {
      await deleteSavedDocument(doc.id);
      setSavedDoc(null);
      Alert.alert(
        'File Missing',
        'The downloaded copy is no longer on this device. Please download it again.',
      );
      return;
    }

    const fileUri = localPathToUri(saved.localPath);

    if (Platform.OS === 'ios') {
      Linking.openURL(fileUri).catch(() => {
        Alert.alert(
          'Could Not Open File',
          'This downloaded file could not be opened on your device.',
        );
      });
      return;
    }

    if (!/\.pdf$/i.test(saved.localPath)) {
      Linking.openURL(fileUri).catch(() => {
        Alert.alert(
          'Could Not Open File',
          'This downloaded file type is not supported in the in-app viewer.',
        );
      });
      return;
    }

    setPdfViewerError(false);
    setPdfRetryKey(0);
    setPdfWebViewLoading(true);
    setPdfViewerUrl(fileUri);
  };

  const saveDocumentToDevice = async (options?: {
    openAfterDownload?: boolean;
  }) => {
    const url = effectiveDownloadUrl;
    if (!url || !isDirectFileUrl(url)) {
      Alert.alert(
        'File Not Found',
        resolvingUrl
          ? 'Please wait — still resolving the download link.'
          : 'No direct file link could be found for this document.',
      );
      return;
    }

    setDownloading(true);
    setDownloadProgress(0);
    setDownloadedBytes(0);
    setDownloadTotalBytes(0);

    try {
      await downloadDocument(
        {
          id: doc.id,
          title: doc.title,
          category: doc.category,
          source: doc.source,
          date: doc.date,
        },
        url,
        ({ bytesWritten, contentLength }) => {
          setDownloadedBytes(bytesWritten);
          setDownloadTotalBytes(contentLength);
          if (contentLength > 0) {
            setDownloadProgress(
              Math.round((bytesWritten / contentLength) * 100),
            );
          }
        },
      );

      const record = await getSavedDocument(doc.id);
      setSavedDoc(record);

      if (!record) {
        Alert.alert(
          'Download Complete',
          `"${doc.title}" was downloaded to this device.`,
        );
        return;
      }

      if (options?.openAfterDownload) {
        await openSavedDocument(record);
        return;
      }

      Alert.alert(
        'Download Complete',
        `"${doc.title}" was downloaded to this device.`,
      );
    } catch (err: any) {
      Alert.alert('Download Failed', err?.message ?? 'An error occurred.');
    } finally {
      setDownloading(false);
      setDownloadProgress(0);
      setDownloadedBytes(0);
      setDownloadTotalBytes(0);
    }
  };

  const handleDownload = () => {
    if (savedDoc) {
      openSavedDocument(savedDoc).catch(() => {
        Alert.alert(
          'Could Not Open File',
          'This downloaded file could not be opened on your device.',
        );
      });
      return;
    }

    saveDocumentToDevice({ openAfterDownload: true }).catch(() => {
      Alert.alert('Download Failed', 'An error occurred while downloading.');
    });
  };

  const handleSaveOffline = async () => {
    await saveDocumentToDevice();
  };

  const handleDeleteOffline = () => {
    Alert.alert(
      'Remove Offline Copy',
      `Delete the downloaded copy of "${doc.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteSavedDocument(doc.id);
            setSavedDoc(null);
          },
        },
      ],
    );
  };

  const handleOpenOffline = async () => {
    if (!savedDoc) {
      return;
    }

    await openSavedDocument(savedDoc);
  };

  const formatBytes = (bytes: number) => {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes < 1024 * 1024)
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const progressLabelText =
    downloadTotalBytes > 0
      ? `${downloadProgress}% • ${formatBytes(
          downloadedBytes,
        )} of ${formatBytes(downloadTotalBytes)}`
      : downloadedBytes > 0
      ? `Downloading… ${formatBytes(downloadedBytes)}`
      : 'Starting download…';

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
          <TouchableOpacity
            onPress={handleDownload}
            activeOpacity={0.7}
            style={styles.iconBtn}
          >
            <Icon
              name="download-outline"
              size={22}
              color={colors.text.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} style={styles.iconBtn}>
            <Icon
              name="bookmark-outline"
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

        {/* ── Download Banner ── */}
        <TouchableOpacity
          style={[
            styles.downloadBanner,
            { opacity: resolvingUrl || effectiveDownloadUrl ? 1 : 0.5 },
          ]}
          onPress={handleDownload}
          activeOpacity={0.8}
          disabled={resolvingUrl || !effectiveDownloadUrl}
        >
          {resolvingUrl ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Icon name="download-outline" size={24} color={Colors.white} />
          )}
          <View style={styles.downloadBannerText}>
            <Typography
              variant="p"
              color={Colors.white}
              style={styles.downloadBannerTitle}
            >
              {resolvingUrl
                ? 'Resolving download link…'
                : savedDoc
                ? 'Open Downloaded File'
                : effectiveDownloadUrl
                ? 'Download to Phone'
                : 'No file available'}
            </Typography>
            {effectiveDownloadUrl ? (
              <Typography
                variant="span"
                color="rgba(255,255,255,0.75)"
                style={styles.downloadBannerUrl}
                numberOfLines={1}
              >
                {effectiveDownloadUrl.split('/').pop()}
              </Typography>
            ) : !resolvingUrl ? (
              <Typography
                variant="span"
                color="rgba(255,255,255,0.75)"
                style={styles.downloadBannerUrl}
              >
                Could not find a direct file link for this document
              </Typography>
            ) : null}
          </View>
          {!resolvingUrl && effectiveDownloadUrl && (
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
                  'No content available. Tap the download icon above to view the full document.'}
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

        {/* Device download card */}
        <View style={styles.offlineCard}>
          <Typography
            variant="h3"
            color={Colors.white}
            style={styles.offlineTitle}
          >
            {savedDoc ? 'Downloaded to This Device' : 'Download to This Device'}
          </Typography>
          <Typography
            variant="p"
            color="rgba(255,255,255,0.85)"
            style={styles.offlineDesc}
          >
            {savedDoc
              ? `Saved on ${new Date(
                  savedDoc.savedAt,
                ).toLocaleDateString()} • ${(savedDoc.fileSize / 1024).toFixed(
                  0,
                )} KB`
              : doc.pages > 0
              ? `Download all ${doc.pages} pages to keep this file on the device.`
              : 'Download this file so you can open it from the device later.'}
          </Typography>

          {/* Progress bar while downloading */}
          {downloading && (
            <>
              <View style={styles.progressBarWrap}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${Math.max(downloadProgress, 8)}%` as any,
                    },
                  ]}
                />
                <Typography
                  variant="span"
                  color={Colors.white}
                  style={styles.progressLabel}
                >
                  {progressLabelText}
                </Typography>
              </View>
              <Typography
                variant="span"
                color="rgba(255,255,255,0.85)"
                style={styles.progressHint}
              >
                Please wait while the document is downloaded to this device.
              </Typography>
            </>
          )}

          <View style={styles.offlineActions}>
            {savedDoc ? (
              <>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleOpenOffline}
                  activeOpacity={0.7}
                >
                  <Icon
                    name="document-text-outline"
                    size={18}
                    color={Colors.primary}
                  />
                  <Typography
                    variant="p"
                    color={Colors.primary}
                    style={styles.saveButtonText}
                  >
                    Open Downloaded File
                  </Typography>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={handleDeleteOffline}
                  activeOpacity={0.7}
                >
                  <Icon name="trash-outline" size={16} color="#FF4444" />
                  <Typography
                    variant="p"
                    color="#FF4444"
                    style={styles.deleteButtonText}
                  >
                    Remove
                  </Typography>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  downloading && styles.saveButtonDisabled,
                ]}
                onPress={handleSaveOffline}
                activeOpacity={0.7}
                disabled={downloading}
              >
                {downloading ? (
                  <ActivityIndicator size="small" color={Colors.primary} />
                ) : (
                  <Icon
                    name="download-outline"
                    size={18}
                    color={Colors.primary}
                  />
                )}
                <Typography
                  variant="p"
                  color={Colors.primary}
                  style={styles.saveButtonText}
                >
                  {downloading ? 'Downloading…' : 'Download Document'}
                </Typography>
              </TouchableOpacity>
            )}
          </View>
        </View>
        <Footer />
      </ScrollView>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={styles.fab} activeOpacity={0.85} />

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />

      {/* PDF / Document Viewer Modal */}
      <Modal
        visible={!!pdfViewerUrl}
        animationType="slide"
        onRequestClose={() => setPdfViewerUrl(null)}
      >
        <SafeAreaView style={styles.pdfModal}>
          <View style={styles.pdfModalHeader}>
            <TouchableOpacity
              onPress={() => setPdfViewerUrl(null)}
              style={styles.pdfModalClose}
              activeOpacity={0.7}
            >
              <Icon name="close" size={24} color={Colors.white} />
            </TouchableOpacity>
            <Typography
              variant="p"
              color={Colors.white}
              style={styles.pdfModalTitle}
              numberOfLines={1}
            >
              {doc.title}
            </Typography>
            <TouchableOpacity
              onPress={() => {
                const viewerUrl = pdfViewerUrl || effectiveDownloadUrl;
                if (viewerUrl) {
                  Linking.openURL(viewerUrl).catch(() => {});
                }
              }}
              style={styles.pdfModalClose}
              activeOpacity={0.7}
            >
              <Icon name="open-outline" size={22} color={Colors.white} />
            </TouchableOpacity>
          </View>

          {pdfViewerError ? (
            // Error state — shown when PDF.js or network fails
            <View style={styles.pdfError}>
              <Icon name="alert-circle-outline" size={48} color="#FF8080" />
              <Typography
                variant="p"
                color={Colors.white}
                style={styles.pdfErrorText}
              >
                Could not load the document.
              </Typography>
              <View style={styles.pdfErrorActions}>
                <TouchableOpacity
                  style={styles.pdfErrorBtn}
                  activeOpacity={0.7}
                  onPress={() => {
                    setPdfViewerError(false);
                    setPdfRetryKey(k => k + 1);
                  }}
                >
                  <Icon name="refresh-outline" size={18} color={Colors.white} />
                  <Typography
                    variant="span"
                    color={Colors.white}
                    style={styles.pdfErrorBtnText}
                  >
                    Retry
                  </Typography>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.pdfErrorBtn,
                    { backgroundColor: Colors.accent },
                  ]}
                  activeOpacity={0.7}
                  onPress={() => {
                    setPdfViewerUrl(null);
                    if (effectiveDownloadUrl)
                      Linking.openURL(effectiveDownloadUrl);
                  }}
                >
                  <Icon name="open-outline" size={18} color={Colors.white} />
                  <Typography
                    variant="span"
                    color={Colors.white}
                    style={styles.pdfErrorBtnText}
                  >
                    Open in Browser
                  </Typography>
                </TouchableOpacity>
              </View>
            </View>
          ) : pdfViewerUrl ? (
            <View style={{ flex: 1 }}>
              <WebView
                key={pdfRetryKey}
                source={{ uri: pdfViewerUrl }}
                style={styles.pdfWebView}
                allowFileAccess
                allowFileAccessFromFileURLs
                allowUniversalAccessFromFileURLs
                onLoadStart={() => setPdfWebViewLoading(true)}
                onLoadEnd={() => setPdfWebViewLoading(false)}
                onError={() => {
                  setPdfWebViewLoading(false);
                  setPdfViewerError(true);
                }}
                onHttpError={() => {
                  setPdfWebViewLoading(false);
                  setPdfViewerError(true);
                }}
              />
              {pdfWebViewLoading && (
                <View
                  style={[
                    styles.pdfLoading,
                    {
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                    },
                  ]}
                >
                  <ActivityIndicator size="large" color={Colors.accent} />
                </View>
              )}
            </View>
          ) : null}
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
  downloadBanner: {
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
  downloadBannerText: {
    flex: 1,
    gap: 2,
  },
  downloadBannerTitle: {
    fontWeight: '700',
    fontSize: 15,
  },
  downloadBannerUrl: {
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

  // Save for Offline Card
  offlineCard: {
    backgroundColor: Colors.accent,
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 20,
    marginBottom: 20,
  },
  offlineTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  offlineDesc: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
    gap: 8,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,68,68,0.6)',
    gap: 6,
    alignSelf: 'flex-start',
  },
  deleteButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  offlineActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  progressBarWrap: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
    height: 24,
    marginBottom: 12,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  progressBarFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderRadius: 8,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  progressHint: {
    fontSize: 12,
    marginBottom: 12,
  },

  // PDF Modal
  pdfModal: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  pdfModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 8,
  },
  pdfModalClose: {
    padding: 8,
  },
  pdfModalTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  pdfWebView: {
    flex: 1,
  },
  pdfLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfError: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 32,
    backgroundColor: '#2a2a2a',
  },
  pdfErrorText: {
    fontSize: 15,
    textAlign: 'center',
    opacity: 0.9,
  },
  pdfErrorActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  pdfErrorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  pdfErrorBtnText: {
    fontSize: 14,
    fontWeight: '600',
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
