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
import { TagPills } from '../components/TagPills';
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
    category: 'Explainers',
    title: 'Understanding Inflation: How It Affects Your Daily Life',
    imageUrl:
      'https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'r2',
    category: 'Fact-Checks',
    title: "Minister's Statement on Healthcare Funding Lacks Context",
    imageUrl:
      'https://images.unsplash.com/photo-1573497491765-dccce02c3021?auto=format&fit=crop&w=800&q=80',
  },
];

const ARTICLE_BODY = {
  overview:
    'Our analysis of government budget data from 2020 to 2026 reveals significant shifts in spending priorities across various sectors.',
  keyFindings: [
    'Healthcare spending increased by 45% over the period',
    'Education funding grew by 32%',
    'Infrastructure investment saw a 28% increase',
    'Defense budget remained relatively stable',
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
          <Typography variant="span" color={colors.text.muted} style={styles.metaItem}>
            By Lisa Anderson
          </Typography>
          <Typography variant="span" color={colors.text.muted} style={styles.metaItem}>
            {article.date}
          </Typography>
          <View style={styles.readTimeChip}>
            <Icon name="time-outline" size={13} color={colors.text.muted} />
            <Typography variant="span" color={colors.text.muted} style={styles.metaItem}>
              {article.readTime}
            </Typography>
          </View>
        </View>

        {/* Hero Image */}
        <Image source={{ uri: article.imageUrl }} style={styles.heroImage} />

        {/* Tags */}
        <TagPills tags={TAGS} />

        {/* Overview Section */}
        <View style={styles.bodySection}>
          <Typography variant="h3" color={colors.text.primary} style={styles.sectionTitle}>
            Overview
          </Typography>
          <Typography variant="p" color={colors.text.primary} style={styles.bodyText}>
            {ARTICLE_BODY.overview}
          </Typography>
        </View>

        {/* Key Findings Section */}
        <View style={styles.bodySection}>
          <Typography variant="h3" color={colors.text.primary} style={styles.sectionTitle}>
            Key Findings
          </Typography>
          {ARTICLE_BODY.keyFindings.map((finding, index) => (
            <Typography key={index} variant="p" color={colors.text.primary} style={styles.bodyText}>
              {finding}
            </Typography>
          ))}
        </View>

        {/* Post Views */}
        <View style={styles.viewsRow}>
          <Icon name="bar-chart-outline" size={18} color={colors.text.muted} />
          <Typography variant="span" style={styles.viewsText}>
            Post Views: 789
          </Typography>
        </View>

        {/* Social Share */}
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

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.background.tertiary }]} />

        {/* Related Articles */}
        <View style={styles.relatedSection}>
          <Typography variant="h3" color={colors.text.primary} style={styles.relatedTitle}>
            Related Articles
          </Typography>
          <View style={styles.relatedList}>
            {RELATED_ARTICLES.map(item => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.relatedCard,
                  {
                    backgroundColor: colors.background.secondary,
                    borderColor: colors.background.tertiary,
                  },
                ]}
                activeOpacity={0.85}
                onPress={() => {}}
              >
                <Image source={{ uri: item.imageUrl }} style={styles.relatedImage} />
                <View style={styles.relatedContent}>
                  <View style={styles.relatedTag}>
                    <Typography variant="span" color={Colors.white} style={styles.relatedTagText}>
                      {item.category}
                    </Typography>
                  </View>
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.relatedCardTitle}
                    numberOfLines={2}
                  >
                    {item.title}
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
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    gap: 14,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
  },


  // Views
  viewsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginTop: 16,
    marginBottom: 20,
    gap: 6,
  },
  viewsText: {
    fontSize: 13,
  },

  // Social Share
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
  relatedList: {
    gap: 12,
  },
  relatedCard: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 0.5,
  },
  relatedImage: {
    width: 120,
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
