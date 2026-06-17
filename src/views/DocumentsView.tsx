/**
 * Documents View Component
 * Displays official documents with filtering and metadata
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchBar } from '../components/SearchBar';
import { Footer } from '../components/Footer';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { fetchRepositoryDocuments } from '../services';
import {
  getFromCache,
  saveToCache,
  CACHE_KEYS,
} from '../services/CacheService';

interface DocumentsViewProps {
  onBack?: () => void;
  onDocumentPress?: (document: DocumentItem) => void;
  initialFilter?: FilterOption['key'];
}

type DocumentCategory =
  | 'Press Releases'
  | 'Circulars'
  | 'Legislations'
  | 'Reports'
  | 'Academics'
  | 'Other Publications';

interface DocumentItem {
  id: string;
  title: string;
  description: string;
  content?: string;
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
  { key: 'Academics', label: 'Academics', icon: 'book-outline' },
  {
    key: 'Other Publications',
    label: 'Other Publications',
    icon: 'document-text-outline',
  },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

const stripHtml = (html: string | undefined): string => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').trim();
};

const mapCategory = (raw: string): DocumentCategory => {
  const lower = raw.toLowerCase();
  if (lower.includes('press')) return 'Press Releases';
  if (lower.includes('circular')) return 'Circulars';
  if (lower.includes('legisl')) return 'Legislations';
  if (lower.includes('report')) return 'Reports';
  if (lower.includes('academic')) return 'Academics';
  return 'Other Publications';
};

const formatDocDate = (dateString: string | undefined): string => {
  if (!dateString) return 'Recent';
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
};

const humanizeSlug = (str: string): string => {
  if (!str) return '';
  // Only humanize if it looks like a slug/filename (no spaces, has dashes/underscores)
  if (!str.includes(' ') && /^[\w\-.]+$/.test(str)) {
    return str
      .replace(/[_\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\b\w/g, c => c.toUpperCase());
  }
  return str;
};

const decodeHtmlEntities = (str: string): string =>
  str
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#8216;/g, '\u2018')
    .replace(/&#8217;/g, '\u2019')
    .replace(/&#8220;/g, '\u201C')
    .replace(/&#8221;/g, '\u201D')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');

const mapRestDocToDocument = (item: any): DocumentItem => {
  // Title: REST API wraps it in { rendered: string }, may contain HTML entities
  const rawTitle =
    typeof item.title === 'string' ? item.title : item.title?.rendered ?? '';
  const cleanTitle = decodeHtmlEntities(stripHtml(rawTitle)).trim();
  // Fall back to humanized slug if title is empty
  const title = cleanTitle || humanizeSlug(item.slug || '') || 'Untitled';
  // Humanize slug-like titles (no spaces, contains only slug chars)
  const finalTitle = humanizeSlug(title);

  // Excerpt / description
  const description =
    stripHtml(item.excerpt?.rendered) ||
    stripHtml(item.content?.rendered?.substring(0, 300)) ||
    '';

  // Full content (stripped of HTML tags)
  const content = stripHtml(item.content?.rendered) || '';

  // Category: extracted from class_list — WordPress adds a class like
  // "publication_type-press-releases", "publication_type-reports", etc.
  const classList: string[] = item.class_list || [];
  const pubClass = classList.find((c: string) =>
    c.startsWith('publication_type-'),
  );
  const rawCategory = pubClass
    ? pubClass.replace('publication_type-', '').replace(/-/g, ' ')
    : '';

  // Author: from embedded author
  const source = item._embedded?.author?.[0]?.name || 'ClarityDesk';

  // Try to get direct PDF URL from embedded attachments first
  const attachments: any[] = item._embedded?.['wp:attachment']?.[0] || [];
  const pdfAttachment = Array.isArray(attachments)
    ? attachments.find(
        (a: any) =>
          a.mime_type === 'application/pdf' ||
          (typeof a.source_url === 'string' && a.source_url.endsWith('.pdf')),
      )
    : null;
  const previewUrl = pdfAttachment?.source_url || item.link || '';

  return {
    id: String(item.id),
    title: finalTitle,
    description,
    content,
    category: mapCategory(rawCategory),
    source,
    size: 'N/A',
    pages: 0,
    date: formatDocDate(item.date),
    verified: true,
    previewUrl,
  };
};

// ─────────────────────────────────────────────────────────────────────────────

const getCategoryColors = (category: DocumentCategory) => {
  switch (category) {
    case 'Press Releases':
      return { background: '#0F3D5E', text: Colors.white }; // Blue

    case 'Circulars':
      return { background: '#0F766E', text: Colors.white }; // Teal

    case 'Legislations':
      return { background: '#92400E', text: Colors.white }; // Brown/Amber

    case 'Reports':
      return { background: '#7E22CE', text: Colors.white }; // Purple

    case 'Academics':
      return { background: '#0369A1', text: Colors.white }; // Sky Blue

    case 'Other Publications':
      return { background: '#475569', text: Colors.white }; // Slate

    default:
      return { background: Colors.primary, text: Colors.white };
  }
};

const getFilterColor = (key: string) => {
  switch (key) {
    case 'Press Releases':
      return '#0F3D5E';

    case 'Circulars':
      return '#0F766E';

    case 'Legislations':
      return '#7C3E00';

    case 'Reports':
      return '#5B21B6';

    case 'Academics':
      return '#0369A1';

    case 'Other Publications':
      return '#475569';

    default:
      return '#334155';
  }
};

// ─────────────────────────────────────────────────────────────────────────────

const DocumentCard: React.FC<{
  item: DocumentItem;
  onDocumentPress: (document: DocumentItem) => void;
  cardBg: string;
  textColor: string;
  mutedColor: string;
  dividerColor: string;
}> = ({
  item,
  onDocumentPress,
  cardBg,
  textColor,
  mutedColor,
  dividerColor,
}) => {
  const categoryColors = getCategoryColors(item.category);

  return (
    <View style={[styles.documentCard, { backgroundColor: cardBg }]}>
      {/* Badges row */}
      <View style={styles.badgeRow}>
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: categoryColors.background + '18' },
          ]}
        >
          <Typography
            variant="span"
            color={categoryColors.background}
            style={styles.categoryLabel}
          >
            {item.category}
          </Typography>
        </View>
        {item.verified && (
          <View style={styles.verifiedBadge}>
            <Icon name="shield-checkmark" size={12} color="#1F9254" />
            <Typography
              variant="span"
              color="#1F9254"
              style={styles.verifiedText}
            >
              Verified
            </Typography>
          </View>
        )}
      </View>

      {/* Title */}
      <Typography
        variant="h3"
        color={textColor}
        style={styles.documentTitle}
        numberOfLines={3}
      >
        {item.title}
      </Typography>

      {/* Description (when available) */}
      {!!item.description && (
        <Typography
          variant="span"
          color={mutedColor}
          style={styles.documentDescription}
          numberOfLines={2}
        >
          {item.description}
        </Typography>
      )}

      {/* Meta row */}
      <View style={styles.cardFooterLeft}>
        <Icon name="person-outline" size={13} color={mutedColor} />
        <Typography variant="span" color={mutedColor} style={styles.metaText}>
          {item.source}
        </Typography>
        <View style={styles.dotSep} />
        <Icon name="calendar-outline" size={13} color={mutedColor} />
        <Typography variant="span" color={mutedColor} style={styles.metaText}>
          {item.date}
        </Typography>
      </View>

      {/* Divider */}
      <View style={[styles.cardDivider, { backgroundColor: dividerColor }]} />

      {/* View Document button */}
      <TouchableOpacity
        style={[
          styles.viewDocBtn,
          { backgroundColor: categoryColors.background },
        ]}
        onPress={() => onDocumentPress(item)}
        activeOpacity={0.8}
      >
        <Typography
          variant="span"
          color={Colors.white}
          style={styles.viewDocBtnText}
        >
          View Document
        </Typography>
      </TouchableOpacity>
    </View>
  );
};

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  onDocumentPress,
  initialFilter = 'all',
}) => {
  const { colors } = useTheme();
  const [activeFilter, setActiveFilter] =
    useState<FilterOption['key']>(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveFilter(initialFilter);
  }, [initialFilter]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      // 1. Serve prefetched cache immediately so the loading state clears
      //    without waiting for the network.
      const cachedRaw = await getFromCache<any[]>(
        CACHE_KEYS.DOCUMENTS,
        Infinity,
      );
      if (cachedRaw && cachedRaw.length > 0 && !cancelled) {
        const mapped = cachedRaw.flatMap((item: any) => {
          try {
            return [mapRestDocToDocument(item)];
          } catch {
            return [];
          }
        });
        setDocuments(mapped);
        setLoading(false);
      }

      // 2. Background refresh — silently update with fresh data
      try {
        const pages = await fetchRepositoryDocuments();
        if (!cancelled) {
          const mapped = pages.flatMap((item: any) => {
            try {
              return [mapRestDocToDocument(item)];
            } catch (error) {
              console.error('DocumentsView: Error mapping item:', error);
              return [];
            }
          });
          setDocuments(mapped);
          saveToCache(CACHE_KEYS.DOCUMENTS, pages);
        }
      } catch (error) {
        console.error('DocumentsView: Error fetching documents:', error);
        if (!cancelled && !cachedRaw) {
          // Last resort: serve stale/expired cache when fully offline
          const staleRaw = await getFromCache<any[]>(
            CACHE_KEYS.DOCUMENTS,
            Infinity,
          );
          if (staleRaw && staleRaw.length > 0 && !cancelled) {
            const staleMapped = staleRaw.flatMap((item: any) => {
              try {
                return [mapRestDocToDocument(item)];
              } catch {
                return [];
              }
            });
            setDocuments(staleMapped);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredDocuments = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter(doc => {
      const matchesCategory =
        activeFilter === 'all' || doc.category === activeFilter;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.source.toLowerCase().includes(q)
      );
    });
  }, [documents, activeFilter, searchQuery]);

  const handleDocumentPress = (document: DocumentItem) => {
    if (onDocumentPress) {
      onDocumentPress(document);
    } else if (document.previewUrl) {
      Linking.openURL(document.previewUrl);
    }
  };

  const dividerColor =
    colors.background.primary === '#FFFFFF'
      ? '#F0F0F0'
      : colors.background.tertiary;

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
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search documents..."
          autoFocus={false}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Surface Card */}
        <View
          style={[
            styles.surface,
            { backgroundColor: colors.background.secondary },
          ]}
        >
          {/* Title + Subtitle */}
          <View
            style={[
              styles.titleSection,
              { backgroundColor: colors.background.primary },
            ]}
          >
            <Typography
              variant="h2"
              color={colors.text.primary}
              style={styles.title}
            >
              Document Repository
            </Typography>
            <Typography
              variant="span"
              color={colors.text.muted}
              style={styles.subtitle}
            >
              Official government documents and publications
            </Typography>
          </View>

          {/* Thin divider */}
          <View
            style={[styles.sectionDivider, { backgroundColor: dividerColor }]}
          />

          {/* Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ backgroundColor: colors.background.primary }}
            contentContainerStyle={styles.filtersRow}
          >
            {FILTERS.map(item => {
              const isActive = item.key === activeFilter;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: isActive
                        ? getFilterColor(item.key)
                        : colors.background.primary,
                      borderColor: isActive
                        ? getFilterColor(item.key)
                        : dividerColor,
                    },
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
          <View
            style={[styles.sectionDivider, { backgroundColor: dividerColor }]}
          />

          {/* Count + Verified Sources */}
          <View
            style={[
              styles.countRow,
              { backgroundColor: colors.background.primary },
            ]}
          >
            <Typography
              variant="span"
              color={colors.text.muted}
              style={styles.countText}
            >
              {filteredDocuments.length} document
              {filteredDocuments.length !== 1 ? 's' : ''}
            </Typography>
            <View style={styles.verifiedSourcesChip}>
              <Icon
                name="shield-checkmark"
                size={16}
                color="#1F9254"
                style={styles.verifiedIcon}
              />
              <Typography
                variant="span"
                color="#1F9254"
                style={styles.verifiedSourcesText}
              >
                Verified sources
              </Typography>
            </View>
          </View>

          {/* Document Cards */}
          <View style={styles.cardsContainer}>
            {loading ? (
              <ActivityIndicator
                size="large"
                color={Colors.accent}
                style={styles.loader}
              />
            ) : filteredDocuments.length === 0 ? (
              <View style={styles.emptyState}>
                <Icon
                  name="folder-open-outline"
                  size={48}
                  color={colors.text.muted}
                />
                <Typography
                  variant="p"
                  color={colors.text.muted}
                  style={styles.emptyText}
                >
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
                  mutedColor={colors.text.muted}
                  dividerColor={dividerColor}
                />
              ))
            )}
          </View>
        </View>
        <Footer />
      </ScrollView>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={styles.fab} activeOpacity={0.85} />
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

  // Surface
  surface: {
    paddingBottom: 24,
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
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  documentCard: {
    marginBottom: 14,
    borderRadius: 16,
    padding: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
    alignItems: 'center',
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#E8F5ED',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '600',
  },
  documentTitle: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 10,
  },
  documentDescription: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  cardFooterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  dotSep: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#BBBBBB',
    marginHorizontal: 2,
  },
  metaText: {
    fontSize: 12,
  },
  cardDivider: {
    height: 1,
    marginBottom: 12,
  },
  viewDocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  viewDocBtnText: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },

  // Loading
  loader: {
    paddingVertical: 60,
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
