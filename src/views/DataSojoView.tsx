/**
 * Data | Sojo View Component
 */

import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
  TextInput,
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
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredArticles = ARTICLES.filter(a => {
    const matchesCategory = selectedFilter === 'All' || a.category === selectedFilter;
    const matchesSearch = searchQuery.trim() === '' || 
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const articleCountLabel = `${filteredArticles.length} article${filteredArticles.length !== 1 ? 's' : ''}`;

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  // Dynamic styles based on theme
  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#001F3F', // Deep navy background
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.white,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 8,
    },
    searchInput: {
      flex: 1,
      marginLeft: 10,
      fontSize: 15,
      color: colors.text.primary,
    },
    card: {
      width: CARD_WIDTH,
      backgroundColor: colors.background.secondary,
      borderRadius: 14,
      overflow: 'hidden',
      borderWidth: 0.5,
      borderColor: colors.background.tertiary,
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
      {/* Stacked Content - No Scrolling */}
      <View style={styles.stackedContent}>
        {/* Back + Search - Fixed Section */}
        <View style={styles.fixedSection}>
          {/* Back */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backRow}>
              <Icon name="arrow-back" size={22} color={Colors.white} />
              <Typography variant="p" color={Colors.white} style={styles.backText}>
                Back
              </Typography>
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View style={styles.searchSection}>
            <View style={dynamicStyles.searchContainer}>
              <Icon name="search-outline" size={20} color={colors.text.muted} />
              <TextInput
                style={dynamicStyles.searchInput}
                placeholder="Search articles..."
                placeholderTextColor={colors.text.muted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
                  <Icon name="close-circle" size={18} color={colors.text.muted} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {/* Title Section */}
        <View style={styles.titleSection}>
          <Typography variant="h2" color={Colors.white} style={styles.title}>
            Data | Sojo
          </Typography>
          <Typography variant="span" color="rgba(255,255,255,0.7)" style={styles.subtitle}>
            {articleCountLabel}
          </Typography>
        </View>

        <View style={styles.divider} />

        {/* Filters */}
        <View style={styles.filtersSection}>
          <FilterChips
            filters={[...FILTERS]}
            activeFilter={selectedFilter}
            onFilterPress={setSelectedFilter}
          />
        </View>

        <View style={styles.divider} />

        {/* Article Cards - Stacked */}
        <View style={styles.cardsContainer}>
          {filteredArticles.map(article => (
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
                  color={Colors.white}
                  style={styles.cardTitle}
                  numberOfLines={3}
                >
                  {article.title}
                </Typography>
                <Typography variant="span" color="rgba(255,255,255,0.7)" style={styles.cardMeta}>
                  {article.date}  •  {article.readTime}
                </Typography>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* WhatsApp FAB */}
      <TouchableOpacity style={dynamicStyles.fab} onPress={openWhatsApp} activeOpacity={0.8}>
        <Icon name="logo-whatsapp" size={28} color={colors.white} />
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
  stackedContent: {
    flex: 1,
  },
  fixedSection: {
    backgroundColor: '#001F3F',
    paddingTop: 50,
    paddingBottom: 16,
  },
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },
  searchSection: {
    backgroundColor: '#001F3F',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 12,
    paddingBottom: 8,
  },

  // Header
  header: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.white,
  },

  // Title
  titleSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
    color: 'rgba(255,255,255,0.7)',
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },

  // Filters
  filtersSection: {
    backgroundColor: '#001F3F',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },

  // Cards
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: CARD_GAP,
    paddingBottom: 80,
  },
  cardImage: {
    width: '100%',
    height: 120,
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
    color: 'rgba(255,255,255,0.7)',
  },
});
