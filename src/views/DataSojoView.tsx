/**
 * Data | Sojo View Component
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
import { Typography } from '../components/Typography';
import { FilterChips } from '../components/FilterChips';
import { SearchModal } from '../components/SearchModal';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

const { width } = Dimensions.get('window');
const HORIZONTAL_PADDING = 16;
const CARD_GAP = 14;
const CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

const FILTERS = ['All', 'Data Stories', 'Solution Stories'] as const;

interface DataSojoArticle {
  id: string;
  title: string;
  category: 'Data Stories' | 'Solution Stories';
  date: string;
  readTime: string;
  imageUrl: string;
}

const ARTICLES: DataSojoArticle[] = [
  {
    id: 'ds1',
    title: 'Analyzing Government Budget Allocations 2026',
    category: 'Data Stories',
    date: 'Feb 1, 2026',
    readTime: '10 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ds2',
    title: 'Education Spending by Region: Interactive Data Breakdown',
    category: 'Solution Stories',
    date: 'Jan 28, 2026',
    readTime: '6 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ds3',
    title: 'Healthcare Infrastructure Analysis: A Regional Study',
    category: 'Data Stories',
    date: 'Jan 25, 2026',
    readTime: '8 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ds4',
    title: 'Urban Development Solutions: Community-Led Initiatives',
    category: 'Solution Stories',
    date: 'Jan 20, 2026',
    readTime: '12 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=800&q=80',
  },
];

interface DataSojoViewProps {
  onBack: () => void;
  onArticlePress?: (article: DataSojoArticle) => void;
}

export const DataSojoView: React.FC<DataSojoViewProps> = ({ onBack, onArticlePress }) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const [selectedFilter, setSelectedFilter] = React.useState<string>('All');

  const filteredArticles = ARTICLES.filter(a => {
    return selectedFilter === 'All' || a.category === selectedFilter;
  });

  const articleCountLabel = `${filteredArticles.length} article${filteredArticles.length !== 1 ? 's' : ''}`;

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.white,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 8,
    },
    card: {
      width: CARD_WIDTH,
      backgroundColor: colors.background.secondary,
      borderRadius: 14,
      overflow: 'hidden',
      borderWidth: 0.5,
      borderColor: colors.background.tertiary,
      elevation: 2,
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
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
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
    },
  });

  return (
    <View style={dynamicStyles.container}>
      {/* Search Bar - Fixed */}
      <View style={styles.searchSection}>
        <TouchableOpacity
          style={dynamicStyles.searchContainer}
          onPress={() => setShowSearchModal(true)}
          activeOpacity={0.7}
        >
          <Icon name="search-outline" size={20} color={colors.text.muted} />
          <Typography variant="p" color={colors.text.muted} style={styles.searchPlaceholder}>
            Search articles...
          </Typography>
        </TouchableOpacity>
      </View>

      {/* Back - Fixed */}
      <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={[styles.backRow, { backgroundColor: colors.background.primary }]}>
        <Icon name="arrow-back" size={22} color={colors.text.primary} />
        <Typography variant="p" color={colors.text.primary} style={styles.backText}>
          Back
        </Typography>
      </TouchableOpacity>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <View style={styles.titleSection}>
          <Typography variant="h2" color={colors.text.primary} style={styles.title}>
            Data | Sojo
          </Typography>
          <Typography variant="span" color={colors.text.muted} style={styles.subtitle}>
            {articleCountLabel}
          </Typography>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.background.tertiary }]} />

        {/* Filters */}
        <FilterChips
          filters={[...FILTERS]}
          activeFilter={selectedFilter}
          onFilterPress={setSelectedFilter}
        />

        <View style={[styles.divider, { backgroundColor: colors.background.tertiary }]} />

        {/* Article Cards */}
        <View style={styles.cardsContainer}>
          {filteredArticles.length === 0 ? (
            <View style={styles.emptyState}>
              <Typography variant="p" color={colors.text.muted}>
                No articles found. Try a different filter.
              </Typography>
            </View>
          ) : (
            filteredArticles.map(article => (
              <TouchableOpacity
                key={article.id}
                style={dynamicStyles.card}
                activeOpacity={0.85}
                onPress={() => onArticlePress?.(article)}
              >
                <Image source={{ uri: article.imageUrl }} style={styles.cardImage} />
                <View style={styles.cardContent}>
                  <View style={styles.categoryTag}>
                    <Typography variant="span" color={Colors.white} style={styles.categoryText}>
                      {article.category}
                    </Typography>
                  </View>
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.cardTitle}
                    numberOfLines={3}
                  >
                    {article.title}
                  </Typography>
                  <Typography variant="span" color={colors.text.muted} style={styles.cardMeta}>
                    {article.date}  •  {article.readTime}
                  </Typography>
                </View>
              </TouchableOpacity>
            ))
          )}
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
  contentContainer: {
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
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 4,
  },
  backText: {
    fontSize: 15,
    fontWeight: '500',
  },
  titleSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  divider: {
    height: 1,
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: CARD_GAP,
  },
  emptyState: {
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardImage: {
    width: '100%',
    height: 130,
  },
  cardContent: {
    padding: 10,
    gap: 6,
  },
  categoryTag: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 5,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  cardMeta: {
    fontSize: 11,
    marginTop: 2,
  },
});
