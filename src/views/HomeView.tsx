/**
 * Home View Component
 * Dynamic feed displaying categorized articles from backend
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useHome } from '../hooks/useHome';
import { Typography } from '../components/Typography';
import { SearchBar } from '../components/SearchBar';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { SearchModal } from '../components/SearchModal';
import { Footer } from '../components/Footer';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { HomeScreenSkeleton } from '../components/SkeletonLoader';
import { Article } from '../types/home.types';
import { useBookmarks, BookmarkType } from '../hooks/useBookmarks';
import { formatAuthors } from '../utils/graphqlUtils';
import ClarityDeskLogo from '../assets/removebg-preview.svg';

const HORIZONTAL_PADDING = 16;
const MAX_ARTICLES_PER_CATEGORY = 6;

// Map article category to bookmark type
const getBookmarkType = (category: string): BookmarkType => {
  const lowerCategory = category.toLowerCase();
  if (lowerCategory.includes('fact') || lowerCategory.includes('fc'))
    return 'fact-check';
  if (lowerCategory.includes('blog')) return 'blog';
  if (lowerCategory.includes('explainer') || lowerCategory.includes('ex'))
    return 'explainer';
  if (lowerCategory.includes('data') || lowerCategory.includes('sojo'))
    return 'data-sojo';
  if (lowerCategory.includes('document')) return 'document';
  return 'fact-check'; // default fallback
};

// --- Shared sub-components ---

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
        {verdict?.toUpperCase()}
      </Typography>
    </View>
  );
};

const CategoryTag: React.FC<{ label: string; color?: string }> = ({
  label,
  color = Colors.primary,
}) => (
  <View style={[styles.categoryTag, { backgroundColor: color }]}>
    <Typography variant="span" color={Colors.white} style={styles.categoryText}>
      {label}
    </Typography>
  </View>
);

const SectionHeader: React.FC<{
  title: string;
  onViewAll: () => void;
  light?: boolean;
  titleColor?: string;
}> = ({ title, onViewAll, light, titleColor }) => (
  <View style={styles.sectionHeader}>
    <Typography
      variant="h3"
      color={light ? Colors.white : titleColor || Colors.primary}
      style={styles.sectionTitle}
    >
      {title}
    </Typography>
    <TouchableOpacity
      style={[styles.viewAllButton, light && styles.viewAllButtonLight]}
      onPress={onViewAll}
      activeOpacity={0.7}
    >
      <Typography
        variant="span"
        color={light ? Colors.primary : Colors.white}
        style={styles.viewAllText}
      >
        View All
      </Typography>
    </TouchableOpacity>
  </View>
);

const MetadataRow: React.FC<{
  date: string;
  readTime: string;
  mutedColor?: string;
  source?: string;
  authorAvatarUrl?: string;
  authors?: Array<{ name: string; avatarUrl?: string }>;
}> = ({ date, readTime, mutedColor, source, authorAvatarUrl, authors }) => {
  const color = mutedColor || Colors.text.muted;
  const allAuthors =
    authors ??
    (authorAvatarUrl
      ? [{ name: source || '', avatarUrl: authorAvatarUrl }]
      : []);

  // Separate main author (first) from coauthors
  const mainAuthor = allAuthors.length > 0 ? allAuthors[0] : null;
  const coAuthors = allAuthors.length > 1 ? allAuthors.slice(1) : [];

  return (
    <View style={styles.metadataRow}>
      <Typography variant="span" color={color} style={styles.metadataText}>
        {date}
      </Typography>
      <View style={styles.authorsContainer}>
        {/* Main Author */}
        {mainAuthor && (
          <View style={styles.authorSection}>
            <Typography variant="span" color={color} style={styles.authorLabel}>
              Author
            </Typography>
            <View style={styles.authorItem}>
              {mainAuthor.name !== 'The ClarityDesk' ? (
                <Image
                  source={{ uri: mainAuthor.avatarUrl }}
                  style={styles.authorAvatar}
                />
              ) : (
                <ClarityDeskLogo width={28} height={28} />
              )}
              <Typography
                variant="span"
                color={color}
                style={styles.authorName}
              >
                {mainAuthor.name}
              </Typography>
            </View>
          </View>
        )}

        {/* Co-authors */}
        {coAuthors.length > 0 && (
          <View style={styles.authorSection}>
            <Typography variant="span" color={color} style={styles.authorLabel}>
              Co-author{coAuthors.length > 1 ? 's' : ''}
            </Typography>
            <View style={styles.coAuthorsContainer}>
              {coAuthors.map((a, i) => (
                <View key={i} style={styles.authorItem}>
                  {a.name !== 'The ClarityDesk' ? (
                    <Image
                      source={{ uri: a.avatarUrl }}
                      style={styles.authorAvatar}
                    />
                  ) : (
                    <ClarityDeskLogo width={28} height={28} />
                  )}
                  <Typography
                    variant="span"
                    color={color}
                    style={styles.authorName}
                  >
                    {a.name}
                  </Typography>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

// Featured card with large image
const FeaturedCard: React.FC<{
  article: Article;
  categoryLabel: string;
  categoryColor?: string;
  onPress: (id: string) => void;
  cardStyle?: object;
  titleColor?: string;
  bookmarked?: boolean;
  onBookmark?: () => void;
  mutedColor?: string;
}> = ({
  article,
  categoryLabel,
  categoryColor,
  onPress,
  cardStyle,
  titleColor,
  bookmarked,
  onBookmark,
  mutedColor,
}) => (
  <TouchableOpacity
    style={[styles.featuredCard, cardStyle]}
    onPress={() => onPress(article.id)}
    activeOpacity={0.8}
  >
    {article.imageUrl ? (
      <Image source={{ uri: article.imageUrl }} style={styles.featuredImage} />
    ) : (
      <View
        style={[styles.featuredImage, { backgroundColor: article.imageColor }]}
      />
    )}
    <View style={styles.featuredContent}>
      <CategoryTag label={categoryLabel} color={categoryColor} />
      <Typography
        variant="p"
        color={titleColor || Colors.primary}
        style={styles.featuredTitle}
      >
        {article.title}
      </Typography>
      <View style={styles.listItemFooter}>
        <MetadataRow
          date={article.date}
          readTime={article.readTime}
          source={article.source}
          authorAvatarUrl={article.authorAvatarUrl}
          authors={article.authors}
        />
        {onBookmark && (
          <TouchableOpacity
            onPress={e => {
              e.stopPropagation();
              onBookmark();
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon
              name={bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={
                bookmarked ? Colors.accent : mutedColor || Colors.text.muted
              }
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  </TouchableOpacity>
);

// Horizontal list item with thumbnail
const ArticleListItem: React.FC<{
  article: Article;
  categoryLabel: string;
  categoryColor?: string;
  onPress: (id: string) => void;
  cardStyle?: object;
  titleColor?: string;
  mutedColor?: string;
  bookmarked?: boolean;
  onBookmark?: () => void;
}> = ({
  article,
  categoryLabel,
  categoryColor,
  onPress,
  cardStyle,
  titleColor,
  mutedColor,
  bookmarked,
  onBookmark,
}) => (
  <TouchableOpacity
    style={[styles.listItem, cardStyle]}
    onPress={() => onPress(article.id)}
    activeOpacity={0.8}
  >
    {article.imageUrl ? (
      <Image source={{ uri: article.imageUrl }} style={styles.thumbnail} />
    ) : (
      <View
        style={[styles.thumbnail, { backgroundColor: article.imageColor }]}
      />
    )}
    <View style={styles.listItemContent}>
      <View style={styles.tagsRow}>
        <CategoryTag label={categoryLabel} color={categoryColor} />
      </View>
      <Typography
        variant="p"
        color={titleColor || Colors.primary}
        style={styles.listItemTitle}
        numberOfLines={2}
      >
        {article.title}
      </Typography>
      {article.excerpt && (
        <Typography
          variant="span"
          color={mutedColor || Colors.text.muted}
          style={styles.listItemExcerpt}
          numberOfLines={1}
        >
          {article.excerpt}
        </Typography>
      )}
      <View style={styles.listItemFooter}>
        <MetadataRow
          date={article.date}
          readTime={article.readTime}
          mutedColor={mutedColor}
          source={article.source}
          authorAvatarUrl={article.authorAvatarUrl}
          authors={article.authors}
        />
        <TouchableOpacity
          onPress={e => {
            e.stopPropagation();
            onBookmark?.();
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={bookmarked ? Colors.accent : mutedColor || Colors.text.muted}
          />
        </TouchableOpacity>
      </View>
    </View>
  </TouchableOpacity>
);

// --- Main Component ---

interface HomeViewProps {
  onViewAll?: () => void;
  onArticlePress?: (articleId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onViewAll,
  onArticlePress,
}) => {
  const { data, actions } = useHome();
  const { darkMode, colors: themeColors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const handleToggleBookmark = (article: Article, category: string) => {
    const bookmarkType = getBookmarkType(category);
    toggleBookmark({
      id: article.id,
      type: bookmarkType,
      title: article.title,
      category,
      date: article.date,
      imageUrl: article.imageUrl,
      excerpt: article.excerpt,
      source: article.source,
    });
  };

  // Group articles by category
  const articlesByCategory = React.useMemo(() => {
    const grouped: { [key: string]: Article[] } = {};
    data.articles.forEach(article => {
      const category = article.category || 'Uncategorized';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(article);
    });
    return grouped;
  }, [data.articles]);

  const cardBg = { backgroundColor: themeColors.background.primary };
  const borderColor = darkMode ? themeColors.background.tertiary : '#E0E0E0';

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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={data.refreshing}
            onRefresh={actions.handleRefresh}
            tintColor={themeColors.text.muted}
            colors={[Colors.primary]}
          />
        }
      >
        {/* ===== SKELETON: shown while initial load, no articles yet ===== */}
        {data.loading && data.articles.length === 0 && <HomeScreenSkeleton />}

        {/* ===== ARTICLES BY CATEGORY ===== */}
        {!data.loading || data.articles.length > 0
          ? Object.entries(articlesByCategory).map(
              ([category, articles], index) => (
                <View
                  key={category}
                  style={index > 0 ? styles.categorySection : undefined}
                >
                  <SectionHeader
                    title={category.toUpperCase()}
                    onViewAll={onViewAll || actions.handleViewAll}
                    titleColor={themeColors.text.primary}
                  />

                  {/* Featured article (first in category) */}
                  {articles.length > 0 && (
                    <FeaturedCard
                      article={articles[0]}
                      categoryLabel={category}
                      onPress={onArticlePress || actions.handleArticlePress}
                      cardStyle={cardBg}
                      titleColor={themeColors.text.primary}
                      bookmarked={isBookmarked(
                        articles[0].id,
                        getBookmarkType(category),
                      )}
                      onBookmark={() =>
                        handleToggleBookmark(articles[0], category)
                      }
                      mutedColor={themeColors.text.muted}
                    />
                  )}

                  {/* Rest of the articles in list format */}
                  {articles.slice(1, MAX_ARTICLES_PER_CATEGORY).map(article => (
                    <ArticleListItem
                      key={article.id}
                      article={article}
                      categoryLabel={category}
                      onPress={onArticlePress || actions.handleArticlePress}
                      cardStyle={cardBg}
                      titleColor={themeColors.text.primary}
                      mutedColor={themeColors.text.muted}
                      bookmarked={isBookmarked(
                        article.id,
                        getBookmarkType(category),
                      )}
                      onBookmark={() => handleToggleBookmark(article, category)}
                    />
                  ))}
                </View>
              ),
            )
          : null}

        <Footer />
      </ScrollView>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={styles.fab} />

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onArticlePress={onArticlePress || actions.handleArticlePress}
        initialArticles={data.articles}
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
    paddingBottom: 0,
  },

  // Search
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 20,
  },

  // Category Section
  categorySection: {
    marginTop: 20,
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  viewAllButton: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  viewAllButtonLight: {
    backgroundColor: Colors.white,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Verdict Badge
  verdictBadge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 4,
    alignItems: 'center',
  },
  verdictText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  // Category Tag
  categoryTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Metadata
  metadataRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 8,
  },
  authorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  authorSection: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  authorLabel: {
    fontSize: 9,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  authorItem: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
  },
  authorAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: Colors.accent,
  },
  authorAvatarPlaceholder: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorName: {
    fontSize: 10,
    textAlign: 'center',
  },
  coAuthorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  readTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  avatarStackSmall: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorAvatarSmall: {
    width: 14,
    height: 14,
    borderRadius: 7,
    overflow: 'hidden',
  },
  metadataText: {
    fontSize: 11,
  },

  // Featured Card
  featuredCard: {
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 14,
    backgroundColor: Colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  featuredImage: {
    width: '100%',
    height: 220,
  },
  verdictContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  featuredContent: {
    padding: 14,
    gap: 4,
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
  },

  // List Item
  listItem: {
    flexDirection: 'row',
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 14,
    backgroundColor: Colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  thumbnail: {
    width: 110,
    height: 130,
  },
  listItemContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
    gap: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 2,
  },
  listItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  listItemExcerpt: {
    fontSize: 12,
    lineHeight: 17,
  },
  listItemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },

  // FAB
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
