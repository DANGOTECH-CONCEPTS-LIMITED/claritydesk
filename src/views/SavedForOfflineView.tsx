/**
 * Saved for Offline View
 * Displays list of bookmarked articles saved for offline reading
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { Footer } from '../components/Footer';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import {
  useBookmarks,
  BookmarkedItem,
  BookmarkType,
} from '../hooks/useBookmarks';

const HORIZONTAL_PADDING = 16;

interface SavedForOfflineViewProps {
  onBack: () => void;
  onArticlePress?: (item: BookmarkedItem) => void;
}

const typeLabel: Record<BookmarkType, string> = {
  'fact-check': 'Fact-Check',
  blog: 'Blog',
  explainer: 'Explainer',
  'data-sojo': 'Data | Sojo',
  document: 'Document',
};

const typeIcon: Record<BookmarkType, string> = {
  'fact-check': 'checkmark-circle-outline',
  blog: 'newspaper-outline',
  explainer: 'bulb-outline',
  'data-sojo': 'bar-chart-outline',
  document: 'document-text-outline',
};

const SavedItemCard: React.FC<{
  item: BookmarkedItem;
  onPress: () => void;
  onRemove: () => void;
  cardBg: string;
  borderColor: string;
  textColor: string;
  mutedColor: string;
}> = ({
  item,
  onPress,
  onRemove,
  cardBg,
  borderColor,
  textColor,
  mutedColor,
}) => (
  <TouchableOpacity
    style={[styles.itemCard, { backgroundColor: cardBg, borderColor }]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    {item.imageUrl ? (
      <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
    ) : (
      <View style={[styles.itemImage, styles.itemImagePlaceholder]}>
        <Icon name={typeIcon[item.type]} size={28} color={Colors.white} />
      </View>
    )}
    <View style={styles.itemContent}>
      <View style={styles.itemMeta}>
        <View style={styles.typeBadge}>
          <Typography
            variant="span"
            color={Colors.white}
            style={styles.typeBadgeText}
          >
            {typeLabel[item.type]}
          </Typography>
        </View>
        {item.category && (
          <Typography
            variant="span"
            color={mutedColor}
            style={styles.itemCategory}
          >
            {item.category}
          </Typography>
        )}
      </View>
      <Typography
        variant="p"
        color={textColor}
        style={styles.itemTitle}
        numberOfLines={2}
      >
        {item.title}
      </Typography>
      {item.excerpt && (
        <Typography
          variant="span"
          color={mutedColor}
          style={styles.itemExcerpt}
          numberOfLines={2}
        >
          {item.excerpt}
        </Typography>
      )}
      <View style={styles.itemFooter}>
        <Typography variant="span" color={mutedColor} style={styles.itemDate}>
          {item.date}
        </Typography>
        <TouchableOpacity
          onPress={e => {
            e.stopPropagation();
            onRemove();
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="trash-outline" size={18} color="#E53935" />
        </TouchableOpacity>
      </View>
    </View>
  </TouchableOpacity>
);

export const SavedForOfflineView: React.FC<SavedForOfflineViewProps> = ({
  onBack,
  onArticlePress,
}) => {
  const { darkMode, colors } = useTheme();
  const { bookmarks, loading, removeBookmark, count } = useBookmarks();

  const handleRemove = (item: BookmarkedItem) => {
    Alert.alert(
      'Remove Saved Item',
      `Remove "${item.title}" from saved items?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeBookmark(item.id, item.type),
        },
      ],
    );
  };

  const handleItemPress = (item: BookmarkedItem) => {
    if (onArticlePress) {
      onArticlePress(item);
    }
  };

  const cardBg = colors.background.secondary;
  const borderColor = colors.background.tertiary;

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background.primary }]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            { backgroundColor: colors.background.primary },
          ]}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <Icon name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Typography
                variant="h2"
                color={colors.text.primary}
                style={styles.headerTitle}
              >
                Saved for Offline
              </Typography>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.headerSubtitle}
              >
                {count} {count === 1 ? 'item' : 'items'} saved
              </Typography>
            </View>
          </View>
        </View>

        {/* Content */}
        {loading ? (
          <View style={styles.emptyState}>
            <Typography variant="p" color={colors.text.muted}>
              Loading saved items...
            </Typography>
          </View>
        ) : count === 0 ? (
          <View style={styles.emptyState}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: darkMode ? '#1A3A3B' : '#E0F5F6' },
              ]}
            >
              <Icon name="bookmark-outline" size={48} color={Colors.accent} />
            </View>
            <Typography
              variant="h3"
              color={colors.text.primary}
              style={styles.emptyTitle}
            >
              No Saved Items
            </Typography>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.emptyText}
            >
              Articles you save for offline reading will appear here. Tap the
              bookmark icon on any article to save it.
            </Typography>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {bookmarks.map(item => (
              <SavedItemCard
                key={`${item.type}-${item.id}`}
                item={item}
                onPress={() => handleItemPress(item)}
                onRemove={() => handleRemove(item)}
                cardBg={cardBg}
                borderColor={borderColor}
                textColor={colors.text.primary}
                mutedColor={colors.text.muted}
              />
            ))}
          </View>
        )}

        <Footer />
      </ScrollView>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={styles.fab} />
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
  content: {
    paddingBottom: 10,
  },
  header: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  // List
  listContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: 12,
  },

  // Item card
  itemCard: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 0.5,
  },
  itemImage: {
    width: 100,
    height: '100%',
    minHeight: 110,
  },
  itemImagePlaceholder: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemContent: {
    flex: 1,
    padding: 12,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  typeBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  itemCategory: {
    fontSize: 11,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  itemExcerpt: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  itemDate: {
    fontSize: 11,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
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

export default SavedForOfflineView;
