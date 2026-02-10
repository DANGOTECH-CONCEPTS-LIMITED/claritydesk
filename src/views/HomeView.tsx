/**
 * Home View Component
 * Multi-section feed: Fact-Checks, Explainers, Data | Sojo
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
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useHome } from '../hooks/useHome';
import { Typography } from '../components/Typography';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { SearchModal } from '../components/SearchModal';
import { Article } from '../types/home.types';

const { width } = Dimensions.get('window');
const HORIZONTAL_PADDING = 16;
const GRID_GAP = 14;
const GRID_CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - GRID_GAP) / 2;

// --- Shared sub-components ---

const VerdictBadge: React.FC<{ verdict: Article['verdict'] }> = ({ verdict }) => {
  const bgColor =
    verdict === 'False'
      ? '#1B3A4B'
      : verdict === 'Misleading'
        ? '#FF9900'
        : verdict === 'True'
          ? Colors.accent
          : Colors.text.muted;

  return (
    <View style={[styles.verdictBadge, { backgroundColor: bgColor }]}>
      <Typography variant="span" color={Colors.white} style={styles.verdictText}>
        {verdict.toUpperCase()}
      </Typography>
    </View>
  );
};

const CategoryTag: React.FC<{ label: string; color?: string }> = ({
  label,
  color = Colors.primary,
}) => (
  <View style={[styles.categoryTag, { backgroundColor: color }]}>
    <Typography variant="span" color={Colors.white} style={styles.categoryText}>
      {label}
    </Typography>
  </View>
);

const SectionHeader: React.FC<{
  title: string;
  onViewAll: () => void;
  light?: boolean;
  titleColor?: string;
}> = ({ title, onViewAll, light, titleColor }) => (
  <View style={styles.sectionHeader}>
    <Typography variant="h3" color={light ? Colors.white : (titleColor || Colors.primary)} style={styles.sectionTitle}>
      {title}
    </Typography>
    <TouchableOpacity
      style={[styles.viewAllButton, light && styles.viewAllButtonLight]}
      onPress={onViewAll}
      activeOpacity={0.7}
    >
      <Typography variant="span" color={light ? Colors.primary : Colors.white} style={styles.viewAllText}>
        View All
      </Typography>
    </TouchableOpacity>
  </View>
);

const MetadataRow: React.FC<{ date: string; readTime: string; mutedColor?: string }> = ({ date, readTime, mutedColor }) => {
  const color = mutedColor || Colors.text.muted;
  return (
    <View style={styles.metadataRow}>
      <Typography variant="span" color={color} style={styles.metadataText}>
        {date}
      </Typography>
      <View style={styles.readTimeRow}>
        <Icon name="time-outline" size={12} color={color} />
        <Typography variant="span" color={color} style={styles.metadataText}>
          {readTime}
        </Typography>
      </View>
    </View>
  );
};

// Featured card with large image
const FeaturedCard: React.FC<{
  article: Article;
  categoryLabel: string;
  categoryColor?: string;
  onPress: (id: string) => void;
  cardStyle?: object;
  titleColor?: string;
}> = ({ article, categoryLabel, categoryColor, onPress, cardStyle, titleColor }) => (
  <TouchableOpacity
    style={[styles.featuredCard, cardStyle]}
    onPress={() => onPress(article.id)}
    activeOpacity={0.8}
  >
    {article.imageUrl ? (
      <Image source={{ uri: article.imageUrl }} style={styles.featuredImage} />
    ) : (
      <View style={[styles.featuredImage, { backgroundColor: article.imageColor }]} />
    )}
    {article.verdict && (
      <View style={styles.verdictContainer}>
        <VerdictBadge verdict={article.verdict} />
      </View>
    )}
    <View style={styles.featuredContent}>
      <CategoryTag label={categoryLabel} color={categoryColor} />
      <Typography variant="p" color={titleColor || Colors.primary} style={styles.featuredTitle}>
        {article.title}
      </Typography>
      <MetadataRow date={article.date} readTime={article.readTime} />
    </View>
  </TouchableOpacity>
);

// Horizontal list item with thumbnail
const ArticleListItem: React.FC<{
  article: Article;
  categoryLabel: string;
  categoryColor?: string;
  onPress: (id: string) => void;
  cardStyle?: object;
  titleColor?: string;
  mutedColor?: string;
}> = ({ article, categoryLabel, categoryColor, onPress, cardStyle, titleColor, mutedColor }) => (
  <TouchableOpacity
    style={[styles.listItem, cardStyle]}
    onPress={() => onPress(article.id)}
    activeOpacity={0.8}
  >
    {article.imageUrl ? (
      <Image source={{ uri: article.imageUrl }} style={styles.thumbnail} />
    ) : (
      <View style={[styles.thumbnail, { backgroundColor: article.imageColor }]} />
    )}
    <View style={styles.listItemContent}>
      <View style={styles.tagsRow}>
        <CategoryTag label={categoryLabel} color={categoryColor} />
        {article.verdict && <VerdictBadge verdict={article.verdict} />}
      </View>
      <Typography
        variant="p"
        color={titleColor || Colors.primary}
        style={styles.listItemTitle}
        numberOfLines={2}
      >
        {article.title}
      </Typography>
      {article.excerpt && (
        <Typography
          variant="span"
          color={mutedColor || Colors.text.muted}
          style={styles.listItemExcerpt}
          numberOfLines={1}
        >
          {article.excerpt}
        </Typography>
      )}
      <View style={styles.listItemFooter}>
        <MetadataRow date={article.date} readTime={article.readTime} mutedColor={mutedColor} />
        <Icon name="bookmark-outline" size={18} color={mutedColor || Colors.text.muted} />
      </View>
    </View>
  </TouchableOpacity>
);

// --- Mock data for Explainers and Data | Sojo sections ---

type ExplainerItem = {
  id: string;
  title: string;
  date: string;
  readTime: string;
  imageUrl: string;
  excerpt?: string;
};

const EXPLAINER_ARTICLES: ExplainerItem[] = [
  {
    id: 'ex1',
    title: 'Understanding Inflation: How It Affects Your Daily Life',
    date: 'Feb 4, 2026',
    readTime: '8 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ex2',
    title: 'How to Verify Information During Election Season',
    date: 'Jan 31, 2026',
    readTime: '7 min read',
    excerpt: 'Essential tips for identifying misinformation...',
    imageUrl:
      'https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ex3',
    title: "Understanding Electoral Systems: A Beginner's Guide",
    date: 'Jan 29, 2026',
    readTime: '9 min read',
    excerpt: 'Learn about different voting systems and how they work...',
    imageUrl:
      'https://images.unsplash.com/photo-1573497491765-dccce02c3021?auto=format&fit=crop&w=800&q=80',
  },
];

type DataSojoItem = {
  id: string;
  title: string;
  date: string;
  readTime: string;
  imageUrl: string;
};

const DATA_SOJO_ARTICLES: DataSojoItem[] = [
  {
    id: 'ds1',
    title: 'Analyzing Government Budget Allocations 2026',
    date: 'Feb 2, 2026',
    readTime: '10 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ds2',
    title: 'Education Spending by Region: A Data Analysis',
    date: 'Jan 28, 2026',
    readTime: '8 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
  },
];

// --- Main Component ---

interface HomeViewProps {
  onViewAll?: () => void;
  onArticlePress?: (articleId: string) => void;
  onViewDataSojo?: () => void;
  onDataSojoPress?: (articleId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onViewAll,
  onArticlePress,
  onViewDataSojo,
  onDataSojoPress,
}) => {
  const { data, actions } = useHome();
  const { darkMode, colors: themeColors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);

  const factCheckList = data.articles.slice(1, 3);

  const openWhatsApp = () => {
    const phone = '256726313565';
    const message = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url);
  };

  const cardBg = { backgroundColor: themeColors.background.primary };
  const borderColor = darkMode ? themeColors.background.tertiary : '#E0E0E0';

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background.secondary }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <TouchableOpacity
            style={[styles.searchContainer, darkMode && { backgroundColor: themeColors.background.tertiary }]}
            onPress={() => setShowSearchModal(true)}
            activeOpacity={0.7}
          >
            <Icon name="search-outline" size={20} color={themeColors.text.muted} />
            <Typography variant="p" color={themeColors.text.muted} style={styles.searchPlaceholder}>
              Search articles...
            </Typography>
          </TouchableOpacity>
        </View>

        {/* ===== FACT-CHECKS SECTION ===== */}
        <SectionHeader
          title="FACT-CHECKS"
          onViewAll={onViewAll || actions.handleViewAll}
          titleColor={themeColors.text.primary}
        />

        {data.featuredArticle && (
          <FeaturedCard
            article={data.featuredArticle}
            categoryLabel="Fact-Checks"
            onPress={onArticlePress || actions.handleArticlePress}
            cardStyle={cardBg}
            titleColor={themeColors.text.primary}
          />
        )}

        {factCheckList.map(article => (
          <ArticleListItem
            key={article.id}
            article={article}
            categoryLabel="Fact-Checks"
            onPress={onArticlePress || actions.handleArticlePress}
            cardStyle={cardBg}
            titleColor={themeColors.text.primary}
            mutedColor={themeColors.text.muted}
          />
        ))}

        {/* ===== EXPLAINERS SECTION ===== */}
        <View style={styles.explainersSection}>
          <SectionHeader
            title="EXPLAINERS"
            onViewAll={() => {}}
            light
          />

          <FeaturedCard
            article={{
              id: EXPLAINER_ARTICLES[0].id,
              title: EXPLAINER_ARTICLES[0].title,
              category: 'Explainers',
              verdict: 'Unverified',
              date: EXPLAINER_ARTICLES[0].date,
              readTime: EXPLAINER_ARTICLES[0].readTime,
              source: '',
              imageColor: '#5A7D9A',
              imageUrl: EXPLAINER_ARTICLES[0].imageUrl,
            }}
            categoryLabel="Explainers"
            categoryColor={Colors.accent}
            onPress={() => {}}
            cardStyle={cardBg}
            titleColor={themeColors.text.primary}
          />

          {EXPLAINER_ARTICLES.slice(1).map(item => (
            <ArticleListItem
              key={item.id}
              article={{
                id: item.id,
                title: item.title,
                category: 'Explainers',
                verdict: 'Unverified',
                date: item.date,
                readTime: item.readTime,
                source: '',
                imageColor: '#5A7D9A',
                imageUrl: item.imageUrl,
                excerpt: item.excerpt,
              }}
              categoryLabel="Explainers"
              categoryColor={Colors.accent}
              onPress={() => {}}
              cardStyle={cardBg}
              titleColor={themeColors.text.primary}
              mutedColor={themeColors.text.muted}
            />
          ))}
        </View>

        {/* ===== DATA | SOJO SECTION ===== */}
        <SectionHeader
          title="DATA | SOJO"
          onViewAll={onViewDataSojo || (() => {})}
          titleColor={themeColors.text.primary}
        />

        <View style={styles.gridContainer}>
          {DATA_SOJO_ARTICLES.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.gridCard, cardBg, { borderColor }]}
              activeOpacity={0.85}
              onPress={onDataSojoPress ? () => onDataSojoPress(item.id) : undefined}
            >
              <Image source={{ uri: item.imageUrl }} style={styles.gridCardImage} />
              <View style={styles.gridCardContent}>
                <CategoryTag label="Data | Sojo" />
                <Typography
                  variant="p"
                  color={themeColors.text.primary}
                  style={styles.gridCardTitle}
                  numberOfLines={2}
                >
                  {item.title}
                </Typography>
                <MetadataRow date={item.date} readTime={item.readTime} mutedColor={themeColors.text.muted} />
                <TouchableOpacity
                  style={styles.viewDetailsButton}
                  onPress={onDataSojoPress ? () => onDataSojoPress(item.id) : undefined}
                  activeOpacity={0.7}
                >
                  <Typography variant="span" color={Colors.accent} style={styles.viewDetailsText}>
                    View Details
                  </Typography>
                  <Icon name="chevron-forward" size={16} color={Colors.accent} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* WhatsApp FAB */}
      <TouchableOpacity style={styles.fab} onPress={openWhatsApp} activeOpacity={0.8}>
        <Icon name="logo-whatsapp" size={28} color={Colors.white} />
      </TouchableOpacity>

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onArticlePress={onArticlePress || actions.handleArticlePress}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 80,
  },

  // Search
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },

  // Explainers Section
  explainersSection: {
    backgroundColor: '#44ADB5',
    paddingVertical: 4,
    marginTop: 10,
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  viewAllButton: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  viewAllButtonLight: {
    backgroundColor: Colors.white,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Verdict Badge
  verdictBadge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 4,
    alignItems: 'center',
  },
  verdictText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  // Category Tag
  categoryTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Metadata
  metadataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  readTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metadataText: {
    fontSize: 11,
  },

  // Featured Card
  featuredCard: {
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 14,
    backgroundColor: Colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  featuredImage: {
    width: '100%',
    height: 220,
  },
  verdictContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  featuredContent: {
    padding: 14,
    gap: 8,
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
  },

  // List Item
  listItem: {
    flexDirection: 'row',
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 14,
    backgroundColor: Colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  thumbnail: {
    width: 110,
    height: 130,
  },
  listItemContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
    gap: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 2,
  },
  listItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  listItemExcerpt: {
    fontSize: 12,
    lineHeight: 17,
  },
  listItemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },

  // Grid (Data | Sojo)
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: GRID_GAP,
  },
  gridCard: {
    width: GRID_CARD_WIDTH,
    backgroundColor: Colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: '#E0E0E0',
    elevation: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  gridCardImage: {
    width: '100%',
    height: 120,
  },
  gridCardContent: {
    padding: 12,
    gap: 8,
  },
  gridCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  viewDetailsText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // FAB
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
