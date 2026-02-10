/**
 * Documents View Component
 * Displays official documents with filtering and metadata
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

interface DocumentsViewProps {
  onBack?: () => void;
  onDocumentPress?: (document: DocumentItem) => void;
}

type DocumentCategory =
  | 'Press Releases'
  | 'Circulars'
  | 'Legislations'
  | 'Reports'
  | 'Other Publications';

interface DocumentItem {
  id: string;
  title: string;
  description: string;
  category: DocumentCategory;
  source: string;
  size: string;
  pages: number;
  date: string;
  verified: boolean;
  previewUrl: string;
}

interface FilterOption {
  key: 'all' | DocumentCategory;
  label: string;
  icon: string;
}

const FILTERS: FilterOption[] = [
  { key: 'all', label: 'All Documents', icon: 'layers-outline' },
  { key: 'Press Releases', label: 'Press Releases', icon: 'newspaper-outline' },
  { key: 'Circulars', label: 'Circulars', icon: 'clipboard-outline' },
  { key: 'Legislations', label: 'Legislations', icon: 'scale-outline' },
  { key: 'Reports', label: 'Reports', icon: 'stats-chart-outline' },
  { key: 'Other Publications', label: 'Other Publications', icon: 'document-text-outline' },
];

const DOCUMENTS: DocumentItem[] = [
  {
    id: '1',
    title: 'National Electoral Commission - 2026 General Election Guidelines',
    description: 'Official guidelines for the upcoming 2026 general elections including timelines, requirements, and protocols for polling stations.',
    category: 'Press Releases',
    source: 'National Electoral Commission',
    size: '2.4 MB',
    pages: 24,
    date: 'Jan 15, 2026',
    verified: true,
    previewUrl: 'https://example.com/documents/election-guidelines.pdf',
  },
  {
    id: '2',
    title: 'Ministry of Health Circular - COVID-19 Updated Protocols',
    description: 'Updated health and safety protocols for public gatherings, transport, and workplaces following new WHO guidance.',
    category: 'Circulars',
    source: 'Ministry of Health',
    size: '1.2 MB',
    pages: 8,
    date: 'Feb 1, 2026',
    verified: true,
    previewUrl: 'https://example.com/documents/health-circular.pdf',
  },
  {
    id: '3',
    title: 'Public Procurement Amendment Bill 2026',
    description: 'Proposed amendments to the national procurement framework with detailed clauses and compliance requirements for agencies.',
    category: 'Legislations',
    source: 'Parliament of Uganda',
    size: '3.6 MB',
    pages: 32,
    date: 'Jan 9, 2026',
    verified: true,
    previewUrl: 'https://example.com/documents/procurement-bill.pdf',
  },
  {
    id: '4',
    title: 'National Budget Policy Statement FY2026/27',
    description: 'Summary of fiscal priorities, expenditure ceilings, and sector allocations presented ahead of the national budget reading.',
    category: 'Reports',
    source: 'Ministry of Finance, Planning and Economic Development',
    size: '4.1 MB',
    pages: 28,
    date: 'Dec 28, 2025',
    verified: true,
    previewUrl: 'https://example.com/documents/budget-policy.pdf',
  },
  {
    id: '5',
    title: 'Education Sector Performance Report 2025',
    description: 'Annual performance review covering enrolment, infrastructure development, and key education indicators across all regions.',
    category: 'Reports',
    source: 'Ministry of Education and Sports',
    size: '2.8 MB',
    pages: 40,
    date: 'Nov 18, 2025',
    verified: true,
    previewUrl: 'https://example.com/documents/education-report.pdf',
  },
  {
    id: '6',
    title: 'Uganda Revenue Authority Taxpayer Notice - Digital Services VAT',
    description: 'Guidance notice clarifying VAT obligations for local and foreign digital service providers, including compliance timelines.',
    category: 'Circulars',
    source: 'Uganda Revenue Authority',
    size: '950 KB',
    pages: 6,
    date: 'Oct 3, 2025',
    verified: true,
    previewUrl: 'https://example.com/documents/ura-notice.pdf',
  },
  {
    id: '7',
    title: 'National Labour Code Amendment Draft 2026',
    description: 'Draft legislation proposing updates to worker protections, leave policies, and occupational safety standards.',
    category: 'Legislations',
    source: 'Ministry of Gender, Labour and Social Development',
    size: '3.1 MB',
    pages: 36,
    date: 'Sep 27, 2025',
    verified: true,
    previewUrl: 'https://example.com/documents/labour-code.pdf',
  },
  {
    id: '8',
    title: 'Cabinet Statement on National Infrastructure Priorities',
    description: 'Press communication outlining strategic infrastructure investments and timelines for flagship transport projects.',
    category: 'Other Publications',
    source: 'Office of the Prime Minister',
    size: '1.9 MB',
    pages: 12,
    date: 'Aug 14, 2025',
    verified: true,
    previewUrl: 'https://example.com/documents/infrastructure-statement.pdf',
  },
];

const getCategoryColors = (category: DocumentCategory) => {
  switch (category) {
    case 'Press Releases':
      return { background: '#102B4C', text: Colors.white };
    case 'Circulars':
      return { background: '#0F3B4C', text: Colors.white };
    case 'Legislations':
      return { background: '#1B3A4B', text: Colors.white };
    case 'Reports':
      return { background: Colors.accent, text: Colors.white };
    case 'Other Publications':
      return { background: '#0F4A6A', text: Colors.white };
    default:
      return { background: Colors.primary, text: Colors.white };
  }
};

const VerifiedBadge: React.FC = () => (
  <View style={styles.verifiedBadge}>
    <Icon name="shield-checkmark" size={14} color="#1F9254" />
    <Typography variant="span" color="#1F9254" style={styles.verifiedText}>
      Verified
    </Typography>
  </View>
);

const DocumentCard: React.FC<{
  item: DocumentItem;
  onDocumentPress: (document: DocumentItem) => void;
  cardBg: string;
  textColor: string;
  secondaryColor: string;
  mutedColor: string;
  dividerColor: string;
}> = ({ item, onDocumentPress, cardBg, textColor, secondaryColor, mutedColor, dividerColor }) => {
  const categoryColors = getCategoryColors(item.category);

  return (
    <View style={[styles.documentCard, { backgroundColor: cardBg }]}>
      {/* Header: Category + Verified */}
      <View style={styles.cardHeader}>
        <View style={[styles.categoryBadge, { backgroundColor: categoryColors.background }]}>
          <Typography variant="span" color={categoryColors.text} style={styles.categoryLabel}>
            {item.category}
          </Typography>
        </View>
        {item.verified && <VerifiedBadge />}
      </View>

      {/* Title */}
      <Typography variant="h3" color={textColor} style={styles.documentTitle}>
        {item.title}
      </Typography>

      {/* Description */}
      <Typography
        variant="span"
        color={secondaryColor}
        style={styles.documentDescription}
        numberOfLines={2}
      >
        {item.description}
      </Typography>

      {/* Meta: source, size, pages, chevron */}
      <View style={styles.metaRow}>
        <Typography variant="span" color={mutedColor} style={styles.metaText}>
          {item.source}
        </Typography>
        <Typography variant="span" color={mutedColor} style={styles.metaText}>
          {item.size}
        </Typography>
        <Typography variant="span" color={mutedColor} style={styles.metaText}>
          {item.pages} pages
        </Typography>
        <Icon name="chevron-forward" size={18} color={mutedColor} />
      </View>

      {/* Divider */}
      <View style={[styles.cardDivider, { backgroundColor: dividerColor }]} />

      {/* Footer: date + preview */}
      <View style={styles.cardFooter}>
        <Typography variant="span" color={mutedColor} style={styles.dateText}>
          {item.date}
        </Typography>
        <TouchableOpacity
          style={styles.previewButton}
          onPress={() => onDocumentPress(item)}
          activeOpacity={0.7}
        >
          <Icon name="eye-outline" size={18} color={Colors.primary} />
          <Typography variant="span" color={Colors.primary} style={styles.previewText}>
            Preview
          </Typography>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const DocumentsView: React.FC<DocumentsViewProps> = ({ onDocumentPress }) => {
  const { colors } = useTheme();
  const [activeFilter, setActiveFilter] = React.useState<FilterOption['key']>('all');
  const [showSearchModal, setShowSearchModal] = React.useState(false);

  const filteredDocuments = React.useMemo(() => {
    return DOCUMENTS.filter(doc => {
      return activeFilter === 'all' || doc.category === activeFilter;
    });
  }, [activeFilter]);

  const handleDocumentPress = (document: DocumentItem) => {
    if (onDocumentPress) {
      onDocumentPress(document);
    } else if (document.previewUrl) {
      Linking.openURL(document.previewUrl);
    }
  };

  const openWhatsApp = () => {
    const phone = '256726313565';
    const message = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url);
  };

  const dividerColor = colors.background.primary === '#FFFFFF' ? '#F0F0F0' : colors.background.tertiary;

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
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

        {/* Surface Card */}
        <View style={[styles.surface, { backgroundColor: colors.background.primary }]}>
          {/* Title + Subtitle */}
          <View style={styles.titleSection}>
            <Typography variant="h2" color={colors.text.primary} style={styles.title}>
              Document Repository
            </Typography>
            <Typography variant="span" color={colors.text.muted} style={styles.subtitle}>
              Official government documents and publications
            </Typography>
          </View>

          {/* Thin divider */}
          <View style={[styles.sectionDivider, { backgroundColor: dividerColor }]} />

          {/* Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersRow}
          >
            {FILTERS.map(item => {
              const isActive = item.key === activeFilter;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.filterChip,
                    { backgroundColor: colors.background.primary, borderColor: dividerColor },
                    isActive && styles.filterChipActive,
                  ]}
                  onPress={() => setActiveFilter(item.key)}
                  activeOpacity={0.7}
                >
                  <Icon
                    name={item.icon}
                    size={18}
                    color={isActive ? Colors.white : colors.text.primary}
                  />
                  <Typography
                    variant="span"
                    color={isActive ? Colors.white : colors.text.primary}
                    style={styles.filterText}
                  >
                    {item.label}
                  </Typography>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Thin divider */}
          <View style={[styles.sectionDivider, { backgroundColor: dividerColor }]} />

          {/* Count + Verified Sources */}
          <View style={styles.countRow}>
            <Typography variant="span" color={colors.text.muted} style={styles.countText}>
              {filteredDocuments.length} document{filteredDocuments.length !== 1 ? 's' : ''}
            </Typography>
            <View style={styles.verifiedSourcesChip}>
              <Icon name="shield-checkmark" size={16} color="#1F9254" style={styles.verifiedIcon} />
              <Typography variant="span" color="#1F9254" style={styles.verifiedSourcesText}>
                Verified sources
              </Typography>
            </View>
          </View>

          {/* Document Cards */}
          <View style={styles.cardsContainer}>
            {filteredDocuments.length === 0 ? (
              <View style={styles.emptyState}>
                <Icon name="folder-open-outline" size={48} color={colors.text.muted} />
                <Typography variant="p" color={colors.text.muted} style={styles.emptyText}>
                  No documents found
                </Typography>
              </View>
            ) : (
              filteredDocuments.map(doc => (
                <DocumentCard
                  key={doc.id}
                  item={doc}
                  onDocumentPress={handleDocumentPress}
                  cardBg={colors.background.primary}
                  textColor={colors.text.primary}
                  secondaryColor={colors.text.secondary}
                  mutedColor={colors.text.muted}
                  dividerColor={dividerColor}
                />
              ))
            )}
          </View>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },

  // Search
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },

  // Surface
  surface: {
    paddingBottom: 100,
  },

  // Title
  titleSection: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },

  // Divider
  sectionDivider: {
    height: 1,
    marginHorizontal: 20,
  },

  // Filters
  filtersRow: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    marginRight: 12,
    borderWidth: 1,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    elevation: 2,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },

  // Count + Verified row
  countRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  countText: {
    fontSize: 14,
  },
  verifiedSourcesChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verifiedIcon: {
    marginRight: 6,
  },
  verifiedSourcesText: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Cards
  cardsContainer: {
    paddingHorizontal: 20,
  },
  documentCard: {
    marginBottom: 18,
    borderRadius: 18,
    padding: 18,
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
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
  documentTitle: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 8,
  },
  documentDescription: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 14,
  },
  metaText: {
    fontSize: 12,
  },
  cardDivider: {
    height: 1,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 13,
  },
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewText: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Empty
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 18,
    right: 18,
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
