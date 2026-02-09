/**
 * Blog View Component
 * Displays blog posts in a 2-column grid with images, titles, excerpts, and dates.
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
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

const { width } = Dimensions.get('window');
const HORIZONTAL_PADDING = 16;
const CARD_GAP = 14;
const CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

interface BlogViewProps {
  onBack: () => void;
}

type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  imageUrl: string;
};

const BLOG_POSTS: BlogPost[] = [
  {
    id: '1',
    title: 'The Future of Fact-Checking: AI and Technology',
    excerpt: 'How artificial intelligence is transforming the way we verify information...',
    date: 'Feb 5, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: '2',
    title: 'Behind the Scenes: A Day in the Life of a Fact-Checker',
    excerpt: 'An inside look at the rigorous process behind every fact-check...',
    date: 'Feb 3, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: '3',
    title: 'Why Media Literacy Matters More Than Ever',
    excerpt: 'In an age of information overload, critical thinking is essential...',
    date: 'Feb 1, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: '4',
    title: 'Combating Election Misinformation: Best Practices',
    excerpt: 'Strategies and tools to identify and counter false election claims...',
    date: 'Jan 29, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80',
  },
];

export const BlogView: React.FC<BlogViewProps> = ({ onBack: _onBack }) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredPosts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length === 0) return BLOG_POSTS;
    return BLOG_POSTS.filter(
      p =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const openWhatsApp = () => {
    const phone = '256726313565';
    const message = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url);
  };

  // Dynamic styles based on theme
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
    searchInput: {
      flex: 1,
      marginLeft: 10,
      fontSize: 15,
      color: colors.text.primary,
      padding: 0,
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
      marginBottom: 2,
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
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={dynamicStyles.searchContainer}>
            <Icon name="search-outline" size={20} color={colors.primary} />
            <TextInput
              style={dynamicStyles.searchInput}
              placeholder="Search articles..."
              placeholderTextColor={colors.text.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Typography variant="h2" color={colors.text.primary} style={styles.title}>
            Blog
          </Typography>
        </View>

        {/* Blog Grid */}
        <View style={styles.grid}>
          {filteredPosts.map(post => (
            <TouchableOpacity
              key={post.id}
              style={dynamicStyles.card}
              activeOpacity={0.85}
              onPress={() => {}}
            >
              <Image source={{ uri: post.imageUrl }} style={styles.cardImage} />
              <View style={styles.cardContent}>
                <Typography
                  variant="p"
                  color={colors.text.primary}
                  style={styles.cardTitle}
                  numberOfLines={2}
                >
                  {post.title}
                </Typography>
                <Typography
                  variant="span"
                  color={colors.text.muted}
                  style={styles.cardExcerpt}
                  numberOfLines={1}
                >
                  {post.excerpt}
                </Typography>
                <View style={styles.dateBadge}>
                  <Typography variant="span" color={colors.accent} style={styles.dateText}>
                    {post.date}
                  </Typography>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* WhatsApp FAB */}
      <TouchableOpacity style={dynamicStyles.fab} onPress={openWhatsApp} activeOpacity={0.8}>
        <Icon name="logo-whatsapp" size={28} color={colors.white} />
      </TouchableOpacity>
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

  // Search
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 20,
  },

  // Title
  titleSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
  },

  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: CARD_GAP,
  },

  // Card
  cardImage: {
    width: '100%',
    height: 130,
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
    marginBottom: 4,
  },
  cardExcerpt: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 10,
  },
  dateBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 5,
    backgroundColor: '#E8F6F7',
  },
  dateText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
