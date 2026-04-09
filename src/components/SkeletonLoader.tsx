/**
 * Skeleton Loader Components
 * Provides loading placeholders with shimmer effect
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../utils/ThemeContext';

const HORIZONTAL_PADDING = 16;

// Shimmer animation hook
const useShimmer = () => {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const shimmer = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
    );
    shimmer.start();
    return () => shimmer.stop();
  }, [shimmerAnim]);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return opacity;
};

// Featured card skeleton
export const FeaturedCardSkeleton: React.FC = () => {
  const { colors } = useTheme();
  const opacity = useShimmer();

  return (
    <View
      style={[
        styles.featuredCard,
        { backgroundColor: colors.background.primary },
      ]}
    >
      <Animated.View
        style={[
          styles.featuredImage,
          { backgroundColor: colors.background.tertiary, opacity },
        ]}
      />
      <View style={styles.featuredContent}>
        <Animated.View
          style={[
            styles.tag,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.titleLine,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.titleLineShort,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.metaLine,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
      </View>
    </View>
  );
};

// List item skeleton
export const ArticleListSkeleton: React.FC = () => {
  const { colors } = useTheme();
  const opacity = useShimmer();

  return (
    <View
      style={[styles.listItem, { backgroundColor: colors.background.primary }]}
    >
      <Animated.View
        style={[
          styles.thumbnail,
          { backgroundColor: colors.background.tertiary, opacity },
        ]}
      />
      <View style={styles.listContent}>
        <Animated.View
          style={[
            styles.tag,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.titleLine,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.titleLineShort,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.metaLine,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
      </View>
    </View>
  );
};

// Section header skeleton
export const SectionHeaderSkeleton: React.FC = () => {
  const { colors } = useTheme();
  const opacity = useShimmer();

  return (
    <View style={styles.sectionHeader}>
      <Animated.View
        style={[
          styles.sectionHeaderTitle,
          { backgroundColor: colors.background.tertiary, opacity },
        ]}
      />
      <Animated.View
        style={[
          styles.sectionHeaderBtn,
          { backgroundColor: colors.background.tertiary, opacity },
        ]}
      />
    </View>
  );
};

// Full home screen skeleton — mimics the real category layout
export const HomeScreenSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Category 1 */}
      <SectionHeaderSkeleton />
      <FeaturedCardSkeleton />
      <ArticleListSkeleton />
      <ArticleListSkeleton />
      <ArticleListSkeleton />
      {/* Category 2 */}
      <View style={styles.categoryGap}>
        <SectionHeaderSkeleton />
        <FeaturedCardSkeleton />
        <ArticleListSkeleton />
        <ArticleListSkeleton />
      </View>
    </View>
  );
};

// Article detail skeleton
export const ArticleDetailSkeleton: React.FC = () => {
  const { colors } = useTheme();
  const opacity = useShimmer();

  return (
    <View style={styles.detailContainer}>
      {/* Category tag */}
      <Animated.View
        style={[
          styles.tag,
          {
            backgroundColor: colors.background.tertiary,
            opacity,
            marginBottom: 12,
          },
        ]}
      />

      {/* Title lines */}
      <Animated.View
        style={[
          styles.detailTitleLine,
          { backgroundColor: colors.background.tertiary, opacity },
        ]}
      />
      <Animated.View
        style={[
          styles.detailTitleLine,
          { backgroundColor: colors.background.tertiary, opacity },
        ]}
      />
      <Animated.View
        style={[
          styles.detailTitleLineShort,
          { backgroundColor: colors.background.tertiary, opacity },
        ]}
      />

      {/* Meta line */}
      <Animated.View
        style={[
          styles.metaLine,
          {
            backgroundColor: colors.background.tertiary,
            opacity,
            marginTop: 12,
          },
        ]}
      />

      {/* Hero image */}
      <Animated.View
        style={[
          styles.detailHeroImage,
          { backgroundColor: colors.background.tertiary, opacity },
        ]}
      />

      {/* Content paragraphs */}
      <View style={styles.detailContent}>
        <Animated.View
          style={[
            styles.contentLine,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.contentLine,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.contentLine,
            {
              backgroundColor: colors.background.tertiary,
              opacity,
              width: '80%',
            },
          ]}
        />
      </View>

      {/* Verdict card */}
      <View style={styles.verdictCardSkeleton}>
        <Animated.View
          style={[
            styles.tag,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.contentLine,
            {
              backgroundColor: colors.background.tertiary,
              opacity,
              marginTop: 8,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.contentLine,
            {
              backgroundColor: colors.background.tertiary,
              opacity,
              width: '70%',
            },
          ]}
        />
      </View>

      {/* More content */}
      <View style={styles.detailContent}>
        <Animated.View
          style={[
            styles.contentLine,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.contentLine,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.contentLine,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
      </View>
    </View>
  );
};

// Body-only content skeleton — used while full article content is loading after metadata arrives
export const ArticleContentSkeleton: React.FC = () => {
  const { colors } = useTheme();
  const opacity = useShimmer();

  const line = (widthPct: number = 100, mt = 0) => (
    <View style={{ width: `${widthPct}%` as `${number}%`, marginTop: mt }}>
      <Animated.View
        style={[
          styles.contentLine,
          {
            backgroundColor: colors.background.tertiary,
            opacity,
            width: '100%',
          },
        ]}
      />
    </View>
  );

  return (
    <View style={styles.contentSkeletonWrapper}>
      {line(100)}
      {line(95, 10)}
      {line(100, 10)}
      {line(80, 10)}
      {line(100, 20)}
      {line(100, 10)}
      {line(90, 10)}
      {line(100, 20)}
      {line(75, 10)}
      {line(100, 10)}
      {line(100, 10)}
      {line(60, 10)}
    </View>
  );
};

// Grid card skeleton (for fact checks grid)
export const GridCardSkeleton: React.FC = () => {
  const { colors } = useTheme();
  const opacity = useShimmer();

  return (
    <View style={styles.gridCard}>
      <Animated.View
        style={[
          styles.gridCardImage,
          { backgroundColor: colors.background.tertiary, opacity },
        ]}
      />
      <View style={styles.gridCardContent}>
        <Animated.View
          style={[
            styles.tag,
            { backgroundColor: colors.background.tertiary, opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.titleLineShort,
            {
              backgroundColor: colors.background.tertiary,
              opacity,
              marginTop: 6,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.metaLine,
            {
              backgroundColor: colors.background.tertiary,
              opacity,
              marginTop: 6,
            },
          ]}
        />
      </View>
    </View>
  );
};

// Fact checks grid skeleton
export const FactChecksGridSkeleton: React.FC = () => {
  return (
    <View style={styles.gridContainerSkeleton}>
      <GridCardSkeleton />
      <GridCardSkeleton />
      <GridCardSkeleton />
      <GridCardSkeleton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  categoryGap: {
    marginTop: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: HORIZONTAL_PADDING,
    marginTop: 24,
    marginBottom: 8,
  },
  sectionHeaderTitle: {
    width: 140,
    height: 20,
    borderRadius: 4,
  },
  sectionHeaderBtn: {
    width: 68,
    height: 28,
    borderRadius: 8,
  },
  featuredCard: {
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 14,
    marginTop: 28,
    borderRadius: 14,
    overflow: 'hidden',
  },
  featuredImage: {
    width: '100%',
    height: 220,
  },
  featuredContent: {
    padding: 14,
    gap: 8,
  },
  tag: {
    width: 80,
    height: 20,
    borderRadius: 6,
  },
  titleLine: {
    width: '100%',
    height: 18,
    borderRadius: 4,
  },
  titleLineShort: {
    width: '70%',
    height: 18,
    borderRadius: 4,
  },
  metaLine: {
    width: 150,
    height: 12,
    borderRadius: 4,
  },
  listItem: {
    flexDirection: 'row',
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: 14,
    borderRadius: 14,
    overflow: 'hidden',
    height: 130,
  },
  thumbnail: {
    width: 110,
    height: 130,
  },
  listContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
    gap: 6,
  },
  detailContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 16,
  },
  detailTitleLine: {
    width: '100%',
    height: 22,
    borderRadius: 4,
    marginBottom: 8,
  },
  detailTitleLineShort: {
    width: '60%',
    height: 22,
    borderRadius: 4,
    marginBottom: 8,
  },
  detailHeroImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    marginTop: 16,
    marginBottom: 16,
  },
  detailContent: {
    marginTop: 16,
    gap: 8,
  },
  contentLine: {
    width: '100%',
    height: 14,
    borderRadius: 4,
  },
  verdictCardSkeleton: {
    marginTop: 24,
    padding: 16,
    borderRadius: 8,
  },
  gridCard: {
    width: '48%',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
  },
  gridCardImage: {
    width: '100%',
    height: 120,
  },
  gridCardContent: {
    padding: 10,
  },
  gridContainerSkeleton: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    justifyContent: 'space-between',
    marginTop: 16,
  },
  contentSkeletonWrapper: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 8,
    paddingBottom: 16,
  },
});
