/**
 * Fact Check Detail View Component
 * Shows full details of a fact-check article
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Share,
  Linking,
  useWindowDimensions,
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchBar } from '../components/SearchBar';
import { SearchModal } from '../components/SearchModal';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { Article } from '../types/home.types';
import { HomeService } from '../services/HomeService';
import { fetchPostByNodeUri } from '../services';
import { Footer } from '../components/Footer';
import { ArticleDetailSkeleton } from '../components/SkeletonLoader';
import { useBookmarks } from '../hooks/useBookmarks';
import { CACHE_KEYS, peekFromCache } from '../services/CacheService';

const HORIZONTAL_PADDING = 16;

interface FactCheckDetailViewProps {
  articleId?: string;
  initialPost?: any;
  onBack: () => void;
  onArticlePress?: (articleId: string) => void;
}

const stripHtml = (html: string | undefined): string => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').trim();
};

const calculateReadTime = (
  content: string | undefined,
  excerpt: string | undefined,
): string => {
  const text = stripHtml(content) || stripHtml(excerpt);
  const words = text ? text.split(/\s+/).length : 0;
  return `${Math.max(1, Math.ceil(words / 200))} min`;
};

const generateIdFromUri = (uri: string | undefined): string => {
  const parts = (uri || '').split('/').filter(Boolean);
  return parts[parts.length - 1] || uri || 'article';
};

const formatDate = (dateString: string | undefined): string => {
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

const mapPostToArticle = (post: any): Article => ({
  id: String(post?.id || post?.databaseId || generateIdFromUri(post?.uri)),
  uri: post?.uri,
  title: post?.title || 'Untitled',
  category: post?.categories?.nodes?.[0]?.name || 'Fact-Checks',
  verdict: 'Unverified',
  date: formatDate(post?.date),
  readTime: calculateReadTime(post?.content, post?.excerpt),
  excerpt: stripHtml(post?.excerpt),
  imageUrl: post?.imageUrl || post?.featuredImage?.node?.sourceUrl,
  imageColor: '#5A7D9A',
  source: post?.source || post?.author?.node?.name || 'ClarityDesk',
});

export const FactCheckDetailView: React.FC<FactCheckDetailViewProps> = ({
  articleId,
  initialPost,
  onBack,
  onArticlePress,
}) => {
  const { colors: themeColors } = useTheme();
  const { width } = useWindowDimensions();
  const initialCachedArticles =
    peekFromCache<Article[]>(CACHE_KEYS.ARTICLES) ?? [];
  const initialResolvedArticle =
    (articleId ? initialCachedArticles.find(a => a.id === articleId) : null) ||
    (initialPost ? mapPostToArticle(initialPost) : null);
  const [article, setArticle] = useState<Article | null>(
    initialResolvedArticle,
  );
  const [allArticles, setAllArticles] = useState<Article[]>(
    initialCachedArticles,
  );
  const [fullContent, setFullContent] = useState<string | null>(null);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [loading, setLoading] = useState(initialResolvedArticle ? false : true);
  const homeServiceRef = useRef(new HomeService());
  const scrollViewRef = useRef<ScrollView>(null);
  const { isBookmarked, toggleBookmark } = useBookmarks();

  useEffect(() => {
    let active = true;
    const load = async () => {
      const cachedArticles =
        peekFromCache<Article[]>(CACHE_KEYS.ARTICLES) ?? [];
      const cachedFound = articleId
        ? cachedArticles.find(a => a.id === articleId)
        : null;
      const fallbackArticle = initialPost
        ? mapPostToArticle(initialPost)
        : null;
      const immediateArticle = cachedFound || fallbackArticle;

      if (!active) return;
      setAllArticles(cachedArticles);
      setArticle(immediateArticle);
      setLoading(!immediateArticle);
      setFullContent(null);

      let resolvedUri = immediateArticle?.uri;
      try {
        await homeServiceRef.current.fetchArticlesStream(
          (articles, isFresh) => {
            if (!active) return;
            setAllArticles(articles);
            const found = articleId
              ? articles.find(a => a.id === articleId)
              : null;
            if (found) {
              setArticle(found);
              resolvedUri = found.uri;
            }
            if (!isFresh && (found || immediateArticle)) {
              setLoading(false);
            }
          },
        );

        const detailUri = resolvedUri || initialPost?.uri;
        if (detailUri) {
          try {
            const data = await fetchPostByNodeUri(detailUri);
            const post = data?.nodeByUri;
            if (post?.__typename === 'Post') {
              if (
                !articleId ||
                String(post?.id || post?.databaseId) !== articleId
              ) {
                setArticle(mapPostToArticle(post));
              }
              if (post.content) {
                setFullContent(post.content);
              }
            }
          } catch {
            // Silently fall back to cached excerpt
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [articleId, initialPost]);

  // Scroll to top when article changes
  useEffect(() => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  }, [articleId, initialPost]);

  const handleShare = async () => {
    if (article) {
      const shareMessage = `${article.title}\n\nVerdict: ${
        article.verdict || ''
      }\n\nRead more on ClarityDesk\nhttps://claritydesk.com/fact-checks/${
        article.id
      }`;
      await Share.share({
        title: article.title,
        message: shareMessage,
        url: `https://claritydesk.com/fact-checks/${article.id}`,
      });
    }
  };

  // Get related articles (same category, different id)
  const relatedArticles = allArticles
    .filter(a => a.id !== article?.id && a.category === article?.category)
    .slice(0, 2);

  // Dynamic styles
  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColors.background.primary,
    },
    relatedCard: {
      flexDirection: 'row',
      backgroundColor: themeColors.background.secondary,
      borderRadius: 12,
      overflow: 'hidden',
      borderWidth: 0.5,
      borderColor: themeColors.background.tertiary,
      marginBottom: 12,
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
      shadowColor: themeColors.black,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
    },
  });

  return (
    <View style={dynamicStyles.container}>
      {/* Search Bar - Fixed */}
      <View style={styles.searchSection}>
        <SearchBar
          onPress={() => setShowSearchModal(true)}
          placeholder="Search articles..."
        />
      </View>

      {/* Back Row + Actions - Fixed */}
      <View
        style={[
          styles.actionBar,
          { backgroundColor: themeColors.background.primary },
        ]}
      >
        <TouchableOpacity
          onPress={onBack}
          activeOpacity={0.7}
          style={styles.backRow}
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
        <View style={styles.actionIcons}>
          <TouchableOpacity onPress={handleShare} activeOpacity={0.7}>
            <Icon
              name="share-social-outline"
              size={22}
              color={themeColors.text.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              if (article) {
                toggleBookmark({
                  id: article.id,
                  type: 'fact-check',
                  title: article.title,
                  category: article.category,
                  date: article.date,
                  imageUrl: article.imageUrl,
                  excerpt: article.excerpt,
                });
              }
            }}
          >
            <Icon
              name={
                article && isBookmarked(article.id, 'fact-check')
                  ? 'bookmark'
                  : 'bookmark-outline'
              }
              size={22}
              color={
                article && isBookmarked(article.id, 'fact-check')
                  ? Colors.accent
                  : themeColors.text.primary
              }
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {loading && !article ? (
          <ArticleDetailSkeleton />
        ) : article ? (
          <>
            <View style={styles.thinDivider} />

            {/* Category Tag */}
            <View style={styles.articleHeader}>
              <View style={styles.categoryTag}>
                <Typography
                  variant="span"
                  color={Colors.white}
                  style={styles.categoryText}
                >
                  {article.category}
                </Typography>
              </View>

              {/* Title */}
              <Typography
                variant="h2"
                color={themeColors.text.primary}
                style={styles.articleTitle}
              >
                {article.title}
              </Typography>

              {/* Author & Meta */}
              <View style={styles.metaRow}>
                <Typography
                  variant="span"
                  color={themeColors.text.muted}
                  style={styles.metaText}
                >
                  By {article.source}
                </Typography>
                <Typography
                  variant="span"
                  color={themeColors.text.muted}
                  style={styles.metaText}
                >
                  {article.date}
                </Typography>
                <View style={styles.readTimeChip}>
                  <Icon
                    name="time-outline"
                    size={13}
                    color={themeColors.text.muted}
                  />
                  <Typography
                    variant="span"
                    color={themeColors.text.muted}
                    style={styles.metaText}
                  >
                    {article.readTime}
                  </Typography>
                </View>
              </View>
            </View>

            {/* Hero Image */}
            {article.imageUrl ? (
              <Image
                source={{ uri: article.imageUrl }}
                style={styles.heroImage}
              />
            ) : (
              <View
                style={[
                  styles.heroImage,
                  { backgroundColor: article.imageColor },
                ]}
              />
            )}

            {/* Post Body */}
            <View style={styles.bodySection}>
              {fullContent ? (
                <RenderHtml
                  contentWidth={width - HORIZONTAL_PADDING * 2}
                  source={{ html: fullContent }}
                  tagsStyles={{
                    body: {
                      color: themeColors.text.primary,
                      fontSize: 16,
                      lineHeight: 26,
                    },
                    p: { color: themeColors.text.primary, marginBottom: 12 },
                    h1: {
                      color: themeColors.text.primary,
                      fontSize: 26,
                      fontWeight: '700',
                      marginBottom: 14,
                    },
                    h2: {
                      color: themeColors.text.primary,
                      fontSize: 22,
                      fontWeight: '700',
                      marginBottom: 12,
                    },
                    h3: {
                      color: themeColors.text.primary,
                      fontSize: 18,
                      fontWeight: '600',
                      marginBottom: 10,
                    },
                    a: {
                      color: Colors.accent,
                      textDecorationLine: 'underline',
                    },
                    li: { color: themeColors.text.primary, marginBottom: 6 },
                    blockquote: {
                      borderLeftWidth: 4,
                      borderLeftColor: Colors.accent,
                      paddingLeft: 12,
                      fontStyle: 'italic',
                      color: themeColors.text.muted,
                    },
                    strong: { fontWeight: '700' },
                    em: { fontStyle: 'italic' },
                  }}
                  defaultTextProps={{ selectable: true }}
                />
              ) : (
                <Typography
                  variant="p"
                  color={themeColors.text.primary}
                  style={styles.bodyText}
                >
                  {article.excerpt}
                </Typography>
              )}
            </View>

            <View style={styles.thinDivider} />

            {/* Related Articles */}
            <View style={styles.relatedSection}>
              <Typography
                variant="h3"
                color={themeColors.text.primary}
                style={styles.relatedTitle}
              >
                Related Articles
              </Typography>

              {relatedArticles.map(ra => (
                <TouchableOpacity
                  key={ra.id}
                  style={dynamicStyles.relatedCard}
                  onPress={() => onArticlePress?.(ra.id)}
                  activeOpacity={0.8}
                >
                  {ra.imageUrl ? (
                    <Image
                      source={{ uri: ra.imageUrl }}
                      style={styles.relatedImage}
                    />
                  ) : (
                    <View
                      style={[
                        styles.relatedImage,
                        { backgroundColor: ra.imageColor },
                      ]}
                    />
                  )}
                  <View style={styles.relatedContent}>
                    <View style={styles.relatedTag}>
                      <Typography
                        variant="span"
                        color={Colors.white}
                        style={styles.relatedTagText}
                      >
                        {ra.category}
                      </Typography>
                    </View>
                    <Typography
                      variant="p"
                      color={themeColors.text.primary}
                      style={styles.relatedCardTitle}
                      numberOfLines={2}
                    >
                      {ra.title}
                    </Typography>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
            <Footer />
          </>
        ) : null}
      </ScrollView>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={dynamicStyles.fab} />

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 0,
  },

  // Search
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 14,
    paddingBottom: 20,
  },

  // Action Bar
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 14,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backText: {
    fontSize: 15,
    fontWeight: '500',
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },

  // Divider
  thinDivider: {
    height: 1,
    backgroundColor: Colors.background.tertiary,
    marginHorizontal: HORIZONTAL_PADDING,
  },

  // Article Header
  articleHeader: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 20,
    paddingBottom: 16,
  },
  categoryTag: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    marginBottom: 14,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  articleTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    lineHeight: 32,
    marginBottom: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 14,
  },
  metaText: {
    fontSize: 13,
  },
  readTimeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  // Hero Image
  heroImage: {
    width: '100%',
    height: 240,
  },

  // Body sections
  bodySection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },
  bodyText: {
    fontSize: 16,
    lineHeight: 26,
    marginBottom: 4,
  },

  // Related Articles
  relatedSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 24,
    paddingBottom: 16,
  },
  relatedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  relatedImage: {
    width: 110,
    height: 100,
  },
  relatedContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
    gap: 6,
  },
  relatedTag: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 5,
  },
  relatedTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  relatedCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
});
