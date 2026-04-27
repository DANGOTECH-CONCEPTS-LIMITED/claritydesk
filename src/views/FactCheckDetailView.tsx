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
} from 'react-native';
import { WebView } from 'react-native-webview';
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
import { formatAuthors } from '../utils/graphqlUtils';
import { Footer } from '../components/Footer';
import {
  ArticleDetailSkeleton,
  ArticleContentSkeleton,
} from '../components/SkeletonLoader';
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

const mapPostToArticle = (post: any): Article => {
  const seen = new Set<string>();
  const merged: Array<{ name?: string; avatar?: { url?: string } }> = [];
  for (const a of post?.coAuthors ?? []) {
    const key = (a.name || '').toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(a);
    }
  }
  if (post?.author?.node) {
    const key = (post.author.node.name || '').toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(post.author.node);
    }
  }
  const rawAuthors = merged.length > 0 ? merged : [];
  const authors: Array<{ name: string; avatarUrl?: string }> = rawAuthors.map(
    (a: any) => ({
      name: a?.name || 'ClarityDesk',
      avatarUrl: a?.avatar?.url,
    }),
  );
  return {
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
    source: formatAuthors(authors),
    authorAvatarUrl: authors[0]?.avatarUrl,
    authors,
  };
};

const buildArticleHtml = (
  content: string,
  isDark: boolean,
  textColor: string,
  bgColor: string,
  mutedColor: string,
) => `<!DOCTYPE html>
<html><head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=3.0" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { overflow-x: hidden; max-width: 100%; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 16px; line-height: 1.75; color: ${textColor}; background: ${bgColor}; padding: 0 0 24px; word-wrap: break-word; overflow-wrap: break-word; }
    p { margin-bottom: 14px; color: ${textColor}; }
    span[style] { color: inherit; }
    strong, b { font-weight: 700 !important; color: ${textColor}; }
    em, i { font-style: italic; }
    h1 { font-size: 26px; font-weight: 700; margin: 20px 0 12px; color: ${textColor}; }
    h2 { font-size: 22px; font-weight: 700; margin: 18px 0 10px; color: ${textColor}; }
    h3 { font-size: 18px; font-weight: 600; margin: 16px 0 8px; color: ${textColor}; }
    a { color: #3A86FF; text-decoration: underline; }
    img { max-width: 100% !important; width: auto; height: auto; margin: 12px 0; border-radius: 4px; display: block; }
    ul, ol { margin-bottom: 12px; padding-left: 20px; }
    li { margin-bottom: 6px; color: ${textColor}; }
    blockquote { border-left: 4px solid #3A86FF; padding-left: 16px; margin: 12px 0; font-style: italic; color: ${mutedColor}; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; overflow-x: auto; display: block; }
    th, td { border: 1px solid ${
      isDark ? '#444' : '#ddd'
    }; padding: 8px 10px; text-align: left; color: ${textColor}; }
    th { background: ${isDark ? '#2a2a2a' : '#f5f5f5'}; font-weight: 600; }
    iframe { width: 100%; min-height: 400px; border: none; margin: 16px 0; display: block; }
    figure { margin: 16px 0; max-width: 100%; overflow: hidden; }
    figcaption { font-size: 13px; color: ${mutedColor}; text-align: center; margin-top: 6px; white-space: normal; word-wrap: break-word; }
    /* Override WP inline font-weight:400 on spans — let the parent weight show through */
    span[style*="font-weight: 400"] { font-weight: inherit !important; }
    span[style*="font-weight:400"] { font-weight: inherit !important; }
  </style>
</head><body>
  ${content}
  <script>
    (function() {
      function sendHeight() {
        window.ReactNativeWebView && window.ReactNativeWebView.postMessage(
          JSON.stringify({ type: 'height', height: document.body.scrollHeight })
        );
      }
      function attachImageListeners() {
        document.querySelectorAll('img').forEach(function(img) {
          if (!img.complete) {
            img.addEventListener('load', sendHeight);
            img.addEventListener('error', sendHeight);
          }
        });
      }
      window.addEventListener('load', function() { sendHeight(); attachImageListeners(); });
      window.addEventListener('resize', sendHeight);
      attachImageListeners();
      setTimeout(sendHeight, 500);
      setTimeout(sendHeight, 1500);
      setTimeout(sendHeight, 3000);
    })();
  </script>
</body></html>`;

export const FactCheckDetailView: React.FC<FactCheckDetailViewProps> = ({
  articleId,
  initialPost,
  onBack,
  onArticlePress,
}) => {
  const { colors: themeColors, darkMode } = useTheme();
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
  const [mainAuthor, setMainAuthor] = useState<{
    name: string;
    avatarUrl?: string;
  } | null>(null);
  const [coAuthors, setCoAuthors] = useState<
    Array<{ name: string; avatarUrl?: string }>
  >([]);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [loading, setLoading] = useState(initialResolvedArticle ? false : true);
  const [webViewHeight, setWebViewHeight] = useState(300);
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

      const knownUri = immediateArticle?.uri || initialPost?.uri;

      // Fetch full post content and apply it
      const doFetchContent = async (uri: string) => {
        const data = await fetchPostByNodeUri(uri);
        if (!active) return;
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
          // Separate main author from coauthors
          if (post?.author?.node) {
            setMainAuthor({
              name: post.author.node.name || 'ClarityDesk',
              avatarUrl: post.author.node.avatar?.url,
            });
          }
          // Filter out main author from coauthors to avoid duplicates
          const mainAuthorName = post?.author?.node?.name?.toLowerCase() || '';
          const filteredCoAuthors = (post?.coAuthors ?? []).filter(
            (a: any) => a?.name?.toLowerCase() !== mainAuthorName,
          );
          setCoAuthors(
            filteredCoAuthors.map((a: any) => ({
              name: a?.name || 'ClarityDesk',
              avatarUrl: a?.avatar?.url,
            })),
          );
        }
      };

      // Start content fetch immediately (parallel with article list refresh)
      const contentTask = knownUri
        ? doFetchContent(knownUri).catch(() => {})
        : Promise.resolve();

      // Refresh article list in background
      let resolvedUri = knownUri;
      const articlesTask = homeServiceRef.current
        .fetchArticlesStream((articles, isFresh) => {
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
        })
        .catch(() => {});

      await Promise.all([articlesTask, contentTask]);

      // If articles stream resolved a different URI, fetch that content
      if (resolvedUri && resolvedUri !== knownUri) {
        await doFetchContent(resolvedUri).catch(() => {});
      }

      if (active) setLoading(false);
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
      const shareUrl = article.uri
        ? `https://claritydesk.org${article.uri}`
        : `https://claritydesk.org/fact-checks/${article.id}`;
      const shareMessage = `${article.title}\n\nVerdict: ${
        article.verdict || ''
      }\n\nRead more on ClarityDesk\n${shareUrl}`;
      await Share.share({
        title: article.title,
        message: shareMessage,
        url: shareUrl,
      });
    }
  };

  // Get related articles (same category, excluding current article by id or uri)
  const relatedArticles = allArticles
    .filter(
      a =>
        a.id !== article?.id &&
        (!article?.uri || a.uri !== article?.uri) &&
        a.category === article?.category,
    )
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
                {/* Main Author */}
                {mainAuthor && (
                  <View style={styles.authorSection}>
                    <Typography
                      variant="span"
                      color={themeColors.text.muted}
                      style={styles.authorLabel}
                    >
                      Author
                    </Typography>
                    <View style={styles.authorItem}>
                      {mainAuthor.avatarUrl ? (
                        <Image
                          source={{ uri: mainAuthor.avatarUrl }}
                          style={styles.authorAvatar}
                        />
                      ) : (
                        <View
                          style={[
                            styles.authorAvatar,
                            styles.authorAvatarPlaceholder,
                          ]}
                        >
                          <Icon name="person" size={14} color={Colors.white} />
                        </View>
                      )}
                      <Typography
                        variant="span"
                        color={themeColors.text.primary}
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
                    <Typography
                      variant="span"
                      color={themeColors.text.muted}
                      style={styles.authorLabel}
                    >
                      Co-author{coAuthors.length > 1 ? 's' : ''}
                    </Typography>
                    <View style={styles.authorsContainer}>
                      {coAuthors.map((a, i) => (
                        <View key={i} style={styles.authorItem}>
                          {a.avatarUrl ? (
                            <Image
                              source={{ uri: a.avatarUrl }}
                              style={styles.authorAvatar}
                            />
                          ) : (
                            <View
                              style={[
                                styles.authorAvatar,
                                styles.authorAvatarPlaceholder,
                              ]}
                            >
                              <Icon
                                name="person"
                                size={14}
                                color={Colors.white}
                              />
                            </View>
                          )}
                          <Typography
                            variant="span"
                            color={themeColors.text.secondary}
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
                <WebView
                  style={{ height: webViewHeight }}
                  scrollEnabled={false}
                  source={{
                    html: buildArticleHtml(
                      fullContent,
                      darkMode,
                      themeColors.text.primary,
                      themeColors.background.primary,
                      themeColors.text.muted,
                    ),
                    baseUrl: 'https://claritydesk.org',
                  }}
                  originWhitelist={['*']}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                  mixedContentMode="always"
                  onMessage={event => {
                    try {
                      const msg = JSON.parse(event.nativeEvent.data);
                      if (msg.type === 'height' && msg.height > 0) {
                        setWebViewHeight(msg.height);
                      }
                    } catch {}
                  }}
                  onShouldStartLoadWithRequest={req => {
                    if (
                      req.navigationType === 'click' &&
                      req.url.startsWith('http')
                    ) {
                      Linking.openURL(req.url).catch(() => {});
                      return false;
                    }
                    return true;
                  }}
                />
              ) : loading ? (
                <ArticleContentSkeleton />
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
    paddingBottom: 0,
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
    justifyContent: 'center',
    gap: 12,
  },
  authorSection: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
  authorLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  authorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  authorItem: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: Colors.accent,
  },
  authorAvatarPlaceholder: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorName: {
    fontSize: 12,
    textAlign: 'center',
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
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
