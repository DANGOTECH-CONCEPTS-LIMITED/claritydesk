/**
 * Document Detail View Component
 * Displays a single document with metadata, page viewer, and offline save option.
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Share,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchModal } from '../components/SearchModal';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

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

const SAMPLE_CONTENT = `The National Electoral Commission has released the official guidelines for the upcoming 2026 General Elections. These guidelines detail the procedures, timelines, and requirements for all stakeholders involved in the electoral process.

Key highlights of the guidelines include:

1. Voter Registration Updates
All eligible citizens are required to verify their registration status by March 15, 2026. New registration centers will be established in underserved areas to ensure maximum participation.

2. Candidate Nomination Process
The nomination period will run from April 1 to April 30, 2026. All candidates must submit their nomination papers along with the prescribed fees and supporting documents.

3. Campaign Regulations
Campaign activities will officially commence on May 1, 2026. All political parties and candidates must adhere to the campaign finance regulations and code of conduct outlined in this document.

4. Polling Day Procedures
Polling stations will open at 7:00 AM and close at 5:00 PM on the designated election day. Each polling station will be staffed by trained election officials and monitored by accredited observers.`;

export const DocumentDetailView: React.FC<DocumentDetailViewProps> = ({
  document: doc,
  onBack,
}) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const [showDocInfo, setShowDocInfo] = React.useState(true);
  const [currentPage, setCurrentPage] = React.useState(1);

  const categoryBgColor = getCategoryBgColor(doc.category);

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

  const handleDownload = () => {
    if (doc.previewUrl) {
      Linking.openURL(doc.previewUrl);
    }
  };

  const handleSaveOffline = () => {
    Alert.alert('Saved', `"${doc.title}" has been saved for offline access.`);
  };

  const openWhatsApp = () => {
    const phone = '256726313565';
    const message = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url);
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

      {/* Back + Action Icons - Fixed */}
      <View style={[styles.headerRow, { backgroundColor: colors.background.secondary }]}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backRow}>
          <Icon name="arrow-back" size={22} color={colors.text.primary} />
          <Typography variant="p" color={colors.text.primary} style={styles.backText}>
            Back
          </Typography>
        </TouchableOpacity>
        <View style={styles.actionIcons}>
          <TouchableOpacity onPress={handleShare} activeOpacity={0.7} style={styles.iconBtn}>
            <Icon name="share-social-outline" size={22} color={colors.text.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDownload} activeOpacity={0.7} style={styles.iconBtn}>
            <Icon name="download-outline" size={22} color={colors.text.primary} />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} style={styles.iconBtn}>
            <Icon name="bookmark-outline" size={22} color={colors.text.primary} />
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
          <View style={[styles.categoryBadge, { backgroundColor: categoryBgColor }]}>
            <Typography variant="span" color={Colors.white} style={styles.categoryLabel}>
              {doc.category}
            </Typography>
          </View>
          {doc.verified && (
            <View style={styles.verifiedBadge}>
              <Icon name="shield-checkmark" size={14} color="#1F9254" />
              <Typography variant="span" color="#1F9254" style={styles.verifiedText}>
                Verified Source
              </Typography>
            </View>
          )}
        </View>

        {/* Title */}
        <Typography variant="h2" color={colors.text.primary} style={styles.docTitle}>
          {doc.title}
        </Typography>

        {/* Description */}
        <Typography variant="p" color={colors.text.secondary} style={styles.docDescription}>
          {doc.description}
        </Typography>

        {/* Document Information - Collapsible */}
        <TouchableOpacity
          style={[styles.docInfoHeader, { borderBottomColor: colors.background.tertiary }]}
          onPress={() => setShowDocInfo(!showDocInfo)}
          activeOpacity={0.7}
        >
          <Typography variant="p" color={colors.text.primary} style={styles.docInfoTitle}>
            DOCUMENT INFORMATION
          </Typography>
          <Icon
            name={showDocInfo ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.text.muted}
          />
        </TouchableOpacity>

        {showDocInfo && (
          <View style={[styles.docInfoContent, { backgroundColor: colors.background.primary }]}>
            {/* Source */}
            <View style={styles.infoRow}>
              <View style={styles.infoIconWrap}>
                <Icon name="business-outline" size={18} color={Colors.accent} />
              </View>
              <View style={styles.infoTextWrap}>
                <Typography variant="span" color={colors.text.muted} style={styles.infoLabel}>
                  Source
                </Typography>
                <Typography variant="p" color={colors.text.primary} style={styles.infoValue}>
                  {doc.source}
                </Typography>
              </View>
            </View>

            <View style={[styles.infoSeparator, { backgroundColor: colors.background.tertiary }]} />

            {/* Published */}
            <View style={styles.infoRow}>
              <View style={styles.infoIconWrap}>
                <Icon name="calendar-outline" size={18} color={Colors.accent} />
              </View>
              <View style={styles.infoTextWrap}>
                <Typography variant="span" color={colors.text.muted} style={styles.infoLabel}>
                  Published
                </Typography>
                <Typography variant="p" color={colors.text.primary} style={styles.infoValue}>
                  {doc.date}
                </Typography>
              </View>
            </View>

            <View style={[styles.infoSeparator, { backgroundColor: colors.background.tertiary }]} />

            {/* Pages */}
            <View style={styles.infoRow}>
              <View style={styles.infoIconWrap}>
                <Icon name="document-text-outline" size={18} color={Colors.accent} />
              </View>
              <View style={styles.infoTextWrap}>
                <Typography variant="span" color={colors.text.muted} style={styles.infoLabel}>
                  Pages
                </Typography>
                <Typography variant="p" color={colors.text.primary} style={styles.infoValue}>
                  {doc.pages} pages
                </Typography>
              </View>
            </View>

            <View style={[styles.infoSeparator, { backgroundColor: colors.background.tertiary }]} />

            {/* File Size */}
            <View style={styles.infoRow}>
              <View style={styles.infoIconWrap}>
                <Icon name="folder-outline" size={18} color={Colors.accent} />
              </View>
              <View style={styles.infoTextWrap}>
                <Typography variant="span" color={colors.text.muted} style={styles.infoLabel}>
                  File Size
                </Typography>
                <Typography variant="p" color={colors.text.primary} style={styles.infoValue}>
                  {doc.size}
                </Typography>
              </View>
            </View>
          </View>
        )}

        {/* Page Navigation - Top */}
        <View style={[styles.pageNavBar, { backgroundColor: colors.background.primary }]}>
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
            <Typography variant="p" color={colors.text.primary} style={styles.pageNavCount}>
              Page {currentPage} of {doc.pages}
            </Typography>
            <Typography variant="span" color={colors.text.muted} style={styles.pageNavHint}>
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
              color={currentPage >= doc.pages ? colors.text.muted : Colors.accent}
              style={styles.pageNavText}
            >
              Next
            </Typography>
            <Icon
              name="chevron-forward"
              size={18}
              color={currentPage >= doc.pages ? colors.text.muted : Colors.accent}
            />
          </TouchableOpacity>
        </View>

        {/* Document Content Viewer */}
        <View style={[styles.contentViewer, { backgroundColor: colors.background.primary }]}>
          {/* Content header */}
          <View style={styles.contentHeader}>
            <Typography variant="span" color={colors.text.muted} style={styles.contentSource}>
              {doc.source}
            </Typography>
            <Typography variant="span" color={colors.text.muted} style={styles.contentPageNum}>
              Page {currentPage}
            </Typography>
          </View>

          {/* Teal left border content */}
          <View style={styles.contentBody}>
            <View style={styles.tealBorder} />
            <View style={styles.contentText}>
              <Typography variant="p" color={colors.text.primary} style={styles.contentParagraph}>
                {SAMPLE_CONTENT}
              </Typography>
            </View>
          </View>
        </View>

        {/* Document Footer */}
        <View style={[styles.docFooter, { backgroundColor: colors.background.primary }]}>
          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.footerTitle}
            numberOfLines={1}
          >
            {doc.title}
          </Typography>
          <Typography variant="span" color={colors.text.muted} style={styles.footerDate}>
            {doc.date}
          </Typography>
        </View>

        {/* Bottom Page Navigation */}
        <View style={[styles.bottomPageNav, { backgroundColor: colors.background.primary }]}>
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

          <Typography variant="p" color={colors.text.primary} style={styles.bottomNavCount}>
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
              color={currentPage >= doc.pages ? colors.text.muted : Colors.accent}
              style={styles.bottomNavText}
            >
              Next
            </Typography>
            <Icon
              name="chevron-forward"
              size={16}
              color={currentPage >= doc.pages ? colors.text.muted : Colors.accent}
            />
          </TouchableOpacity>
        </View>

        {/* Save for Offline Access Card */}
        <View style={styles.offlineCard}>
          <Typography variant="h3" color={Colors.white} style={styles.offlineTitle}>
            Save for Offline Access
          </Typography>
          <Typography variant="p" color="rgba(255,255,255,0.85)" style={styles.offlineDesc}>
            Access all {doc.pages} pages anytime, even without internet connection.
          </Typography>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveOffline}
            activeOpacity={0.7}
          >
            <Icon name="download-outline" size={18} color={Colors.primary} />
            <Typography variant="p" color={Colors.primary} style={styles.saveButtonText}>
              Save Document
            </Typography>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* WhatsApp FAB */}
      <TouchableOpacity style={styles.fab} onPress={openWhatsApp} activeOpacity={0.85}>
        <Icon name="logo-whatsapp" size={28} color={Colors.white} />
      </TouchableOpacity>

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />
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

  // Search Bar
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
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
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
  saveButtonText: {
    fontSize: 14,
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
