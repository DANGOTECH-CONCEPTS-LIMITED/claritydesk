/**
 * Fact-Checks View Component
 * Displays all fact-check articles in a 2-column grid with category filters
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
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
import ClarityDeskLogo from '../assets/removebg-preview.svg';
import { Article } from '../types/home.types';
import { HomeService } from '../services/HomeService';
import { FactChecksGridSkeleton } from '../components/SkeletonLoader';
import { CACHE_KEYS, peekFromCache } from '../services/CacheService';

const { width } = Dimensions.get('window');
const CARD_GAP = 12;
const HORIZONTAL_PADDING = 16;
const CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

interface FactChecksViewProps {
  onBack: () => void;
  onArticlePress?: (articleId: string) => void;
  initialFilter?: string;
}

const VerdictBadge: React.FC<{ verdict: Article['verdict'] }> = ({
  verdict,
}) => {
  const bgColor =
    verdict === 'False'
      ? '#1B3A4B'
      : verdict === 'Misleading'
      ? '#FF9900'
      : verdict === 'True'
      ? Colors.accent
      : Colors.text.muted;

  return (
    <View style={[styles.verdictBadge, { backgroundColor: bgColor }]}>
      <Typography
        variant="span"
        color={Colors.white}
        style={styles.verdictText}
      >
        {verdict}
      </Typography>
    </View>
  );
};

const CategoryTag: React.FC<{ label: string }> = ({ label }) => (
  <View style={styles.categoryTag}>
    <Typography variant="span" color={Colors.white} style={styles.categoryText}>
      {label}
    </Typography>
  </View>
);

const ArticleCard: React.FC<{
  article: Article;
  onPress: (id: string) => void;
  cardStyle?: object;
  titleColor?: string;
  mutedColor?: string;
}> = ({ article, onPress, cardStyle, titleColor, mutedColor }) => (
  <TouchableOpacity
    style={[styles.card, cardStyle]}
    onPress={() => onPress(article.id)}
    activeOpacity={0.8}
  >
    {/* Article Image */}
    {article.imageUrl ? (
      <Image
        source={{ uri: article.imageUrl }}
        style={styles.cardImage}
        resizeMode="cover"
      />
    ) : (
      <View
        style={[
          styles.cardImage,
          { backgroundColor: article.imageColor || Colors.text.muted },
        ]}
      />
    )}

    {/* Card Content */}
    <View style={styles.cardContent}>
      <View style={styles.tagsRow}>
        <CategoryTag label={article.category} />
      </View>
      <Typography
        variant="p"
        color={titleColor || Colors.primary}
        style={styles.cardTitle}
        numberOfLines={2}
      >
        {article.title}
      </Typography>
      <Typography
        variant="span"
        color={mutedColor || Colors.text.muted}
        style={styles.cardMeta}
      >
        {article.date}
      </Typography>
      {(() => {
        // Prefer authors array; fall back to authorAvatarUrl (from cache) or nothing
        const displayAuthors: Array<{ name: string; avatarUrl?: string }> =
          article.authors && article.authors.length > 0
            ? article.authors
            : article.authorAvatarUrl
            ? [
                {
                  name: article.source || '',
                  avatarUrl: article.authorAvatarUrl,
                },
              ]
            : [];

        // Separate main author (first) from coauthors
        const mainAuthor = displayAuthors.length > 0 ? displayAuthors[0] : null;
        const coAuthors =
          displayAuthors.length > 1 ? displayAuthors.slice(1) : [];

        return (
          <View
            style={{
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 4,
              marginTop: 4,
            }}
          >
            {/* Main Author */}
            {mainAuthor && (
              <View
                style={{
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Typography
                  variant="span"
                  color={mutedColor || Colors.text.muted}
                  style={{
                    fontSize: 8,
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                  }}
                >
                  Author
                </Typography>
                <View
                  style={{
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  {mainAuthor.name !== 'The ClarityDesk' ? (
                    <Image
                      source={{ uri: mainAuthor.avatarUrl }}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        overflow: 'hidden',
                        backgroundColor: Colors.accent,
                      }}
                    />
                  ) : (
                    <ClarityDeskLogo width={24} height={24} />
                  )}
                  <Typography
                    variant="span"
                    color={mutedColor || Colors.text.muted}
                    style={{ fontSize: 9, textAlign: 'center' }}
                  >
                    {mainAuthor.name}
                  </Typography>
                </View>
              </View>
            )}

            {/* Co-authors */}
            {coAuthors.length > 0 && (
              <View
                style={{
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Typography
                  variant="span"
                  color={mutedColor || Colors.text.muted}
                  style={{
                    fontSize: 8,
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                  }}
                >
                  Co-author{coAuthors.length > 1 ? 's' : ''}
                </Typography>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 8,
                  }}
                >
                  {coAuthors.map((a, i) => (
                    <View
                      key={i}
                      style={{
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      {a.name !== 'The ClarityDesk' ? (
                        <Image
                          source={{ uri: a.avatarUrl }}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            overflow: 'hidden',
                            backgroundColor: Colors.accent,
                          }}
                        />
                      ) : (
                        <ClarityDeskLogo width={24} height={24} />
                      )}
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        );
      })()}
    </View>
  </TouchableOpacity>
);

export const FactChecksView: React.FC<FactChecksViewProps> = ({
  onBack,
  onArticlePress,
  initialFilter,
}) => {
  const { darkMode, colors: themeColors } = useTheme();
  const initialArticles = peekFromCache<Article[]>(CACHE_KEYS.ARTICLES) ?? [];
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [activeCategory, setActiveCategory] = useState(initialFilter || 'All');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [loading, setLoading] = useState(initialArticles.length === 0);
  const homeServiceRef = useRef(new HomeService());

  useEffect(() => {
    if (initialFilter) {
      setActiveCategory(initialFilter);
    }
  }, [initialFilter]);

  useEffect(() => {
    const load = async () => {
      if (initialArticles.length === 0) {
        setLoading(true);
      }
      try {
        // Cache-first stream: serves cached articles immediately, then refreshes in background
        await homeServiceRef.current.fetchArticlesStream((data, isFresh) => {
          setArticles(data);
          if (!isFresh) {
            setLoading(false);
          }
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Dynamically generate categories from articles
  const categories = useMemo(() => {
    const uniqueCategories = new Set<string>();
    articles.forEach(article => {
      if (article.category) {
        uniqueCategories.add(article.category);
      }
    });
    return ['All', ...Array.from(uniqueCategories).sort()];
  }, [articles]);

  const filteredArticles =
    activeCategory === 'All'
      ? articles
      : articles.filter(a => a.category === activeCategory);

  const cardBg = { backgroundColor: themeColors.background.primary };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: themeColors.background.secondary },
      ]}
    >
      {/* Search Bar - Fixed */}
      <View style={styles.searchSection}>
        <SearchBar
          onPress={() => setShowSearchModal(true)}
          placeholder="Search articles..."
        />
      </View>

      {/* Back - Fixed */}
      <View
        style={[
          styles.header,
          { backgroundColor: themeColors.background.secondary },
        ]}
      >
        <TouchableOpacity
          onPress={onBack}
          activeOpacity={0.7}
          style={styles.backButton}
        >
          <Icon name="arrow-back" size={22} color={themeColors.text.primary} />
          <Typography
            variant="p"
            color={themeColors.text.primary}
            style={styles.backText}
          >
            Back
          </Typography>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <View style={styles.titleSection}>
          <Typography
            variant="h3"
            color={themeColors.text.primary}
            style={styles.title}
          >
            {activeCategory === 'All'
              ? 'ALL ARTICLES'
              : activeCategory.toUpperCase()}
          </Typography>
          <Typography
            variant="span"
            color={themeColors.text.muted}
            style={styles.articleCount}
          >
            {filteredArticles.length} articles
          </Typography>
        </View>

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: themeColors.background.tertiary },
          ]}
        />

        {/* Category Filters */}
        <View style={styles.filtersSection}>
          <FilterChips
            filters={categories}
            activeFilter={activeCategory}
            onFilterPress={setActiveCategory}
          />
        </View>

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: themeColors.background.tertiary },
          ]}
        />

        {/* Article Grid */}
        {loading && articles.length === 0 ? (
          <FactChecksGridSkeleton />
        ) : (
          <View style={styles.grid}>
            {filteredArticles.map(article => (
              <ArticleCard
                key={article.id}
                article={article}
                onPress={onArticlePress || (() => {})}
                cardStyle={cardBg}
                titleColor={themeColors.text.primary}
                mutedColor={themeColors.text.muted}
              />
            ))}
          </View>
        )}
        <Footer />
      </ScrollView>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={styles.fab} />

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onArticlePress={onArticlePress}
        source="factChecks"
        initialArticles={articles}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },

  // Search Bar
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 20,
  },

  // Header
  header: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    fontSize: 15,
    fontWeight: '500',
  },

  // Title
  titleSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  articleCount: {
    fontSize: 13,
    marginTop: 2,
  },

  // Divider + Filters section
  divider: {
    height: 1,
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },
  filtersSection: {
    borderRadius: 0,
  },

  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: CARD_GAP,
  },

  // Card
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.white,
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    marginBottom: 4,
  },
  cardImage: {
    width: '100%',
    height: 120,
  },
  cardContent: {
    padding: 10,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  cardMeta: {
    fontSize: 10,
    marginTop: 4,
  },

  // Tags
  verdictBadge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 10,
    alignItems: 'center',
  },
  verdictText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  categoryTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  categoryText: {
    fontSize: 10,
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
