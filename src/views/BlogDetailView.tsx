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
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { Footer } from '../components/Footer';
import { fetchPostByNodeUri } from '../services';
import { useBookmarks } from '../hooks/useBookmarks';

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
    };
  };
  categories?: {
    nodes?: Array<{
      name: string;
      slug?: string;
    }>;
  };
}

export const BlogDetailView: React.FC<BlogDetailViewProps> = ({
  post,
  onBack,
}) => {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [postDetail, setPostDetail] = React.useState<PostDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = React.useState(false);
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
  const displayAuthor = postDetail?.author?.node?.name || 'ClarityDesk';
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
    } catch {
      // User cancelled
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
      source: displayAuthor,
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
          <View style={styles.authorAvatar}>
            <Icon name="person" size={16} color={Colors.white} />
          </View>
          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.authorName}
          >
            By {displayAuthor}
          </Typography>
        </View>

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        {/* Body */}
        {loadingDetail ? (
          <ActivityIndicator
            size="small"
            color={Colors.accent}
            style={styles.loader}
          />
        ) : (
          <View style={styles.bodySection}>
            <RenderHtml
              contentWidth={width - HORIZONTAL_PADDING * 2}
              source={{
                html: displayContent || '<p>No content available.</p>',
              }}
              baseStyle={{
                color: colors.text.secondary,
                fontSize: 15,
                lineHeight: 24,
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
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    gap: 10,
  },
  authorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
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
