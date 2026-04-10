/**
 * Search Modal Component
 * Full-screen search overlay with category filters and live results
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from './Typography';
import { SearchBar } from './SearchBar';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { Article } from '../types/home.types';
import { HomeService } from '../services/HomeService';
import SearchIcon from '../assets/Icon.svg';

type SearchSource =
  | 'all'
  | 'factChecks'
  | 'explainers'
  | 'dataSojo'
  | 'blog'
  | 'documents'
  | 'policies'
  | 'elections';

interface SearchModalProps {
  visible: boolean;
  onClose: () => void;
  onArticlePress?: (articleId: string) => void;
  source?: SearchSource;
  /** Pass already-fetched articles to skip the internal fetch */
  initialArticles?: Article[];
}

const VERDICT_COLORS: Record<string, string> = {
  True: '#1F9254',
  False: '#DC2626',
  Misleading: '#D97706',
  Unverified: '#6B7280',
};

const isFactCheck = (category: string) =>
  category.startsWith('FC') ||
  category.toLowerCase().replace(/[\s-]/g, '').includes('factcheck');

const isExplainer = (category: string) =>
  category.startsWith('EX') || category.toLowerCase().includes('explainer');

const getCategoryLabel = (category: string): string => {
  if (isFactCheck(category)) return 'Fact-Checks';
  if (isExplainer(category)) return 'Explainers';
  return category;
};

export const SearchModal: React.FC<SearchModalProps> = ({
  visible,
  onClose,
  onArticlePress,
  source = 'all',
  initialArticles,
}) => {
  const { darkMode, colors: themeColors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [articles, setArticles] = useState<Article[]>(initialArticles ?? []);

  // Derive filters dynamically from fetched articles
  const categoryFilters = useMemo(() => {
    if (articles.length === 0) return [{ key: 'All', label: 'All' }];

    const unique = new Set<string>();
    articles.forEach(a => {
      if (a.category) unique.add(a.category);
    });
    const cats = Array.from(unique).sort();

    if (source === 'all') {
      // Group into top-level buckets
      const buckets = new Set<string>();
      cats.forEach(c => {
        if (isFactCheck(c)) buckets.add('Fact-Checks');
        else if (isExplainer(c)) buckets.add('Explainers');
        else buckets.add(c);
      });
      return [
        { key: 'All', label: 'All' },
        ...Array.from(buckets)
          .sort()
          .map(b => ({ key: b, label: b })),
      ];
    }

    // factChecks / explainers / others: show actual subcategories
    return [
      { key: 'All', label: 'All' },
      ...cats.map(c => ({ key: c, label: c })),
    ];
  }, [articles, source]);

  useEffect(() => {
    if (visible) {
      setSearchQuery('');
      setActiveFilter('All');

      // If parent already supplied articles, sync them and skip fetching
      if (initialArticles) {
        setArticles(initialArticles);
        return;
      }

      const service = new HomeService();
      const fetchBySource = (): Promise<Article[]> => {
        switch (source) {
          case 'factChecks':
            return service.fetchArticles();
          case 'explainers':
            return service.fetchExplainerArticles();
          case 'dataSojo':
            return service.fetchDataSojoArticles();
          default:
            return Promise.all([
              service.fetchArticles(),
              service.fetchExplainerArticles(),
              service.fetchDataSojoArticles(),
            ]).then(([fc, ex, ds]) => [...fc, ...ex, ...ds]);
        }
      };

      fetchBySource().then(setArticles);
    }
  }, [visible, source, initialArticles]);

  // Keep in sync if parent's article list updates while modal is open
  useEffect(() => {
    if (initialArticles) {
      setArticles(initialArticles);
    }
  }, [initialArticles]);

  const matchesFilter = useCallback(
    (article: Article) => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Fact-Checks') return isFactCheck(article.category);
      if (activeFilter === 'Explainers') return isExplainer(article.category);
      return article.category === activeFilter;
    },
    [activeFilter],
  );

  const results = articles.filter(article => {
    if (!matchesFilter(article)) return false;

    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    return (
      article.title.toLowerCase().includes(query) ||
      article.excerpt?.toLowerCase().includes(query)
    );
  });

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          style={[
            styles.container,
            {
              backgroundColor: darkMode
                ? themeColors.background.primary
                : Colors.primary,
            },
            darkMode && {
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.15)',
            },
          ]}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Header */}
          <View
            style={[
              styles.header,
              {
                backgroundColor: darkMode
                  ? themeColors.background.tertiary
                  : 'transparent',
              },
            ]}
          >
            <View style={styles.headerTop}>
              <TouchableOpacity onPress={onClose}>
                <Icon name="close" size={26} color="#fff" />
              </TouchableOpacity>
              <Typography variant="h3" color="#fff" style={styles.headerTitle}>
                Search Articles
              </Typography>
            </View>

            {/* Search Input */}
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search fact-checks, topics, people.."
              autoFocus
              style={
                darkMode
                  ? { backgroundColor: themeColors.background.tertiary }
                  : undefined
              }
            />

            {/* Filter Label */}
            <Typography variant="p" color="#fff" style={styles.filterTitle}>
              Filter by category
            </Typography>
          </View>

          {/* Filter Pills */}
          <View
            style={[
              styles.filterRow,
              {
                backgroundColor: darkMode
                  ? themeColors.background.primary
                  : '#F3F4F6',
              },
            ]}
          >
            {categoryFilters.map(filter => {
              const isActive = filter.key === activeFilter;
              return (
                <TouchableOpacity
                  key={filter.key}
                  style={[
                    styles.filterPill,
                    darkMode && {
                      backgroundColor: themeColors.background.tertiary,
                      borderColor: themeColors.background.tertiary,
                    },
                    isActive && styles.filterPillActive,
                    isActive && { borderColor: Colors.primary },
                  ]}
                  onPress={() => setActiveFilter(filter.key)}
                >
                  <Typography
                    variant="span"
                    color={isActive ? '#fff' : themeColors.text.primary}
                    style={styles.filterText}
                  >
                    {filter.label}
                  </Typography>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Results */}
          <ScrollView
            style={[
              styles.resultsContainer,
              {
                backgroundColor: darkMode
                  ? themeColors.background.secondary
                  : '#fff',
              },
            ]}
            contentContainerStyle={[
              { padding: 20 },
              !searchQuery.trim() &&
                results.length === 0 &&
                styles.emptyContentContainer,
              searchQuery.trim() &&
                results.length === 0 &&
                styles.emptyContentContainer,
            ]}
            showsVerticalScrollIndicator={false}
          >
            {articles.length === 0 && !searchQuery.trim() ? (
              /* Empty / Initial State */
              <View style={styles.emptyState}>
                <SearchIcon
                  width={48}
                  height={48}
                  style={{ marginBottom: 16 }}
                />
                <Typography
                  style={{
                    ...styles.emptySubtitle,
                    color: themeColors.text.muted,
                  }}
                >
                  Start typing to search for fact-checks,{'\n'}explainers, and
                  more
                </Typography>
              </View>
            ) : results.length === 0 ? (
              /* No Results State */
              <View style={styles.emptyState}>
                <SearchIcon
                  width={48}
                  height={48}
                  style={{ marginBottom: 16 }}
                />
                <Typography
                  style={{
                    ...styles.emptyTitle,
                    color: themeColors.text.primary,
                  }}
                >
                  No results found
                </Typography>
                <Typography
                  style={{
                    ...styles.emptySubtitle,
                    color: themeColors.text.muted,
                  }}
                >
                  Try different keywords"{searchQuery || activeFilter}" or
                  adjust your filters.
                </Typography>
              </View>
            ) : (
              /* Results List */
              <>
                <Typography
                  style={{
                    ...styles.resultsCount,
                    color: themeColors.text.muted,
                  }}
                >
                  {results.length} result{results.length !== 1 ? 's' : ''} found
                </Typography>

                {results.map(article => (
                  <TouchableOpacity
                    key={article.id}
                    style={[
                      styles.resultCard,
                      { backgroundColor: themeColors.background.primary },
                    ]}
                    onPress={() => onArticlePress?.(article.id)}
                    activeOpacity={0.85}
                  >
                    {article.imageUrl ? (
                      <Image
                        source={{ uri: article.imageUrl }}
                        style={styles.resultImage}
                      />
                    ) : (
                      <View
                        style={[
                          styles.resultImagePlaceholder,
                          { backgroundColor: themeColors.background.tertiary },
                        ]}
                      />
                    )}

                    <View style={{ flex: 1 }}>
                      <View style={styles.badgeRow}>
                        <View style={styles.categoryBadge}>
                          <Typography style={styles.badgeText}>
                            {getCategoryLabel(article.category)}
                          </Typography>
                        </View>

                        {article.verdict && (
                          <View
                            style={[
                              styles.verdictBadge,
                              {
                                backgroundColor:
                                  VERDICT_COLORS[article.verdict] || '#111',
                              },
                            ]}
                          >
                            <Typography style={styles.badgeText}>
                              {article.verdict.toUpperCase()}
                            </Typography>
                          </View>
                        )}
                      </View>

                      <Typography
                        numberOfLines={2}
                        style={{
                          ...styles.resultTitle,
                          color: themeColors.text.primary,
                        }}
                      >
                        {article.title}
                      </Typography>

                      {article.excerpt && (
                        <Typography
                          numberOfLines={1}
                          style={{
                            ...styles.resultExcerpt,
                            color: themeColors.text.muted,
                          }}
                        >
                          {article.excerpt}
                        </Typography>
                      )}

                      <View style={styles.metaRow}>
                        {article.authors && article.authors.length > 0 && (
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              marginRight: 4,
                            }}
                          >
                            {article.authors.slice(0, 3).map((author, i) =>
                              author.avatarUrl ? (
                                <Image
                                  key={i}
                                  source={{ uri: author.avatarUrl }}
                                  style={{
                                    width: 20,
                                    height: 20,
                                    borderRadius: 10,
                                    borderWidth: 1.5,
                                    borderColor: themeColors.background.primary,
                                    marginLeft: i === 0 ? 0 : -6,
                                  }}
                                />
                              ) : (
                                <View
                                  key={i}
                                  style={{
                                    width: 20,
                                    height: 20,
                                    borderRadius: 10,
                                    backgroundColor: '#9CA3AF',
                                    borderWidth: 1.5,
                                    borderColor: themeColors.background.primary,
                                    marginLeft: i === 0 ? 0 : -6,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                  }}
                                >
                                  <Icon name="person" size={10} color="#fff" />
                                </View>
                              ),
                            )}
                          </View>
                        )}
                        <Typography
                          style={{
                            ...styles.metaText,
                            color: themeColors.text.muted,
                          }}
                        >
                          {article.date}
                        </Typography>
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <Icon
                            name="time-outline"
                            size={12}
                            color={themeColors.text.muted}
                          />
                          <Typography
                            style={{
                              ...styles.metaText,
                              color: themeColors.text.muted,
                            }}
                          >
                            {article.readTime}
                          </Typography>
                        </View>
                        <Icon
                          name="bookmark-outline"
                          size={18}
                          color={themeColors.text.muted}
                        />
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
  },

  container: {
    width: '100%',
    maxHeight: '90%',
    borderRadius: 20,
    backgroundColor: Colors.primary,
    overflow: 'hidden',
  },

  header: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
  },

  filterTitle: {
    fontSize: 15,
    fontWeight: '600',
  },

  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    padding: 20,
    backgroundColor: '#fff',
  },

  filterPill: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 24,
    minHeight: 44,
    justifyContent: 'center',
  },

  filterPillActive: {
    backgroundColor: Colors.primary,
  },

  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },

  resultsContainer: {
    flexShrink: 1,
    backgroundColor: '#F8F9FB',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  resultsCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 20,
  },

  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
    flexDirection: 'row',
    gap: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },

  resultImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
    flexShrink: 0,
  },

  resultImagePlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
    flexShrink: 0,
  },

  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },

  categoryBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },

  verdictBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },

  resultTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },

  resultExcerpt: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 6,
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },

  metaText: {
    fontSize: 12,
    color: '#6B7280',
  },

  // Empty / No Results States
  emptyContentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },

  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
  },

  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },

  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
  },

  emptyHints: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },

  hintChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },

  hintText: {
    fontSize: 13,
    fontWeight: '500',
  },
});

export default SearchModal;
