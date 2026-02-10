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
  TouchableWithoutFeedback,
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

interface SearchModalProps {
  visible: boolean;
  onClose: () => void;
  onSearch?: (query: string) => void;
  onArticlePress?: (articleId: string) => void;
}

interface FilterChip {
  key: string;
  label: string;
}

const CATEGORY_FILTERS: FilterChip[] = [
  { key: 'All', label: 'All' },
  { key: 'FC Education', label: 'FC Education' },
  { key: 'FC Health', label: 'FC Health' },
  { key: 'Fact-Checks', label: 'Fact-Checks' },
  { key: 'Blog', label: 'Blog' },
];

const VERDICT_COLORS: Record<string, string> = {
  True: '#1F9254',
  False: '#DC2626',
  Misleading: '#D97706',
  Unverified: '#6B7280',
};

const SearchResultCard: React.FC<{
  article: Article;
  onPress: (id: string) => void;
  cardBg: string;
  textColor: string;
  mutedColor: string;
}> = ({ article, onPress, cardBg, textColor, mutedColor }) => (
  <TouchableOpacity
    style={[styles.resultCard, { backgroundColor: cardBg }]}
    onPress={() => onPress(article.id)}
    activeOpacity={0.8}
  >
    {/* Thumbnail */}
    {article.imageUrl ? (
      <Image source={{ uri: article.imageUrl }} style={styles.resultImage} />
    ) : (
      <View style={[styles.resultImage, { backgroundColor: article.imageColor }]} />
    )}

    {/* Info */}
    <View style={styles.resultInfo}>
      {/* Category + Verdict Badges */}
      <View style={styles.resultBadges}>
        <View style={styles.categoryChip}>
          <Typography variant="span" color={Colors.white} style={styles.categoryChipText}>
            {article.category}
          </Typography>
        </View>
        {article.verdict && (
          <View
            style={[
              styles.verdictChip,
              { backgroundColor: VERDICT_COLORS[article.verdict] || Colors.accent },
            ]}
          >
            <Typography variant="span" color={Colors.white} style={styles.verdictChipText}>
              {article.verdict.toUpperCase()}
            </Typography>
          </View>
        )}
      </View>

      {/* Title */}
      <Typography
        variant="p"
        color={textColor}
        style={styles.resultTitle}
        numberOfLines={2}
      >
        {article.title}
      </Typography>

      {/* Excerpt */}
      {article.excerpt && (
        <Typography
          variant="span"
          color={mutedColor}
          style={styles.resultExcerpt}
          numberOfLines={1}
        >
          {article.excerpt}
        </Typography>
      )}

      {/* Footer: date + read time + bookmark */}
      <View style={styles.resultFooter}>
        <Typography variant="span" color={mutedColor} style={styles.resultMeta}>
          {article.date}
        </Typography>
        <View style={styles.resultReadTime}>
          <Icon name="time-outline" size={12} color={mutedColor} />
          <Typography variant="span" color={mutedColor} style={styles.resultMeta}>
            {article.readTime}
          </Typography>
        </View>
        <Icon name="bookmark-outline" size={18} color={mutedColor} />
      </View>
    </View>
  </TouchableOpacity>
);

export const SearchModal: React.FC<SearchModalProps> = ({
  visible,
  onClose,
  onSearch,
  onArticlePress,
}) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [articles, setArticles] = useState<Article[]>([]);

  // Load articles when modal opens
  useEffect(() => {
    if (visible) {
      const service = new HomeService();
      service.fetchArticles().then(setArticles);
      setSearchQuery('');
      setActiveFilter('All');
      setFiltersExpanded(false);
    }
  }, [visible]);

  const filteredResults = useCallback(() => {
    const query = searchQuery.trim().toLowerCase();
    if (query.length === 0) { return []; }

    return articles.filter(article => {
      const matchesQuery =
        article.title.toLowerCase().includes(query) ||
        (article.excerpt?.toLowerCase().includes(query) ?? false) ||
        article.category.toLowerCase().includes(query) ||
        article.source.toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === 'All' || article.category === activeFilter;

      return matchesQuery && matchesFilter;
    });
  }, [searchQuery, activeFilter, articles]);

  const results = filteredResults();

  const handleArticlePress = (articleId: string) => {
    if (onArticlePress) {
      onArticlePress(articleId);
    }
    if (onSearch) {
      onSearch(searchQuery);
    }
    onClose();
  };

  const handleFilterPress = (filterKey: string) => {
    setActiveFilter(filterKey);
    setSearchQuery(filterKey === 'All' ? '' : filterKey);
  };

  const cardBg = colors.background.primary;
  const dividerColor = colors.background.primary === '#FFFFFF' ? '#F0F0F0' : colors.background.tertiary;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={[styles.modalCard, { backgroundColor: colors.background.secondary }]}
            >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={onClose} activeOpacity={0.7} style={styles.closeIcon}>
                <Icon name="close" size={24} color={Colors.white} />
              </TouchableOpacity>
              <Typography variant="h3" color={Colors.white} style={styles.headerTitle}>
                Search Articles
              </Typography>
            </View>

            {/* Search Input */}
            <View style={styles.searchInputContainer}>
              <Icon name="search-outline" size={20} color={colors.text.muted} />
              <TextInput
                style={[styles.searchInput, { color: colors.text.primary }]}
                placeholder="Search fact-checks, topics, people.."
                placeholderTextColor={colors.text.muted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
                  <Icon name="close-circle" size={20} color={colors.text.muted} />
                </TouchableOpacity>
              )}
            </View>

            {/* Filter by Category Toggle */}
            <TouchableOpacity
              style={styles.filterToggle}
              onPress={() => setFiltersExpanded(!filtersExpanded)}
              activeOpacity={0.7}
            >
              <Icon name="funnel-outline" size={18} color={Colors.white} />
              <Typography variant="p" color={Colors.white} style={styles.filterToggleText}>
                Filter by category
              </Typography>
            </TouchableOpacity>

            {/* Filter Chips */}
            {filtersExpanded && (
              <View style={styles.filterChipsRow}>
                {CATEGORY_FILTERS.map(filter => {
                  const isActive = filter.key === activeFilter;
                  return (
                    <TouchableOpacity
                      key={filter.key}
                      style={[
                        styles.filterChip,
                        isActive && styles.filterChipActive,
                      ]}
                      onPress={() => handleFilterPress(filter.key)}
                      activeOpacity={0.7}
                    >
                      <Typography
                        variant="span"
                        color={isActive ? Colors.white : Colors.primary}
                        style={styles.filterChipText}
                      >
                        {filter.label}
                      </Typography>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          {/* Results Area */}
          <ScrollView
            style={styles.resultsScroll}
            contentContainerStyle={styles.resultsContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {searchQuery.trim().length > 0 ? (
              <>
                {/* Results Count */}
                <Typography variant="span" color={Colors.accent} style={styles.resultsCount}>
                  {results.length} result{results.length !== 1 ? 's' : ''} found
                </Typography>

                {/* Result Cards */}
                {results.length > 0 ? (
                  results.map(article => (
                    <SearchResultCard
                      key={article.id}
                      article={article}
                      onPress={handleArticlePress}
                      cardBg={cardBg}
                      textColor={colors.text.primary}
                      mutedColor={colors.text.muted}
                    />
                  ))
                ) : (
                  <View style={[styles.emptyState, { backgroundColor: cardBg, borderColor: dividerColor }]}>
                    <Icon name="search-outline" size={48} color={colors.text.muted} />
                    <Typography variant="p" color={colors.text.muted} style={styles.emptyText}>
                      No results found for "{searchQuery}"
                    </Typography>
                  </View>
                )}
              </>
            ) : (
              /* Empty State - Start typing */
              <View style={[styles.emptyState, { backgroundColor: cardBg, borderColor: dividerColor }]}>
                <Icon name="search-outline" size={48} color={colors.text.muted} />
                <Typography variant="p" color={colors.text.muted} style={styles.emptyText}>
                  Start typing to search for fact-checks, explainers, and more
                </Typography>
              </View>
            )}
          </ScrollView>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 60,
  },
  modalCard: {
    borderRadius: 14,
    overflow: 'hidden',
    maxHeight: '85%',
  },

  // Header
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  closeIcon: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },

  // Search Input
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.accent,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    padding: 0,
  },

  // Filter Toggle
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  filterToggleText: {
    fontSize: 14,
    fontWeight: '500',
  },

  // Filter Chips
  filterChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  filterChip: {
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Results
  resultsScroll: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  resultsContent: {
    padding: 16,
    paddingBottom: 40,
  },
  resultsCount: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
  },

  // Result Card
  resultCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    flexDirection: 'row',
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  resultImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginRight: 14,
  },
  resultInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  resultBadges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  categoryChip: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  categoryChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  verdictChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  verdictChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
    marginBottom: 4,
  },
  resultExcerpt: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 6,
  },
  resultFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resultReadTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  resultMeta: {
    fontSize: 12,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
    gap: 16,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default SearchModal;
