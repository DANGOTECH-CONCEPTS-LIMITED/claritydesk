/**
 * Blog Detail View Component
 * Displays a full blog post with hero image, author, body sections, social interactions, and related posts.
 */

import React from 'react';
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
import { Footer } from '../components/Footer';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import ClarityDeskLogo from '../assets/removebg-preview.svg';
import { fetchPostByNodeUri } from '../services';
import { formatAuthors } from '../utils/graphqlUtils';
import { useBookmarks } from '../hooks/useBookmarks';
import {
  ArticleDetailSkeleton,
  ArticleContentSkeleton,
} from '../components/SkeletonLoader';

const HORIZONTAL_PADDING = 16;

const stripHtml = (html: string | undefined): string => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').trim();
};

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  imageUrl?: string;
  uri?: string;
  content?: string;
  categories?: {
    nodes?: Array<{
      name: string;
      slug?: string;
    }>;
  };
  featuredImage?: {
    node?: {
      sourceUrl?: string;
      altText?: string;
    };
  };
}

interface BlogDetailViewProps {
  post: BlogPost;
  onBack: () => void;
}

interface PostDetail {
  __typename?: string;
  databaseId?: number;
  title?: string;
  uri?: string;
  date?: string;
  content?: string;
  excerpt?: string;
  featuredImage?: {
    node?: {
      sourceUrl?: string;
      altText?: string;
    };
  };
  author?: {
    node?: {
      name?: string;
      avatar?: {
        url?: string;
      };
    };
  };
  // Populated when WPGraphQL Co-Authors Plus plugin is installed
  coAuthors?: {
    nodes: Array<{
      name?: string;
      avatar?: { url?: string };
    }>;
  };
  categories?: {
    nodes?: Array<{
      name: string;
      slug?: string;
    }>;
  };
}

const buildBlogHtml = (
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
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 15px; line-height: 1.75; color: ${textColor}; background: ${bgColor}; padding: 0 0 24px; word-wrap: break-word; overflow-wrap: break-word; }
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

export const BlogDetailView: React.FC<BlogDetailViewProps> = ({
  post,
  onBack,
}) => {
  const { colors, darkMode } = useTheme();
  const [postDetail, setPostDetail] = React.useState<PostDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = React.useState(false);
  const [webViewHeight, setWebViewHeight] = React.useState(300);
  const { isBookmarked, toggleBookmark } = useBookmarks();

  React.useEffect(() => {
    let cancelled = false;

    const loadDetail = async () => {
      if (!post.uri) {
        setPostDetail(null);
        return;
      }

      setLoadingDetail(true);
      try {
        const data = await fetchPostByNodeUri(post.uri);
        const detail = data?.nodeByUri;
        if (
          !cancelled &&
          (detail?.__typename === 'Post' ||
            detail?.__typename === 'Announcement')
        ) {
          setPostDetail(detail);
        }
      } catch (error) {
        console.error('Failed to load blog detail:', error);
      } finally {
        if (!cancelled) {
          setLoadingDetail(false);
        }
      }
    };

    loadDetail();

    return () => {
      cancelled = true;
    };
  }, [post.uri]);

  const displayTitle = postDetail?.title || post.title;
  const displayDate = postDetail?.date || post.date;
  const postAuthors: Array<{ name: string; avatarUrl?: string }> = (() => {
    const coAuthorNodes = postDetail?.coAuthors?.nodes ?? [];
    const raw =
      coAuthorNodes.length > 0
        ? coAuthorNodes
        : postDetail?.author?.node
        ? [postDetail.author.node]
        : [];
    return raw.map(a => ({
      name: a.name || 'ClarityDesk',
      avatarUrl: a.avatar?.url,
    }));
  })();

  // Separate main author (first) from coauthors
  const mainAuthor = postAuthors.length > 0 ? postAuthors[0] : null;
  const coAuthors = postAuthors.length > 1 ? postAuthors.slice(1) : [];
  const displayImageUrl =
    postDetail?.featuredImage?.node?.sourceUrl ||
    post.imageUrl ||
    post.featuredImage?.node?.sourceUrl;
  const displayContent = postDetail?.content || post.content || post.excerpt;
  const isAnnouncement =
    postDetail?.__typename === 'Announcement' ||
    post.uri?.includes('/announcements/') ||
    postDetail?.uri?.includes('/announcements/');
  const detailUri = postDetail?.uri || post.uri;
  const shareUrl = detailUri
    ? `https://claritydesk.org${detailUri}`
    : undefined;
  const bookmarkId = String(
    postDetail?.databaseId || post.id || detailUri || displayTitle,
  );
  const displayCategory = isAnnouncement
    ? 'Announcement'
    : postDetail?.categories?.nodes?.[0]?.name ||
      post.categories?.nodes?.[0]?.name ||
      'Blog';

  const handleShare = async () => {
    try {
      const shareMessage = shareUrl
        ? `${displayTitle}\n\nRead more on ClarityDesk\n${shareUrl}`
        : `${displayTitle}\n\nRead more on ClarityDesk`;

      await Share.share({
        title: displayTitle,
        message: shareMessage,
        url: shareUrl,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleToggleBookmark = async () => {
    await toggleBookmark({
      id: bookmarkId,
      uri: detailUri,
      type: 'blog',
      title: displayTitle,
      category: displayCategory,
      date: bookmarkDate,
      imageUrl: displayImageUrl,
      excerpt: stripHtml(postDetail?.excerpt || post.excerpt || displayContent),
      source: mainAuthor?.name || 'ClarityDesk',
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const bookmarkDate = formatDate(displayDate);

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background.primary }]}
    >
      {/* Back + Action Icons */}
      <View
        style={[
          styles.headerRow,
          { backgroundColor: colors.background.primary },
        ]}
      >
        <TouchableOpacity
          onPress={onBack}
          activeOpacity={0.7}
          style={styles.backRow}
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
        {!isAnnouncement ? (
          <View style={styles.actionIcons}>
            <TouchableOpacity
              onPress={handleShare}
              activeOpacity={0.7}
              style={styles.iconBtn}
            >
              <Icon
                name="share-social-outline"
                size={22}
                color={colors.text.primary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleToggleBookmark}
              activeOpacity={0.7}
              style={styles.iconBtn}
            >
              <Icon
                name={
                  isBookmarked(bookmarkId, 'blog')
                    ? 'bookmark'
                    : 'bookmark-outline'
                }
                size={22}
                color={
                  isBookmarked(bookmarkId, 'blog')
                    ? Colors.accent
                    : colors.text.primary
                }
              />
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        {!!displayImageUrl && (
          <Image
            source={{
              uri: displayImageUrl,
            }}
            style={styles.heroImage}
          />
        )}

        {/* Title */}
        <Typography
          variant="h2"
          color={colors.text.primary}
          style={styles.articleTitle}
        >
          {displayTitle}
        </Typography>

        {/* Date + Category Badge */}
        <View style={styles.dateCategoryRow}>
          <Typography
            variant="span"
            color={colors.text.muted}
            style={styles.dateText}
          >
            {formatDate(displayDate)}
          </Typography>
          <View style={styles.categoryBadge}>
            <Typography
              variant="span"
              color={Colors.white}
              style={styles.categoryLabel}
            >
              {displayCategory}
            </Typography>
          </View>
        </View>

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        {/* Author */}
        <View style={styles.authorRow}>
          <View style={styles.authorsContainer}>
            {/* Main Author */}
            {mainAuthor && (
              <View style={styles.authorSection}>
                <Typography
                  variant="span"
                  color={colors.text.muted}
                  style={styles.authorLabel}
                >
                  Author
                </Typography>
                <View style={styles.authorItem}>
                  {mainAuthor.name !== 'The ClarityDesk' ? (
                    <Image
                      source={{ uri: mainAuthor.avatarUrl }}
                      style={styles.authorAvatar}
                    />
                  ) : (
                    <ClarityDeskLogo width={40} height={40} />
                  )}
                  <Typography
                    variant="span"
                    color={colors.text.primary}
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
                  color={colors.text.muted}
                  style={styles.authorLabel}
                >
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
                        <ClarityDeskLogo width={40} height={40} />
                      )}
                      <Typography
                        variant="span"
                        color={colors.text.secondary}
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

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        {/* Body */}
        {!displayContent && loadingDetail ? (
          <ArticleContentSkeleton />
        ) : (
          <View style={styles.bodySection}>
            <WebView
              style={{ height: webViewHeight }}
              scrollEnabled={false}
              source={{
                html: buildBlogHtml(
                  displayContent || '<p>No content available.</p>',
                  darkMode,
                  colors.text.primary,
                  colors.background.primary,
                  colors.text.muted,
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
          </View>
        )}

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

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
  scrollContent: {
    paddingBottom: 80,
  },

  // Header Row
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 16,
    paddingBottom: 12,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: '500',
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconBtn: {
    padding: 4,
  },

  // Hero Image
  heroImage: {
    width: '100%',
    height: 220,
    marginBottom: 16,
  },

  // Title
  articleTitle: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 12,
  },

  // Date + Category
  dateCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    gap: 12,
  },
  dateText: {
    fontSize: 13,
  },
  categoryBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Divider
  divider: {
    height: 1,
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },

  // Author
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    gap: 12,
  },
  authorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
  },
  authorSection: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  authorLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
  coAuthorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorName: {
    fontSize: 12,
    textAlign: 'center',
  },

  // Body Sections
  bodySection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 20,
  },
  loader: {
    marginVertical: 24,
  },

  // Like + Share Actions
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    gap: 16,
  },
  likeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  likeCount: {
    fontSize: 14,
    fontWeight: '600',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.accent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 5,
  },
  shareBtnText: {
    fontSize: 14,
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
