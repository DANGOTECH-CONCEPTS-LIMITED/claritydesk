/**
 * Blog Detail View Component
 * Displays a full blog post with hero image, author, body sections, social interactions, and related posts.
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
import { Footer } from '../components/Footer';

const { width } = Dimensions.get('window');
const HORIZONTAL_PADDING = 16;

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  imageUrl: string;
}

interface BlogDetailViewProps {
  post: BlogPost;
  onBack: () => void;
}

const BLOG_CONTENT: Record<
  string,
  {
    author: string;
    sections: Array<{
      title: string;
      body?: string;
      bullets?: string[];
    }>;
    views: number;
    comments: number;
    likes: number;
  }
> = {
  '1': {
    author: 'Dr. Maya Patel',
    sections: [
      {
        title: 'The Evolution of Fact-Checking',
        body: 'Fact-checking has undergone a remarkable transformation in the digital age. What once relied solely on manual research and expert consultation has evolved into a sophisticated blend of human expertise and technological tools. The rise of social media and rapid information sharing has made this evolution not just beneficial, but essential.',
      },
      {
        title: "AI's Role in Modern Verification",
        body: "Artificial intelligence has become an indispensable tool in the fact-checker's arsenal. Machine learning algorithms can now scan thousands of claims simultaneously, cross-referencing them against verified databases and identifying patterns of misinformation. Natural language processing helps detect subtle manipulations in text, while image recognition tools can identify doctored photos and deepfakes with increasing accuracy.",
      },
      {
        title: 'The Human Element',
        body: 'Despite AI advancements, human judgment remains irreplaceable in fact-checking:',
        bullets: [
          'Understanding context and nuance that algorithms may miss',
          'Evaluating the credibility of sources',
          'Making ethical judgments about complex claims',
          'Communicating findings in an accessible way',
        ],
      },
      {
        title: 'Looking Ahead',
        body: 'The future of fact-checking lies in the synergy between human expertise and AI capabilities. As misinformation techniques grow more sophisticated, so too must our tools and methods for combating them. The key is not choosing between human and machine verification, but finding the optimal balance that leverages the strengths of both.',
      },
    ],
    views: 1156,
    comments: 34,
    likes: 89,
  },
  '2': {
    author: 'Sarah Kimani',
    sections: [
      {
        title: 'A Typical Morning',
        body: 'The day starts early for fact-checkers. By 7 AM, the team is already scanning social media platforms, news outlets, and tip lines for claims that need verification. Priority is given to claims that are viral, potentially harmful, or related to ongoing public interest topics.',
      },
      {
        title: 'The Verification Process',
        body: 'Each claim goes through a rigorous multi-step process. Primary sources are identified, experts are consulted, and evidence is cross-referenced. Nothing is published until the team reaches consensus on the verdict.',
      },
    ],
    views: 892,
    comments: 21,
    likes: 67,
  },
  '3': {
    author: 'Prof. James Okello',
    sections: [
      {
        title: 'Why It Matters Now',
        body: 'In an era of information overload, the ability to critically evaluate news and media has become a fundamental life skill. Media literacy empowers citizens to make informed decisions, resist manipulation, and participate meaningfully in democratic processes.',
      },
      {
        title: 'Building Critical Thinking',
        body: 'Media literacy education should begin early and continue throughout life. It involves understanding how media is produced, recognizing bias, and developing the habit of verifying information before sharing it.',
      },
    ],
    views: 734,
    comments: 18,
    likes: 52,
  },
  '4': {
    author: 'David Mukasa',
    sections: [
      {
        title: 'The Challenge',
        body: 'Election seasons bring a surge of misinformation. From manipulated statistics to fabricated endorsements, voters face an unprecedented challenge in distinguishing fact from fiction.',
      },
      {
        title: 'Practical Strategies',
        body: 'There are concrete steps every citizen can take to combat election misinformation:',
        bullets: [
          'Verify claims through multiple credible sources',
          'Check the date and context of shared content',
          'Be wary of emotionally charged headlines',
          'Report suspected misinformation to fact-checking organizations',
        ],
      },
    ],
    views: 1023,
    comments: 45,
    likes: 78,
  },
};

const RELATED_POSTS = [
  {
    id: 'r1',
    title: 'Behind the Scenes: A Day in the Life of a Fact-Checker',
    date: 'Feb 3, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'r2',
    title: 'Why Media Literacy Matters More Than Ever',
    date: 'Feb 1, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
  },
];

export const BlogDetailView: React.FC<BlogDetailViewProps> = ({
  post,
  onBack,
}) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const [liked, setLiked] = React.useState(false);

  const content = BLOG_CONTENT[post.id] || BLOG_CONTENT['1'];

  const handleShare = async () => {
    try {
      await Share.share({
        title: post.title,
        message: `${post.title}\n\nRead on ClarityDesk`,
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
    <View
      style={[styles.container, { backgroundColor: colors.background.primary }]}
    >
      {/* Search Bar - Fixed */}

      {/* Back + Action Icons - Fixed */}
      <View
        style={[
          styles.headerRow,
          { backgroundColor: colors.background.primary },
        ]}
      >
        <TouchableOpacity
          onPress={onBack}
          activeOpacity={0.7}
          style={styles.backRow}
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
        <View style={styles.actionIcons}>
          <TouchableOpacity
            onPress={handleShare}
            activeOpacity={0.7}
            style={styles.iconBtn}
          >
            <Icon
              name="share-social-outline"
              size={22}
              color={colors.text.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} style={styles.iconBtn}>
            <Icon
              name="bookmark-outline"
              size={22}
              color={colors.text.primary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        {(post.imageUrl || (post as any).featuredImage?.node?.sourceUrl) && (
          <Image
            source={{
              uri:
                post.imageUrl || (post as any).featuredImage?.node?.sourceUrl,
            }}
            style={styles.heroImage}
          />
        )}

        {/* Title */}
        <Typography
          variant="h2"
          color={colors.text.primary}
          style={styles.articleTitle}
        >
          {post.title}
        </Typography>

        {/* Date + Category Badge */}
        <View style={styles.dateCategoryRow}>
          <Typography
            variant="span"
            color={colors.text.muted}
            style={styles.dateText}
          >
            {post.date}
          </Typography>
          <View style={styles.categoryBadge}>
            <Typography
              variant="span"
              color={Colors.white}
              style={styles.categoryLabel}
            >
              Blog
            </Typography>
          </View>
        </View>

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        {/* Author */}
        <View style={styles.authorRow}>
          <View style={styles.authorAvatar}>
            <Icon name="person" size={16} color={Colors.white} />
          </View>
          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.authorName}
          >
            By {content.author}
          </Typography>
        </View>

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        {/* Body Sections */}
        {content.sections.map((section, idx) => (
          <View key={idx} style={styles.bodySection}>
            <Typography
              variant="h3"
              color={colors.text.primary}
              style={styles.sectionTitle}
            >
              {section.title}
            </Typography>
            {section.body && (
              <Typography
                variant="p"
                color={colors.text.secondary}
                style={styles.bodyText}
              >
                {section.body}
              </Typography>
            )}
            {section.bullets &&
              section.bullets.map((bullet, bIdx) => (
                <View key={bIdx} style={styles.bulletRow}>
                  <View style={styles.bulletDot} />
                  <Typography
                    variant="p"
                    color={colors.text.secondary}
                    style={styles.bulletText}
                  >
                    {bullet}
                  </Typography>
                </View>
              ))}
          </View>
        ))}

        {/* Views + Comments */}
        <View style={styles.statsRow}>
          <Icon name="eye-outline" size={18} color={colors.text.muted} />
          <Typography
            variant="span"
            color={colors.text.muted}
            style={styles.statsText}
          >
            {content.views.toLocaleString()} views • {content.comments} comments
          </Typography>
        </View>

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        {/* Like + Share Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.likeBtn}
            activeOpacity={0.7}
            onPress={() => setLiked(!liked)}
          >
            <Icon
              name={liked ? 'heart' : 'heart-outline'}
              size={22}
              color={liked ? '#E53935' : colors.text.muted}
            />
            <Typography
              variant="span"
              color={liked ? '#E53935' : colors.text.muted}
              style={styles.likeCount}
            >
              {liked ? content.likes + 1 : content.likes}
            </Typography>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.shareBtn}
            activeOpacity={0.7}
            onPress={handleShare}
          >
            <Icon name="share-social-outline" size={20} color={Colors.white} />
            <Typography
              variant="span"
              color={Colors.white}
              style={styles.shareBtnText}
            >
              Share
            </Typography>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        {/* Related Posts */}
        <View style={styles.relatedSection}>
          <Typography
            variant="h3"
            color={colors.text.primary}
            style={styles.relatedTitle}
          >
            Related Posts
          </Typography>
          <View style={styles.relatedList}>
            {RELATED_POSTS.map(item => (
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
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.relatedImage}
                />
                <View style={styles.relatedContent}>
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.relatedCardTitle}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    variant="span"
                    color={colors.text.muted}
                    style={styles.relatedDate}
                  >
                    {item.date}
                  </Typography>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <Footer />
      </ScrollView>

      {/* WhatsApp FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={openWhatsApp}
        activeOpacity={0.85}
      >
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

  // Hero Image
  heroImage: {
    width: '100%',
    height: 220,
    marginBottom: 16,
  },

  // Title
  articleTitle: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 12,
  },

  // Date + Category
  dateCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    gap: 12,
  },
  dateText: {
    fontSize: 13,
  },
  categoryBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Divider
  divider: {
    height: 1,
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
  },

  // Author
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    gap: 10,
  },
  authorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Body Sections
  bodySection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
  },

  // Bullets
  bulletRow: {
    flexDirection: 'row',
    marginTop: 8,
    paddingRight: 8,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
    marginTop: 8,
    marginRight: 10,
  },
  bulletText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    gap: 6,
  },
  statsText: {
    fontSize: 13,
  },

  // Like + Share Actions
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 16,
    gap: 16,
  },
  likeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  likeCount: {
    fontSize: 14,
    fontWeight: '600',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.accent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 5,
  },
  shareBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Related Posts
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
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 0.5,
  },
  relatedImage: {
    width: 120,
    height: 90,
  },
  relatedContent: {
    flex: 1,
    padding: 10,
    justifyContent: 'center',
  },
  relatedCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    marginBottom: 4,
  },
  relatedDate: {
    fontSize: 12,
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
