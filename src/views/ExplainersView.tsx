/**
 * Explainers View Component
 * Displays search, filters, and explainer article cards.
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
  Linking,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { FilterChips } from '../components/FilterChips';
import { SearchBar } from '../components/SearchBar';
import { SearchModal } from '../components/SearchModal';
import { Footer } from '../components/Footer';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { HomeService } from '../services/HomeService';
import { Article } from '../types/home.types';
import { CACHE_KEYS, peekFromCache } from '../services/CacheService';

const { width } = Dimensions.get('window');

interface ExplainersViewProps {
  onBack: () => void;
  onArticlePress?: (article: Article) => void;
  initialFilter?: string;
}

type ExplainerArticle = Article;
type FilterOption = 'All' | 'Explainers';

const FILTERS: FilterOption[] = ['All', 'Explainers'];

const CARD_GAP = 12;
const HORIZONTAL_PADDING = 16;
const CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

const getCategoryColor = (category: string): string => {
  const value = category.toLowerCase();
  if (value.includes('politics')) return Colors.primary;
  if (value.includes('health')) return '#1B8E7C';
  if (value.includes('education')) return '#C17C1A';
  return Colors.primary;
};

const isExplainerArticle = (article: Article): boolean => {
  const category = article.category?.toLowerCase() || '';
  return category.includes('explainer');
};

export const ExplainersView: React.FC<ExplainersViewProps> = ({
  onBack,
  onArticlePress,
  initialFilter,
}) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const [selectedFilter, setSelectedFilter] = React.useState<FilterOption>(
    initialFilter === 'Explainers' ? 'Explainers' : 'All',
  );
  const initialArticles = peekFromCache<Article[]>(CACHE_KEYS.ARTICLES) ?? [];
  const initialExplainers = initialArticles.filter(isExplainerArticle);
  const [articles, setArticles] =
    React.useState<ExplainerArticle[]>(initialExplainers);
  const [loading, setLoading] = React.useState(initialExplainers.length === 0);
  const [refreshing, setRefreshing] = React.useState(false);
  const homeServiceRef = React.useRef(new HomeService());

  const loadArticles = React.useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else if (articles.length === 0) {
        setLoading(true);
      }

      try {
        await homeServiceRef.current.fetchArticlesStream(
          (allArticles, isFresh) => {
            const explainers = allArticles.filter(isExplainerArticle);
            setArticles(explainers);
            if (!isFresh) {
              setLoading(false);
            }
          },
        );
      } catch (error) {
        console.error('Failed to load explainers:', error);
        setArticles([]);
      } finally {
        if (isRefresh) {
          setRefreshing(false);
        } else {
          setLoading(false);
        }
      }
    },
    [articles.length],
  );

  React.useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  React.useEffect(() => {
    if (initialFilter) {
      setSelectedFilter(initialFilter === 'Explainers' ? 'Explainers' : 'All');
    }
  }, [initialFilter]);

  const handleFilterPress = (filter: FilterOption) => {
    setSelectedFilter(filter);
  };

  const filteredArticles = React.useMemo(() => {
    if (selectedFilter === 'All') {
      return articles;
    }
    return articles.filter(isExplainerArticle);
  }, [articles, selectedFilter]);

  const articleCountLabel = `${filteredArticles.length} article${
    filteredArticles.length === 1 ? '' : 's'
  }`;

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
    articleCard: {
      width: CARD_WIDTH,
      backgroundColor: colors.background.secondary,
      borderRadius: 14,
      overflow: 'hidden',
      borderWidth: 0.5,
      borderColor: colors.background.tertiary,
      elevation: 2,
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    imageFallback: {
      width: '100%',
      height: 120,
      backgroundColor: colors.background.tertiary,
      alignItems: 'center',
      justifyContent: 'center',
    },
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
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
    },
  });

  return (
    <View style={dynamicStyles.container}>
      <View style={styles.searchSection}>
        <SearchBar
          onPress={() => setShowSearchModal(true)}
          placeholder="Search articles..."
        />
      </View>

      <TouchableOpacity
        onPress={onBack}
        activeOpacity={0.7}
        style={[styles.backRow, { backgroundColor: colors.background.primary }]}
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadArticles(true)}
            tintColor={colors.text.muted}
            colors={[Colors.primary]}
          />
        }
      >
        <View style={styles.titleBlock}>
          <Typography
            variant="h2"
            color={colors.text.primary}
            style={styles.title}
          >
            Explainers
          </Typography>
          <Typography
            variant="span"
            color={colors.text.muted}
            style={styles.subtitle}
          >
            {articleCountLabel}
          </Typography>
        </View>

        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        <FilterChips
          filters={FILTERS}
          activeFilter={selectedFilter}
          onFilterPress={filter => handleFilterPress(filter as FilterOption)}
        />

        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        <View style={styles.cardsContainer}>
          {loading && filteredArticles.length === 0 ? (
            <View style={styles.emptyState}>
              <Typography variant="p" color={colors.text.muted}>
                Loading explainers...
              </Typography>
            </View>
          ) : filteredArticles.length === 0 ? (
            <View style={styles.emptyState}>
              <Typography variant="p" color={colors.text.muted}>
                No explainers found.
              </Typography>
            </View>
          ) : (
            filteredArticles.map(article => (
              <TouchableOpacity
                key={article.id}
                activeOpacity={0.85}
                style={dynamicStyles.articleCard}
                onPress={() => onArticlePress?.(article)}
              >
                {article.imageUrl ? (
                  <Image
                    source={{ uri: article.imageUrl }}
                    style={styles.articleImage}
                  />
                ) : (
                  <View style={dynamicStyles.imageFallback}>
                    <Icon
                      name="newspaper-outline"
                      size={26}
                      color={colors.text.muted}
                    />
                  </View>
                )}
                <View style={styles.articleContent}>
                  <View
                    style={[
                      styles.categoryBadge,
                      {
                        backgroundColor: getCategoryColor(
                          article.category || 'Explainers',
                        ),
                      },
                    ]}
                  >
                    <Typography
                      variant="span"
                      color={Colors.white}
                      style={styles.categoryText}
                    >
                      {article.category || 'Explainers'}
                    </Typography>
                  </View>
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.articleTitle}
                    numberOfLines={2}
                  >
                    {article.title}
                  </Typography>
                  <Typography
                    variant="span"
                    color={colors.text.muted}
                    style={styles.metadata}
                  >
                    {article.date} • {article.readTime}
                  </Typography>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
        <Footer />
      </ScrollView>

      <WhatsAppFAB
        style={dynamicStyles.fab}
        iconColor={colors.white}
        activeOpacity={0.85}
      />

      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        source="explainers"
        initialArticles={articles}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 14,
    paddingBottom: 20,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 4,
  },
  backText: {
    fontSize: 15,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 80,
  },
  titleBlock: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 18,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  divider: {
    height: 1,
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 14,
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: CARD_GAP,
  },
  articleImage: {
    width: '100%',
    height: 120,
  },
  articleContent: {
    padding: 10,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 7,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  articleTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    marginBottom: 6,
  },
  metadata: {
    fontSize: 12,
  },
  emptyState: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
});
