/**
 * Search Modal Component
 * Full-screen search overlay with category filters and live results
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from './Typography';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { Article } from '../types/home.types';
import { HomeService } from '../services/HomeService';
import SearchIcon from '../assets/Icon.svg';

interface SearchModalProps {
  visible: boolean;
  onClose: () => void;
  onArticlePress?: (articleId: string) => void;
}

const CATEGORY_FILTERS = [
  { key: 'All', label: 'All' },
  { key: 'Fact-Checks', label: 'Fact-Checks' },
  { key: 'Explainers', label: 'Explainers' },
  { key: 'Data-Sojo', label: 'Data | Sojo' },
  { key: 'Elections', label: 'Elections' },
  { key: 'Blog', label: 'Blog' },
];

const VERDICT_COLORS: Record<string, string> = {
  True: '#1F9254',
  False: '#DC2626',
  Misleading: '#D97706',
  Unverified: '#6B7280',
};

const getCategoryLabel = (category: string): string => {
  if (category.startsWith('FC')) return 'Fact-Checks';
  if (category.startsWith('EX')) return 'Explainers';
  return category;
};

export const SearchModal: React.FC<SearchModalProps> = ({
  visible,
  onClose,
  onArticlePress,
}) => {
  const { darkMode, colors: themeColors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    if (visible) {
      setSearchQuery('');
      setActiveFilter('All');
      const service = new HomeService();
      Promise.all([
        service.fetchArticles(),
        service.fetchExplainerArticles(),
        service.fetchDataSojoArticles(),
      ]).then(([factChecks, explainers, dataSojo]) =>
        setArticles([...factChecks, ...explainers, ...dataSojo])
      );
    }
  }, [visible]);

  const matchesFilter = useCallback(
    (article: Article) => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Fact-Checks') return article.category.startsWith('FC');
      if (activeFilter === 'Explainers') return article.category.startsWith('EX');
      return article.category === activeFilter;
    },
    [activeFilter]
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
    <Modal visible={visible} animationType="fade" transparent statusBarTranslucent>
      <View style={styles.overlay}>
      <KeyboardAvoidingView
        style={[
          styles.container,
          { backgroundColor: darkMode ? themeColors.background.primary : Colors.primary },
          darkMode && { borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: darkMode ? themeColors.background.tertiary : 'transparent' }]}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={26} color="#fff" />
            </TouchableOpacity>
            <Typography variant="h3" color="#fff" style={styles.headerTitle}>
              Search Articles
            </Typography>
          </View>

          {/* Search Input */}
          <View style={[styles.searchInputContainer, darkMode && { backgroundColor: themeColors.background.tertiary }]}>
            <Icon name="search-outline" size={20} color={themeColors.text.muted} />
            <TextInput
              style={[styles.searchInput, { color: darkMode ? '#fff' : themeColors.text.primary }]}
              placeholder="Search fact-checks, topics, people.."
              placeholderTextColor={themeColors.text.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Icon name="close-circle" size={20} color={themeColors.text.muted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Filter Label */}
          <Typography variant="p" color="#fff" style={styles.filterTitle}>
            Filter by category
          </Typography>
        </View>

        {/* Filter Pills */}
        <View style={[styles.filterRow, { backgroundColor: darkMode ? themeColors.background.primary : '#F3F4F6' }]}>
          {CATEGORY_FILTERS.map(filter => {
            const isActive = filter.key === activeFilter;
            return (
              <TouchableOpacity
                key={filter.key}
                style={[
                  styles.filterPill,
                  darkMode && { backgroundColor: themeColors.background.tertiary, borderColor: themeColors.background.tertiary },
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
          style={[styles.resultsContainer, { backgroundColor: darkMode ? themeColors.background.secondary : '#fff' }]}
          contentContainerStyle={[
            { padding: 20 },
            !searchQuery.trim() && results.length === 0 && styles.emptyContentContainer,
            searchQuery.trim() && results.length === 0 && styles.emptyContentContainer,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {articles.length === 0 && !searchQuery.trim() ? (
            /* Empty / Initial State */
            <View style={styles.emptyState}>
              <SearchIcon width={48} height={48} style={{ marginBottom: 16 }} />
              <Typography style={{ ...styles.emptySubtitle, color: themeColors.text.muted }}>
                Start typing to search for fact-checks,{'\n'}explainers, and more
              </Typography>
            </View>
          ) : results.length === 0 ? (
            /* No Results State */
            <View style={styles.emptyState}>
              <SearchIcon width={48} height={48} style={{ marginBottom: 16 }} />
              <Typography style={{ ...styles.emptyTitle, color: themeColors.text.primary }}>
                No results found
              </Typography>
              <Typography style={{ ...styles.emptySubtitle, color: themeColors.text.muted }}>
                We couldn't find anything matching{'\n'}"{searchQuery || activeFilter}". Try a different search{'\n'}or adjust your filters.
              </Typography>
            </View>
          ) : (
            /* Results List */
            <>
              <Typography style={{ ...styles.resultsCount, color: themeColors.text.muted }}>
                {results.length} result{results.length !== 1 ? 's' : ''} found
              </Typography>

              {results.map(article => (
            <TouchableOpacity
              key={article.id}
              style={[styles.resultCard, { backgroundColor: themeColors.background.primary }]}
              onPress={() => onArticlePress?.(article.id)}
              activeOpacity={0.85}
            >
              {article.imageUrl ? (
                <Image
                  source={{ uri: article.imageUrl }}
                  style={styles.resultImage}
                />
              ) : (
                <View style={[styles.resultImagePlaceholder, { backgroundColor: themeColors.background.tertiary }]} />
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
                  style={{ ...styles.resultTitle, color: themeColors.text.primary }}
                >
                  {article.title}
                </Typography>

                {article.excerpt && (
                  <Typography
                    numberOfLines={1}
                    style={{ ...styles.resultExcerpt, color: themeColors.text.muted }}
                  >
                    {article.excerpt}
                  </Typography>
                )}

                <View style={styles.metaRow}>
                  <Typography style={{ ...styles.metaText, color: themeColors.text.muted }}>
                    {article.date}
                  </Typography>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Icon name="time-outline" size={12} color={themeColors.text.muted} />
                    <Typography style={{ ...styles.metaText, color: themeColors.text.muted }}>
                      {article.readTime}
                    </Typography>
                  </View>
                  <Icon name="bookmark-outline" size={18} color={themeColors.text.muted} />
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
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

  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 20,
    gap: 8,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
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
    paddingVertical: 10,
    borderRadius: 24,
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
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },

  resultImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },

  resultImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },

  badgeRow: {
    flexDirection: 'row',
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
