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
import { TagPills } from '../components/TagPills';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { Article } from '../types/home.types';
import { HomeService } from '../services/HomeService';
import { fetchPostByNodeUri } from '../services/GraphQLService';
import { Footer } from '../components/Footer';
import { ArticleDetailSkeleton } from '../components/SkeletonLoader';
import { useBookmarks } from '../hooks/useBookmarks';

const HORIZONTAL_PADDING = 16;

// Extended article detail data (mock)
interface ArticleDetail {
  author: string;
  tags: string[];
  verdictSummary: string;
  statement: string;
  whatsMissing: string[];
  verdictExplanation: string;
  postViews: number;
}

const ARTICLE_DETAILS: Record<string, ArticleDetail> = {
  '1': {
    author: 'John Mukasa',
    tags: ['Economy', 'Government', 'Statistics'],
    verdictSummary: 'The economic growth figures cited do not match verified data.',
    statement: 'The President claimed the economy grew by 8.5% last quarter.',
    whatsMissing: [
      'Official statistics show growth at 3.2%',
      'The methodology used was not standard',
      'Regional disparities were not accounted for',
    ],
    verdictExplanation: 'The claim is not supported by available evidence from official statistical bodies and international organizations.',
    postViews: 1024,
  },
  '2': {
    author: 'Emma Williams',
    tags: ['Healthcare', 'Budget', 'Politics'],
    verdictSummary: 'This claim is technically true but lacks important context.',
    statement: 'The Health Minister claimed that healthcare funding has increased by 20% this year.',
    whatsMissing: [
      'Inflation rate of 18% during the same period',
      'Real increase is only 2% when adjusted for inflation',
      'Population growth requiring additional healthcare services',
    ],
    verdictExplanation: 'The statement is technically true but omits important context that significantly changes its meaning.',
    postViews: 678,
  },
  '3': {
    author: 'Sarah Nalubega',
    tags: ['Tax', 'Policy', 'Social Media'],
    verdictSummary: 'The claims made align with official policy documents.',
    statement: 'A viral post claimed the new tax policy would raise income tax by 5%.',
    whatsMissing: [],
    verdictExplanation: 'The claim is accurate and verified against official government policy documents.',
    postViews: 452,
  },
  '4': {
    author: 'David Okello',
    tags: ['Employment', 'Statistics', 'Politics'],
    verdictSummary: 'The figures cited are outdated and do not reflect current data.',
    statement: 'The opposition leader claimed unemployment is at 45%.',
    whatsMissing: [
      'The 45% figure is from 2019, not current data',
      'Current verified rate is approximately 28%',
      'Informal employment was excluded from calculations',
    ],
    verdictExplanation: 'The claim uses outdated figures that misrepresent the current situation.',
    postViews: 890,
  },
};

const SOCIAL_ICONS = [
  { id: 'fb', icon: 'logo-facebook', color: '#1877F2' },
  { id: 'tw', icon: 'logo-twitter', color: '#1DA1F2' },
  { id: 'li', icon: 'logo-linkedin', color: '#0A66C2' },
  { id: 'vk', icon: 'logo-vk', color: '#4C75A3' },
  { id: 'wa', icon: 'logo-whatsapp', color: '#25D366' },
];

interface FactCheckDetailViewProps {
  articleId: string;
  onBack: () => void;
  onArticlePress?: (articleId: string) => void;
}

const VerdictBadge: React.FC<{ verdict: Article['verdict']; large?: boolean; colors?: typeof Colors }> = ({
  verdict,
  large,
  colors: themeColors,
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
    <View style={[styles.verdictBadge, large && styles.verdictBadgeLarge, { backgroundColor: bgColor }]}>
      <Typography
        variant="span"
        color={Colors.white}
        style={large ? styles.verdictBadgeTextLarge : styles.verdictBadgeText}
      >
        {verdict?.toUpperCase()}
      </Typography>
    </View>
  );
};

export const FactCheckDetailView: React.FC<FactCheckDetailViewProps> = ({ articleId, onBack, onArticlePress }) => {
  const { colors: themeColors } = useTheme();
  const { width } = useWindowDimensions();
  const [article, setArticle] = useState<Article | null>(null);
  const [allArticles, setAllArticles] = useState<Article[]>([]);
  const [fullContent, setFullContent] = useState<string | null>(null);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const homeServiceRef = useRef(new HomeService());
  const scrollViewRef = useRef<ScrollView>(null);
  const { isBookmarked, toggleBookmark } = useBookmarks();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setFullContent(null);
      try {
        // Use cached version to support offline viewing
        const articles = await homeServiceRef.current.fetchArticlesWithCache(true);
        setAllArticles(articles);
        const found = articles.find(a => a.id === articleId);
        if (found) {
          setArticle(found);
          // Fetch full post details via nodeByUri when a URI is available
          if (found.uri) {
            try {
              const data = await fetchPostByNodeUri(found.uri);
              const post = data?.nodeByUri;
              if (post?.__typename === 'Post' && post.content) {
                setFullContent(post.content);
              }
            } catch {
              // Silently fall back to cached excerpt
            }
          }
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [articleId]);

  // Scroll to top when article changes
  useEffect(() => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  }, [articleId]);

  const detail = ARTICLE_DETAILS[articleId] || ARTICLE_DETAILS['2'];

  const handleShare = async () => {
    if (article) {
      const shareMessage = `${article.title}\n\nVerdict: ${article.verdict || ''}\n\nRead more on ClarityDesk\nhttps://claritydesk.com/fact-checks/${article.id}`;
      await Share.share({
        title: article.title,
        message: shareMessage,
        url: `https://claritydesk.com/fact-checks/${article.id}`,
      });
    }
  };

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  // Get related articles (same category, different id)
  const relatedArticles = allArticles
    .filter(a => a.id !== articleId && a.category === article?.category)
    .slice(0, 2);

  const verdictBorderColor =
    article?.verdict === 'False'
      ? '#1B3A4B'
      : article?.verdict === 'Misleading'
        ? '#FF9900'
        : article?.verdict === 'True'
          ? Colors.accent
          : Colors.text.muted;

  // Dynamic styles
  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColors.background.primary,
    },
    verdictCard: {
      marginHorizontal: HORIZONTAL_PADDING,
      borderLeftWidth: 4,
      backgroundColor: themeColors.background.secondary,
      borderRadius: 6,
      padding: 16,
      marginBottom: 24,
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
      <View style={[styles.actionBar, { backgroundColor: themeColors.background.primary }]}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backRow}>
          <Icon name="arrow-back" size={22} color={themeColors.text.primary} />
          <Typography variant="p" color={themeColors.text.primary} style={styles.backText}>
            Back
          </Typography>
        </TouchableOpacity>
        <View style={styles.actionIcons}>
          <TouchableOpacity onPress={handleShare} activeOpacity={0.7}>
            <Icon name="share-social-outline" size={22} color={themeColors.text.primary} />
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
              name={article && isBookmarked(article.id, 'fact-check') ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color={article && isBookmarked(article.id, 'fact-check') ? Colors.accent : themeColors.text.primary}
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
                <Typography variant="span" color={Colors.white} style={styles.categoryText}>
                  {article.category}
                </Typography>
              </View>

              {/* Title */}
              <Typography variant="h2" color={themeColors.text.primary} style={styles.articleTitle}>
                {article.title}
              </Typography>

              {/* Author & Meta */}
              <View style={styles.metaRow}>
            <Typography variant="span" color={themeColors.text.muted} style={styles.metaText}>
              By {article.source}
            </Typography>
            <Typography variant="span" color={themeColors.text.muted} style={styles.metaText}>
              {article.date}
            </Typography>
            <View style={styles.readTimeChip}>
              <Icon name="time-outline" size={13} color={themeColors.text.muted} />
              <Typography variant="span" color={themeColors.text.muted} style={styles.metaText}>
                {article.readTime}
              </Typography>
            </View>
          </View>
        </View>

        {/* Hero Image */}
        {article.imageUrl ? (
          <Image source={{ uri: article.imageUrl }} style={styles.heroImage} />
        ) : (
          <View style={[styles.heroImage, { backgroundColor: article.imageColor }]} />
        )}

        {/* Tags */}
        {/* <TagPills tags={detail.tags} /> */}

        {/* Verdict Card */}
        {/* <View style={[dynamicStyles.verdictCard, { borderLeftColor: verdictBorderColor }]}>
          <View style={styles.verdictCardHeader}>
            <VerdictBadge verdict={article.verdict || 'Unverified'} large />
            <Typography variant="p" color={themeColors.text.primary} style={styles.verdictLabel}>
              Verdict
            </Typography>
          </View>
          <Typography variant="p" color={themeColors.text.muted} style={styles.verdictSummary}>
            {detail.verdictSummary}
          </Typography>
        </View> */}

        {/* Post Body */}
        <View style={styles.bodySection}>
          {fullContent ? (
            <RenderHtml
              contentWidth={width - HORIZONTAL_PADDING * 2}
              source={{ html: fullContent }}
              tagsStyles={{
                body: { color: themeColors.text.primary, fontSize: 16, lineHeight: 26 },
                p: { color: themeColors.text.primary, marginBottom: 12 },
                h1: { color: themeColors.text.primary, fontSize: 26, fontWeight: '700', marginBottom: 14 },
                h2: { color: themeColors.text.primary, fontSize: 22, fontWeight: '700', marginBottom: 12 },
                h3: { color: themeColors.text.primary, fontSize: 18, fontWeight: '600', marginBottom: 10 },
                a: { color: Colors.accent, textDecorationLine: 'underline' },
                li: { color: themeColors.text.primary, marginBottom: 6 },
                blockquote: { borderLeftWidth: 4, borderLeftColor: Colors.accent, paddingLeft: 12, fontStyle: 'italic', color: themeColors.text.muted },
                strong: { fontWeight: '700' },
                em: { fontStyle: 'italic' },
              }}
              defaultTextProps={{ selectable: true }}
            />
          ) : (
            <Typography variant="p" color={themeColors.text.primary} style={styles.bodyText}>
              {article.excerpt}
            </Typography>
          )}
        </View>

        {/* What's Missing */}
        {/* {detail.whatsMissing.length > 0 && (
          <View style={styles.bodySection}>
            <Typography variant="h3" color={themeColors.text.primary} style={styles.sectionHeading}>
              What's Missing
            </Typography>
            <Typography variant="p" color={themeColors.text.secondary} style={styles.bodyText}>
              While the nominal budget increased by 20%, the statement fails to mention:
            </Typography>
            {detail.whatsMissing.map((item, idx) => (
              <Typography key={idx} variant="p" color={themeColors.text.primary} style={styles.bodyText}>
                {item}
              </Typography>
            ))}
          </View>
        )} */}

        {/* Final Verdict */}
        {/* <View style={styles.bodySection}>
          <Typography variant="h3" color={themeColors.text.primary} style={styles.sectionHeading}>
            Verdict
          </Typography>
          <Typography variant="p" color={themeColors.text.primary} style={styles.bodyText}>
            <Typography variant="p" color={themeColors.text.primary} style={styles.boldText}>
              {article.verdict?.toUpperCase()}:
            </Typography>
            {' '}{detail.verdictExplanation}
          </Typography>
        </View> */}

        {/* Post Views */}
        {/* <View style={styles.postViewsRow}>
          <Icon name="bar-chart-outline" size={18} color={themeColors.text.muted} />
          <Typography variant="span" color={themeColors.text.muted} style={styles.postViewsText}>
            Post Views: {detail.postViews.toLocaleString()}
          </Typography>
        </View> */}

        {/* Social Share Icons */}
        {/* <View style={styles.socialRow}>
          {SOCIAL_ICONS.map(s => (
            <TouchableOpacity key={s.id} style={[styles.socialCircle, { backgroundColor: s.color }]} activeOpacity={0.7}>
              <Icon name={s.icon} size={20} color={Colors.white} />
            </TouchableOpacity>
          ))}
        </View> */}

        <View style={styles.thinDivider} />

        {/* Related Articles */}
        <View style={styles.relatedSection}>
          <Typography variant="h3" color={themeColors.text.primary} style={styles.relatedTitle}>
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
                <Image source={{ uri: ra.imageUrl }} style={styles.relatedImage} />
              ) : (
                <View style={[styles.relatedImage, { backgroundColor: ra.imageColor }]} />
              )}
              <View style={styles.relatedContent}>
                <View style={styles.relatedTag}>
                  <Typography variant="span" color={Colors.white} style={styles.relatedTagText}>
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
      <TouchableOpacity style={dynamicStyles.fab} onPress={openWhatsApp} activeOpacity={0.8}>
        <Icon name="logo-whatsapp" size={28} color={Colors.white} />
      </TouchableOpacity>

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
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

  // Verdict Card
  verdictCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  verdictBadge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 5,
  },
  verdictBadgeLarge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  verdictBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  verdictBadgeTextLarge: {
    fontSize: 13,
  },
  verdictLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  verdictSummary: {
    fontSize: 14,
    lineHeight: 22,
  },

  // Body sections
  bodySection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },
  sectionHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 16,
    lineHeight: 26,
    marginBottom: 4,
  },
  boldText: {
    fontWeight: 'bold',
  },

  // Post Views
  postViewsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: HORIZONTAL_PADDING,
    marginTop: 16,
    marginBottom: 16,
  },
  postViewsText: {
    fontSize: 14,
  },

  // Social share
  socialRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 24,
  },
  socialCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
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
