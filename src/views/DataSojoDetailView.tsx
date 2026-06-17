/**
 * Data | Sojo Detail View Component
 * Displays a full data/sojo article with hero image, tags, body, social share, and related articles.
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
  Share,
  ActivityIndicator,
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchBar } from '../components/SearchBar';
import { SearchModal } from '../components/SearchModal';
import { TagPills } from '../components/TagPills';
import { Footer } from '../components/Footer';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import ClarityDeskLogo from '../assets/removebg-preview.svg';
import { fetchPostByNodeUri } from '../services';

const { width } = Dimensions.get('window');
const HORIZONTAL_PADDING = 16;

interface DataSojoArticle {
  id: string;
  title: string;
  category: 'Data Stories' | 'Solution Stories';
  date: string;
  readTime: string;
  imageUrl?: string;
  uri?: string;
  source?: string;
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
  coAuthors?: Array<{
    name?: string;
    avatar?: {
      url?: string;
    };
  }>;
  categories?: {
    nodes?: Array<{
      name: string;
      slug?: string;
    }>;
  };
}

interface DataSojoDetailViewProps {
  article: DataSojoArticle;
  onBack: () => void;
}

const stripHtml = (html: string | undefined): string => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').trim();
};

export const DataSojoDetailView: React.FC<DataSojoDetailViewProps> = ({
  article,
  onBack,
}) => {
  const { colors } = useTheme();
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
        console.error('Failed to load post detail:', error);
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
  const displayDate = postDetail?.date || article.date;
  const displayImageUrl =
    postDetail?.featuredImage?.node?.sourceUrl || article.imageUrl;

  // Separate main author from coauthors
  const postAuthors: Array<{ name: string; avatarUrl?: string }> = (() => {
    const coAuthorNodes = postDetail?.coAuthors ?? [];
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

  const mainAuthor = postAuthors.length > 0 ? postAuthors[0] : null;
  const coAuthors = postAuthors.length > 1 ? postAuthors.slice(1) : [];
  const displayTags = postDetail?.categories?.nodes
    ?.map(category => category.name)
    .filter(Boolean) || [article.category];
  const displayExcerpt = stripHtml(postDetail?.excerpt);
  const displayContent = postDetail?.content || '';

  const handleShare = async () => {
    try {
      const articleUri = postDetail?.uri || article.uri;
      const shareUrl = articleUri
        ? `https://claritydesk.org${articleUri}`
        : undefined;
      const shareMessage = shareUrl
        ? `${displayTitle}\n\nRead on ClarityDesk\n${shareUrl}`
        : `${displayTitle}\n\nRead on ClarityDesk`;
      await Share.share({
        title: displayTitle,
        message: shareMessage,
        ...(shareUrl ? { url: shareUrl } : {}),
      });
    } catch {
      // User cancelled
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background.primary }]}
    >
      {/* Search Bar */}
      <View style={styles.searchSection}>
        <SearchBar
          onPress={() => setShowSearchModal(true)}
          placeholder="Search articles..."
        />
      </View>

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
          <TouchableOpacity activeOpacity={0.7} style={styles.iconBtn}>
            <Icon
              name="bookmark-outline"
              size={22}
              color={colors.text.primary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Category Badge */}
        <View style={styles.categoryRow}>
          <View style={styles.categoryBadge}>
            <Typography
              variant="span"
              color={Colors.white}
              style={styles.categoryLabel}
            >
              Data | Sojo
            </Typography>
          </View>
        </View>

        {/* Title */}
        <Typography
          variant="h2"
          color={colors.text.primary}
          style={styles.articleTitle}
        >
          {displayTitle}
        </Typography>

        {/* Author + Meta */}
        <View style={styles.metaRow}>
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
          <Typography
            variant="span"
            color={colors.text.muted}
            style={styles.metaItem}
          >
            {displayDate}
          </Typography>
          <View style={styles.readTimeChip}>
            <Icon name="time-outline" size={13} color={colors.text.muted} />
            <Typography
              variant="span"
              color={colors.text.muted}
              style={styles.metaItem}
            >
              {article.readTime}
            </Typography>
          </View>
        </View>

        {/* Hero Image */}
        {!!displayImageUrl && (
          <Image source={{ uri: displayImageUrl }} style={styles.heroImage} />
        )}

        {/* Tags */}
        <TagPills tags={displayTags} />

        {/* Article Body */}
        <View style={styles.bodySection}>
          {loadingDetail ? (
            <ActivityIndicator
              size="large"
              color={Colors.accent}
              style={styles.loader}
            />
          ) : displayContent ? (
            <RenderHtml
              contentWidth={width - HORIZONTAL_PADDING * 2}
              source={{ html: displayContent }}
              baseStyle={{
                color: colors.text.primary,
                fontSize: 16,
                lineHeight: 24,
              }}
              tagsStyles={{
                p: { marginBottom: 14, color: colors.text.primary },
                h1: { color: colors.text.primary, marginBottom: 12 },
                h2: { color: colors.text.primary, marginBottom: 10 },
                h3: { color: colors.text.primary, marginBottom: 10 },
                li: { color: colors.text.primary, marginBottom: 8 },
                a: { color: Colors.accent, textDecorationLine: 'none' },
              }}
            />
          ) : (
            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.bodyText}
            >
              {displayExcerpt || 'No article content available.'}
            </Typography>
          )}
        </View>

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

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        source="dataSojo"
      />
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

  // Search Bar
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 14,
    paddingBottom: 20,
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

  // Category Badge
  categoryRow: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 12,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 5,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Title
  articleTitle: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },

  // Meta / Author
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    gap: 14,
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
  authorName: {
    fontSize: 12,
    textAlign: 'center',
  },
  coAuthorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  metaItem: {
    fontSize: 13,
  },
  readTimeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  // Hero Image
  heroImage: {
    width: width - HORIZONTAL_PADDING * 2,
    height: 200,
    borderRadius: 12,
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },

  // Body Sections
  bodySection: {
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
  },
  loader: {
    paddingVertical: 24,
  },

  // Divider
  divider: {
    height: 1,
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 24,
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
