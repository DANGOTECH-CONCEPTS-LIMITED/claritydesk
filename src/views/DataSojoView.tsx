/**
 * Data | Sojo View Component
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Dimensions,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { FilterChips } from '../components/FilterChips';
import { Colors } from '../utils/colors';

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
];

interface DataSojoViewProps {
  onBack: () => void;
}

export const DataSojoView: React.FC<DataSojoViewProps> = ({ onBack }) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedFilter, setSelectedFilter] = React.useState<string>('All');

  const filteredArticles =
    selectedFilter === 'All'
      ? ARTICLES
      : ARTICLES.filter(a => a.category === selectedFilter);

  const articleCountLabel = `${filteredArticles.length} article${filteredArticles.length !== 1 ? 's' : ''}`;

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Icon name="search-outline" size={20} color={Colors.primary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search articles..."
              placeholderTextColor={Colors.text.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Back + Title */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backRow}>
            <Icon name="arrow-back" size={22} color={Colors.primary} />
            <Typography variant="p" color={Colors.primary} style={styles.backText}>
              Back
            </Typography>
          </TouchableOpacity>
        </View>

        <View style={styles.titleSection}>
          <Typography variant="h2" color={Colors.primary} style={styles.title}>
            Data | Sojo
          </Typography>
          <Typography variant="span" color={Colors.text.muted} style={styles.subtitle}>
            {articleCountLabel}
          </Typography>
        </View>

        <View style={styles.divider} />

        {/* Filters */}
        <FilterChips
          filters={[...FILTERS]}
          activeFilter={selectedFilter}
          onFilterPress={setSelectedFilter}
        />

        <View style={styles.divider} />

        {/* Article Cards */}
        <View style={styles.cardsContainer}>
          {filteredArticles.map(article => (
            <TouchableOpacity
              key={article.id}
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => {}}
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
                  color={Colors.primary}
                  style={styles.cardTitle}
                  numberOfLines={3}
                >
                  {article.title}
                </Typography>
                <Typography variant="span" color={Colors.text.muted} style={styles.cardMeta}>
                  {article.date}  •  {article.readTime}
                </Typography>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* WhatsApp FAB */}
      <TouchableOpacity style={styles.fab} onPress={openWhatsApp} activeOpacity={0.8}>
        <Icon name="logo-whatsapp" size={28} color={Colors.white} />
      </TouchableOpacity>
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
    paddingHorizontal: HORIZONTAL_PADDING,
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
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: Colors.text.primary,
    padding: 0,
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
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: '#E8E8E8',
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },

  // Cards
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: CARD_GAP,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: '#E0E0E0',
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
