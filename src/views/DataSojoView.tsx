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
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchBar } from '../components/SearchBar';
import { SearchModal } from '../components/SearchModal';
import { Footer } from '../components/Footer';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { useDataSojo } from '../hooks/useDataSojo';
import { Article } from '../types/home.types';

const { width } = Dimensions.get('window');
const HORIZONTAL_PADDING = 16;
const CARD_GAP = 14;
const CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

interface DataSojoViewProps {
  onBack: () => void;
  onArticlePress?: (article: Article) => void;
  filterType?: 'data-stories' | 'solution-stories' | 'all';
}

export const DataSojoView: React.FC<DataSojoViewProps> = ({
  onBack,
  onArticlePress,
  filterType = 'all',
}) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const { articles, loading, refreshing, refetch } = useDataSojo(filterType);

  const articleCountLabel = `${articles.length} article${
    articles.length !== 1 ? 's' : ''
  }`;

  // Determine title based on filter type
  const getTitle = () => {
    switch (filterType) {
      case 'data-stories':
        return 'Data Stories';
      case 'solution-stories':
        return 'Solution Stories';
      default:
        return 'Data | Sojo';
    }
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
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
        <SearchBar
          onPress={() => setShowSearchModal(true)}
          placeholder="Search articles..."
        />
      </View>

      {/* Back - Fixed */}
      <TouchableOpacity
        onPress={onBack}
        activeOpacity={0.7}
        style={[styles.backRow, { backgroundColor: colors.background.primary }]}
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refetch}
            tintColor={colors.text.muted}
            colors={[Colors.primary]}
          />
        }
      >
        {/* Title */}
        <View style={styles.titleSection}>
          <Typography
            variant="h2"
            color={colors.text.primary}
            style={styles.title}
          >
            {getTitle()}
          </Typography>
          <Typography
            variant="span"
            color={colors.text.muted}
            style={styles.subtitle}
          >
            {articleCountLabel}
          </Typography>
        </View>

        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        {/* Article Cards */}
        <View style={styles.cardsContainer}>
          {loading && articles.length === 0 ? (
            <View style={styles.emptyState}>
              <Typography variant="p" color={colors.text.muted}>
                Loading articles...
              </Typography>
            </View>
          ) : articles.length === 0 ? (
            <View style={styles.emptyState}>
              <Typography variant="p" color={colors.text.muted}>
                No articles found.
              </Typography>
            </View>
          ) : (
            articles.map(article => (
              <TouchableOpacity
                key={article.id}
                style={dynamicStyles.card}
                activeOpacity={0.85}
                onPress={() => onArticlePress?.(article)}
              >
                <Image
                  source={{ uri: article.imageUrl }}
                  style={styles.cardImage}
                />
                <View style={styles.cardContent}>
                  <View style={styles.categoryTag}>
                    <Typography
                      variant="span"
                      color={Colors.white}
                      style={styles.categoryText}
                    >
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
                  <Typography
                    variant="span"
                    color={colors.text.muted}
                    style={styles.cardMeta}
                  >
                    {article.date} • {article.readTime}
                  </Typography>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={dynamicStyles.fab} />

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        source="dataSojo"
        initialArticles={articles}
      />

      <Footer />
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
