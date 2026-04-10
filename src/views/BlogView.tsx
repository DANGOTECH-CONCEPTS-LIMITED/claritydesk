/**
 * Blog View Component
 * Displays blog posts in a 2-column grid with images, titles, excerpts, and dates.
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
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
const HORIZONTAL_PADDING = 16;
const CARD_GAP = 14;
const CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

interface BlogViewProps {
  onBack: () => void;
  onPostPress?: (post: Article) => void;
}

const isFactCheckArticle = (article: Article): boolean =>
  (article.category || '').toLowerCase().includes('fact');

const isExplainerArticle = (article: Article): boolean =>
  (article.category || '').toLowerCase().includes('explainer');

const isDataArticle = (article: Article): boolean => {
  const category = (article.category || '').toLowerCase();
  return category.includes('data') || category.includes('solution');
};

const isElectionArticle = (article: Article): boolean =>
  (article.category || '').toLowerCase().includes('election');

export const BlogView: React.FC<BlogViewProps> = ({ onBack, onPostPress }) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const initialArticles = peekFromCache<Article[]>(CACHE_KEYS.ARTICLES) ?? [];
  const initialPosts = initialArticles.filter(
    article =>
      !isFactCheckArticle(article) &&
      !isExplainerArticle(article) &&
      !isDataArticle(article) &&
      !isElectionArticle(article),
  );
  const [posts, setPosts] = React.useState<Article[]>(initialPosts);
  const [loading, setLoading] = React.useState(initialPosts.length === 0);
  const [refreshing, setRefreshing] = React.useState(false);
  const homeServiceRef = React.useRef(new HomeService());

  const loadPosts = React.useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else if (posts.length === 0) {
        setLoading(true);
      }

      try {
        await homeServiceRef.current.fetchArticlesStream(
          (allArticles, isFresh) => {
            let blogArticles = allArticles.filter(
              article =>
                !isFactCheckArticle(article) &&
                !isExplainerArticle(article) &&
                !isDataArticle(article) &&
                !isElectionArticle(article),
            );

            // If category taxonomy is incomplete, fall back to non fact-check content.
            if (blogArticles.length === 0) {
              blogArticles = allArticles.filter(
                article => !isFactCheckArticle(article),
              );
            }

            setPosts(blogArticles);
            if (!isFresh) {
              setLoading(false);
            }
          },
        );
      } catch (error) {
        console.error('Failed to load blog posts:', error);
        setPosts([]);
      } finally {
        if (isRefresh) {
          setRefreshing(false);
        } else {
          setLoading(false);
        }
      }
    },
    [posts.length],
  );

  React.useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
    card: {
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
      marginBottom: 2,
    },
    imageFallback: {
      width: '100%',
      height: 130,
      backgroundColor: colors.background.tertiary,
      alignItems: 'center',
      justifyContent: 'center',
    },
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
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadPosts(true)}
            tintColor={colors.text.muted}
            colors={[Colors.primary]}
          />
        }
      >
        <View style={styles.titleSection}>
          <Typography
            variant="h2"
            color={colors.text.primary}
            style={styles.title}
          >
            Blog
          </Typography>
          <Typography
            variant="span"
            color={colors.text.muted}
            style={styles.subtitle}
          >
            {posts.length} post{posts.length === 1 ? '' : 's'}
          </Typography>
        </View>

        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        <View style={styles.grid}>
          {loading && posts.length === 0 ? (
            <View style={styles.emptyState}>
              <Typography variant="p" color={colors.text.muted}>
                Loading blog posts...
              </Typography>
            </View>
          ) : posts.length === 0 ? (
            <View style={styles.emptyState}>
              <Typography variant="p" color={colors.text.muted}>
                No blog posts found.
              </Typography>
            </View>
          ) : (
            posts.map(post => (
              <TouchableOpacity
                key={post.id}
                style={dynamicStyles.card}
                activeOpacity={0.85}
                onPress={() => onPostPress?.(post)}
              >
                {post.imageUrl ? (
                  <Image
                    source={{ uri: post.imageUrl }}
                    style={styles.cardImage}
                  />
                ) : (
                  <View style={dynamicStyles.imageFallback}>
                    <Icon
                      name="image-outline"
                      size={24}
                      color={colors.text.muted}
                    />
                  </View>
                )}
                <View style={styles.cardContent}>
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.cardTitle}
                    numberOfLines={2}
                  >
                    {post.title}
                  </Typography>
                  <Typography
                    variant="span"
                    color={colors.text.muted}
                    style={styles.cardExcerpt}
                    numberOfLines={1}
                  >
                    {post.excerpt || 'Read full story on ClarityDesk.'}
                  </Typography>
                  <View style={styles.dateBadge}>
                    <Typography
                      variant="span"
                      color={colors.accent}
                      style={styles.dateText}
                    >
                      {post.date}
                    </Typography>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
        <Footer />
      </ScrollView>

      <WhatsAppFAB style={dynamicStyles.fab} iconColor={colors.white} />

      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        source="blog"
        initialArticles={posts}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 80,
  },
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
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
  titleSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 20,
    marginBottom: 12,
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
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: CARD_GAP,
  },
  cardImage: {
    width: '100%',
    height: 130,
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
    marginBottom: 4,
  },
  cardExcerpt: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 10,
  },
  dateBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 5,
    backgroundColor: 'rgba(139, 0, 0, 0.08)',
  },
  dateText: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyState: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
});
