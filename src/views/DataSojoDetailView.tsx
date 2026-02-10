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
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchModal } from '../components/SearchModal';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

const { width } = Dimensions.get('window');
const HORIZONTAL_PADDING = 16;

interface DataSojoArticle {
  id: string;
  title: string;
  category: 'Data Stories' | 'Solution Stories';
  date: string;
  readTime: string;
  imageUrl: string;
}

interface DataSojoDetailViewProps {
  article: DataSojoArticle;
  onBack: () => void;
}

const SOCIAL_SHARE = [
  { id: 'facebook', icon: 'logo-facebook', color: '#1877F2', bg: '#E7F0FF' },
  { id: 'twitter', icon: 'logo-twitter', color: '#000000', bg: '#F0F0F0' },
  { id: 'linkedin', icon: 'logo-linkedin', color: '#0A66C2', bg: '#E8F1FA' },
  { id: 'vk', icon: 'globe-outline', color: '#4680C2', bg: '#E8F0FA' },
  { id: 'whatsapp', icon: 'logo-whatsapp', color: '#25D366', bg: '#E6F9ED' },
];

const TAGS = ['Budget', 'Government Spending', 'Data Analysis'];

const RELATED_ARTICLES = [
  {
    id: 'r1',
    title: 'Education Spending by Region: Interactive Data Breakdown',
    date: 'Jan 28, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'r2',
    title: 'Healthcare Infrastructure Investment Analysis 2025',
    date: 'Jan 20, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80',
  },
];

const ARTICLE_BODY = {
  overview:
    'This comprehensive analysis examines government budget allocation trends from 2020 to 2026, highlighting shifts in spending priorities across key sectors including education, healthcare, infrastructure, and defense.',
  keyFindings: [
    'Education spending increased by 23% between 2020 and 2026, with the largest jump occurring in the 2024-2025 fiscal year.',
    'Healthcare allocations saw a significant boost post-pandemic, rising from 8% to 14% of total government expenditure.',
    'Infrastructure investment remained steady at approximately 18% of the budget, with a notable shift from road construction to digital infrastructure.',
    'Defense spending decreased proportionally from 12% to 9%, reflecting a strategic pivot toward social sector investments.',
  ],
};

export const DataSojoDetailView: React.FC<DataSojoDetailViewProps> = ({
  article,
  onBack,
}) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);

  const handleShare = async () => {
    try {
      await Share.share({
        title: article.title,
        message: `${article.title}\n\nRead on ClarityDesk`,
      });
    } catch {
      // User cancelled
    }
  };

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  const CARD_GAP = 14;
  const CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      {/* Search Bar - Fixed */}
      <View style={styles.searchSection}>
        <TouchableOpacity
          style={[styles.searchContainer, { backgroundColor: colors.background.primary }]}
          onPress={() => setShowSearchModal(true)}
          activeOpacity={0.7}
        >
          <Icon name="search-outline" size={20} color={colors.text.muted} />
          <Typography variant="p" color={colors.text.muted} style={styles.searchPlaceholder}>
            Search articles...
          </Typography>
        </TouchableOpacity>
      </View>

      {/* Back + Action Icons - Fixed */}
      <View style={[styles.headerRow, { backgroundColor: colors.background.primary }]}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backRow}>
          <Icon name="arrow-back" size={22} color={colors.text.primary} />
          <Typography variant="p" color={colors.text.primary} style={styles.backText}>
            Back
          </Typography>
        </TouchableOpacity>
        <View style={styles.actionIcons}>
          <TouchableOpacity onPress={handleShare} activeOpacity={0.7} style={styles.iconBtn}>
            <Icon name="share-social-outline" size={22} color={colors.text.primary} />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} style={styles.iconBtn}>
            <Icon name="bookmark-outline" size={22} color={colors.text.primary} />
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
            <Typography variant="span" color={Colors.white} style={styles.categoryLabel}>
              Data | Sojo
            </Typography>
          </View>
        </View>

        {/* Title */}
        <Typography variant="h2" color={colors.text.primary} style={styles.articleTitle}>
          {article.title}
        </Typography>

        {/* Author + Meta */}
        <View style={styles.metaRow}>
          <View style={styles.authorAvatar}>
            <Icon name="person" size={16} color={Colors.white} />
          </View>
          <View style={styles.metaText}>
            <Typography variant="p" color={colors.text.primary} style={styles.authorName}>
              ClarityDesk Team
            </Typography>
            <Typography variant="span" color={colors.text.muted} style={styles.metaInfo}>
              {article.date}  •  {article.readTime}
            </Typography>
          </View>
        </View>

        {/* Hero Image */}
        <Image source={{ uri: article.imageUrl }} style={styles.heroImage} />

        {/* Tags */}
        <View style={styles.tagsRow}>
          {TAGS.map(tag => (
            <View key={tag} style={[styles.tag, { backgroundColor: colors.background.tertiary }]}>
              <Typography variant="span" color={colors.text.primary} style={styles.tagText}>
                {tag}
              </Typography>
            </View>
          ))}
        </View>

        {/* Overview Section */}
        <View style={styles.bodySection}>
          <Typography variant="h3" color={colors.text.primary} style={styles.sectionTitle}>
            Overview
          </Typography>
          <Typography variant="p" color={colors.text.secondary} style={styles.bodyText}>
            {ARTICLE_BODY.overview}
          </Typography>
        </View>

        {/* Key Findings Section */}
        <View style={styles.bodySection}>
          <Typography variant="h3" color={colors.text.primary} style={styles.sectionTitle}>
            Key Findings
          </Typography>
          {ARTICLE_BODY.keyFindings.map((finding, index) => (
            <View key={index} style={styles.findingRow}>
              <View style={styles.bulletCircle}>
                <Typography variant="span" color={Colors.white} style={styles.bulletNum}>
                  {index + 1}
                </Typography>
              </View>
              <Typography
                variant="p"
                color={colors.text.secondary}
                style={styles.findingText}
              >
                {finding}
              </Typography>
            </View>
          ))}
        </View>

        {/* Post Views */}
        <View style={styles.viewsRow}>
          <Icon name="eye-outline" size={18} color={colors.text.muted} />
          <Typography variant="span" color={colors.text.muted} style={styles.viewsText}>
            1,245 views
          </Typography>
        </View>

        {/* Social Share */}
        <View style={styles.socialSection}>
          <Typography variant="p" color={colors.text.primary} style={styles.shareLabel}>
            Share this article
          </Typography>
          <View style={styles.socialRow}>
            {SOCIAL_SHARE.map(item => (
              <TouchableOpacity
                key={item.id}
                style={[styles.socialCircle, { backgroundColor: item.bg }]}
                activeOpacity={0.7}
                onPress={handleShare}
              >
                <Icon name={item.icon} size={20} color={item.color} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.background.tertiary }]} />

        {/* Related Articles */}
        <View style={styles.relatedSection}>
          <Typography variant="h3" color={colors.text.primary} style={styles.relatedTitle}>
            Related Articles
          </Typography>
          <View style={styles.relatedGrid}>
            {RELATED_ARTICLES.map(item => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.relatedCard,
                  {
                    width: CARD_WIDTH,
                    backgroundColor: colors.background.secondary,
                    borderColor: colors.background.tertiary,
                  },
                ]}
                activeOpacity={0.85}
                onPress={() => {}}
              >
                <Image source={{ uri: item.imageUrl }} style={styles.relatedImage} />
                <View style={styles.relatedContent}>
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.relatedCardTitle}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Typography>
                  <Typography variant="span" color={colors.text.muted} style={styles.relatedDate}>
                    {item.date}
                  </Typography>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* WhatsApp FAB */}
      <TouchableOpacity style={styles.fab} onPress={openWhatsApp} activeOpacity={0.85}>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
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
    borderRadius: 12,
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
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },
  authorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  metaText: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
  },
  metaInfo: {
    fontSize: 12,
    marginTop: 2,
  },

  // Hero Image
  heroImage: {
    width: width - HORIZONTAL_PADDING * 2,
    height: 200,
    borderRadius: 12,
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },

  // Tags
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: 8,
    marginBottom: 24,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
  },

  // Body Sections
  bodySection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
  },

  // Key Findings
  findingRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  bulletCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  bulletNum: {
    fontSize: 12,
    fontWeight: '700',
  },
  findingText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
  },

  // Views
  viewsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 20,
    gap: 6,
  },
  viewsText: {
    fontSize: 13,
  },

  // Social Share
  socialSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 24,
  },
  shareLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Divider
  divider: {
    height: 1,
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 24,
  },

  // Related Articles
  relatedSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 20,
  },
  relatedTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
  relatedGrid: {
    flexDirection: 'row',
    gap: 14,
  },
  relatedCard: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 0.5,
  },
  relatedImage: {
    width: '100%',
    height: 110,
  },
  relatedContent: {
    padding: 10,
  },
  relatedCardTitle: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    marginBottom: 6,
  },
  relatedDate: {
    fontSize: 11,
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
