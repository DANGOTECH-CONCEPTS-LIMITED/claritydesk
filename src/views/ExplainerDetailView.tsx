/**
 * Explainer Detail View Component
 * Shows full details of an explainer article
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
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchBar } from '../components/SearchBar';
import { SearchModal } from '../components/SearchModal';
import { TagPills } from '../components/TagPills';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { Footer } from '../components/Footer';
import { fetchPostByNodeUri } from '../services';

const HORIZONTAL_PADDING = 16;

type ExplainerArticle = {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  imageUrl?: string;
  uri?: string;
  source?: string;
  excerpt?: string;
};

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

interface ExplainerDetailViewProps {
  article: ExplainerArticle;
  onBack: () => void;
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
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
};

const formatDate = (dateString?: string): string => {
  if (!dateString) return 'Recent';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const ExplainerDetailView: React.FC<ExplainerDetailViewProps> = ({
  article,
  onBack,
}) => {
  const { colors: themeColors } = useTheme();
  const { width } = useWindowDimensions();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const [postDetail, setPostDetail] = React.useState<PostDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    const loadDetail = async () => {
      if (!article.uri) {
        setPostDetail(null);
        return;
      }

      setLoadingDetail(true);
      try {
        const data = await fetchPostByNodeUri(article.uri);
        const post = data?.nodeByUri;
        if (!cancelled && post?.__typename === 'Post') {
          setPostDetail(post);
        }
      } catch (error) {
        console.error('Failed to load explainer detail:', error);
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
  }, [article.uri]);

  const displayTitle = postDetail?.title || article.title;
  const displayDate = formatDate(postDetail?.date || article.date);
  const displayReadTime =
    calculateReadTime(postDetail?.content, postDetail?.excerpt) ||
    article.readTime;
  const displayAuthor =
    postDetail?.author?.node?.name || article.source || 'ClarityDesk';
  const displayImageUrl =
    postDetail?.featuredImage?.node?.sourceUrl || article.imageUrl;
  const displayTags = postDetail?.categories?.nodes
    ?.map(category => category.name)
    .filter(Boolean) || [article.category || 'Explainers'];
  const displayContent =
    postDetail?.content || article.excerpt || '<p>No content available.</p>';
  const displayCategory =
    postDetail?.categories?.nodes?.[0]?.name ||
    article.category ||
    'Explainers';

  const handleShare = async () => {
    const articleUri = postDetail?.uri || article.uri;
    const shareUrl = articleUri
      ? `https://claritydesk.org${articleUri}`
      : undefined;
    const shareMessage = shareUrl
      ? `${displayTitle}\n\nRead more on ClarityDesk\n${shareUrl}`
      : `${displayTitle}\n\nRead more on ClarityDesk`;
    await Share.share({
      title: displayTitle,
      message: shareMessage,
      ...(shareUrl ? { url: shareUrl } : {}),
    });
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColors.background.primary,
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
      <View style={styles.searchSection}>
        <SearchBar
          onPress={() => setShowSearchModal(true)}
          placeholder="Search articles..."
        />
      </View>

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
          <TouchableOpacity activeOpacity={0.7}>
            <Icon
              name="bookmark-outline"
              size={22}
              color={themeColors.text.primary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.thinDivider} />

        <View style={styles.articleHeader}>
          <View style={styles.categoryTag}>
            <Typography
              variant="span"
              color={Colors.white}
              style={styles.categoryText}
            >
              {displayCategory}
            </Typography>
          </View>

          <Typography
            variant="h2"
            color={themeColors.text.primary}
            style={styles.articleTitle}
          >
            {displayTitle}
          </Typography>

          <View style={styles.metaRow}>
            <Typography
              variant="span"
              color={themeColors.text.muted}
              style={styles.metaText}
            >
              By {displayAuthor}
            </Typography>
            <Typography
              variant="span"
              color={themeColors.text.muted}
              style={styles.metaText}
            >
              {displayDate}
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
                {displayReadTime}
              </Typography>
            </View>
          </View>
        </View>

        {displayImageUrl ? (
          <Image source={{ uri: displayImageUrl }} style={styles.heroImage} />
        ) : null}

        <TagPills tags={displayTags} />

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
              source={{ html: displayContent }}
              baseStyle={{
                color: themeColors.text.primary,
                fontSize: 16,
                lineHeight: 26,
              }}
            />
          </View>
        )}

        <View style={styles.thinDivider} />
        <Footer />
      </ScrollView>

      <WhatsAppFAB style={dynamicStyles.fab} />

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
    paddingBottom: 80,
  },
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 14,
    paddingBottom: 20,
  },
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
  thinDivider: {
    height: 1,
    backgroundColor: Colors.background.tertiary,
    marginHorizontal: HORIZONTAL_PADDING,
  },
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
  heroImage: {
    width: '100%',
    height: 240,
  },
  bodySection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },
  loader: {
    marginVertical: 24,
  },
});
