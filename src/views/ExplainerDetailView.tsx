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
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchModal } from '../components/SearchModal';
import { TagPills } from '../components/TagPills';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

const HORIZONTAL_PADDING = 16;

type ExplainerArticle = {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  imageUrl: string;
};

interface ExplainerDetail {
  author: string;
  tags: string[];
  sections: { heading: string; body: string; bullets?: string[] }[];
  postViews: number;
}

const EXPLAINER_DETAILS: Record<string, ExplainerDetail> = {
  '1': {
    author: 'Sarah Nalubega',
    tags: ['Economy', 'Inflation', 'Finance'],
    sections: [
      {
        heading: 'Why It Matters',
        body: 'Inflation affects every aspect of daily life, from the price of food to transportation costs. Understanding how it works helps citizens make better financial decisions.',
      },
      {
        heading: 'Key Concepts',
        body: 'Here are the core concepts to understand about inflation:',
        bullets: [
          'Consumer Price Index (CPI) - Measures average price changes over time',
          'Demand-pull inflation - When demand exceeds supply',
          'Cost-push inflation - When production costs rise',
          'Monetary policy - How central banks control money supply',
          'Real vs nominal wages - The difference inflation makes to your pay',
        ],
      },
    ],
    postViews: 1024,
  },
  '2': {
    author: 'James Wilson',
    tags: ['Elections', 'Misinformation', 'Verification'],
    sections: [
      {
        heading: 'Why It Matters',
        body: 'During election periods, misinformation spreads rapidly. Learning to verify information is crucial for making informed decisions.',
      },
      {
        heading: 'Verification Steps',
        body: '',
        bullets: [
          'Check the source - Is it credible and authoritative?',
          'Cross-reference - Do multiple reliable sources confirm it?',
          'Look for evidence - Are claims backed by data or documents?',
          'Check the date - Is the information current and relevant?',
          'Consult fact-checkers - What do established fact-checking organizations say?',
        ],
      },
    ],
    postViews: 456,
  },
  '3': {
    author: 'David Okello',
    tags: ['Civic Education', 'Community', 'Democracy'],
    sections: [
      {
        heading: 'Why It Matters',
        body: 'Civic engagement is the foundation of a healthy democracy. When citizens participate actively, communities become stronger and more resilient.',
      },
      {
        heading: 'Ways to Get Involved',
        body: '',
        bullets: [
          'Attend community meetings and town halls',
          'Volunteer for local organizations',
          'Stay informed about local policies and decisions',
          'Exercise your right to vote in every election',
          'Engage with elected representatives on issues that matter',
        ],
      },
    ],
    postViews: 312,
  },
};

const SOCIAL_ICONS = [
  { id: 'fb', icon: 'logo-facebook', color: '#1877F2' },
  { id: 'tw', icon: 'logo-twitter', color: '#1DA1F2' },
  { id: 'li', icon: 'logo-linkedin', color: '#0A66C2' },
  { id: 'vk', icon: 'logo-vk', color: '#4C75A3' },
  { id: 'wa', icon: 'logo-whatsapp', color: '#25D366' },
];

const RELATED_ARTICLES: ExplainerArticle[] = [
  {
    id: 'r1',
    title: 'Election Commission Confirms New Voter Registration Dates',
    category: 'EX Politics',
    date: 'Jan 28, 2026',
    readTime: '5 min read',
    imageUrl: 'https://images.unsplash.com/photo-1573497491765-dccce02c3021?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'r2',
    title: 'Understanding Budget Allocations for Healthcare',
    category: 'EX Health',
    date: 'Jan 20, 2026',
    readTime: '6 min read',
    imageUrl: 'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=800&q=80',
  },
];

interface ExplainerDetailViewProps {
  article: ExplainerArticle;
  onBack: () => void;
}

export const ExplainerDetailView: React.FC<ExplainerDetailViewProps> = ({ article, onBack }) => {
  const { colors: themeColors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);

  const detail = EXPLAINER_DETAILS[article.id] || EXPLAINER_DETAILS['2'];

  const handleShare = async () => {
    const shareMessage = `${article.title}\n\nRead more on ClarityDesk\nhttps://claritydesk.com/explainers/${article.id}`;
    await Share.share({
      title: article.title,
      message: shareMessage,
    });
  };

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColors.background.primary,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColors.white,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 8,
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
      {/* Search Bar */}
      <View style={styles.searchSection}>
        <TouchableOpacity
          style={dynamicStyles.searchContainer}
          onPress={() => setShowSearchModal(true)}
          activeOpacity={0.7}
        >
          <Icon name="search-outline" size={20} color={themeColors.text.muted} />
          <Typography variant="p" color={themeColors.text.muted} style={styles.searchPlaceholder}>
            Search articles...
          </Typography>
        </TouchableOpacity>
      </View>

      {/* Back Row + Actions */}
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
          <TouchableOpacity activeOpacity={0.7}>
            <Icon name="bookmark-outline" size={22} color={themeColors.text.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.thinDivider} />

        {/* Category Tag */}
        <View style={styles.articleHeader}>
          <View style={styles.categoryTag}>
            <Typography variant="span" color={Colors.white} style={styles.categoryText}>
              Explainers
            </Typography>
          </View>

          {/* Title */}
          <Typography variant="h2" color={themeColors.text.primary} style={styles.articleTitle}>
            {article.title}
          </Typography>

          {/* Author & Meta */}
          <View style={styles.metaRow}>
            <Typography variant="span" color={themeColors.text.muted} style={styles.metaText}>
              By {detail.author}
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
        <Image source={{ uri: article.imageUrl }} style={styles.heroImage} />

        {/* Tags */}
        <TagPills tags={detail.tags} />

        {/* Content Sections */}
        {detail.sections.map((section, idx) => (
          <View key={idx} style={styles.bodySection}>
            <Typography variant="h3" color={themeColors.text.primary} style={styles.sectionHeading}>
              {section.heading}
            </Typography>
            {section.body ? (
              <Typography variant="p" color={themeColors.text.primary} style={styles.bodyText}>
                {section.body}
              </Typography>
            ) : null}
            {section.bullets?.map((item, i) => (
              <Typography key={i} variant="p" color={themeColors.text.primary} style={styles.bodyText}>
                {item}
              </Typography>
            ))}
          </View>
        ))}

        {/* Post Views */}
        <View style={styles.postViewsRow}>
          <Icon name="bar-chart-outline" size={18} color={themeColors.text.muted} />
          <Typography variant="span" color={themeColors.text.muted} style={styles.postViewsText}>
            Post Views: {detail.postViews.toLocaleString()}
          </Typography>
        </View>

        {/* Social Share Icons */}
        <View style={styles.socialRow}>
          {SOCIAL_ICONS.map(s => (
            <TouchableOpacity key={s.id} style={[styles.socialCircle, { backgroundColor: s.color }]} activeOpacity={0.7}>
              <Icon name={s.icon} size={20} color={Colors.white} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.thinDivider} />

        {/* Related Articles */}
        <View style={styles.relatedSection}>
          <Typography variant="h3" color={themeColors.text.primary} style={styles.relatedTitle}>
            Related Articles
          </Typography>

          {RELATED_ARTICLES.map(ra => (
            <View key={ra.id} style={dynamicStyles.relatedCard}>
              <Image source={{ uri: ra.imageUrl }} style={styles.relatedImage} />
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
            </View>
          ))}
        </View>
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
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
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
