/**
 * Elections View Component
 * Displays election countdown, tabs (Results, Announcements, Fact-Checks),
 * and candidate performance data.
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
  Image,
  Animated,
  Text,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchModal } from '../components/SearchModal';
import { Footer } from '../components/Footer';
import { WhatsAppFAB } from '../components/WhatsAppFAB';
import { Colors, DarkColors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { useElections } from '../hooks';
import { extractElectionDataFromResponse } from '../utils/electionParser';
import type {
  ElectionPageCandidate,
  ElectionPageAnnouncement,
} from '../services';

interface ElectionsViewProps {
  onBack: () => void;
  onPostSelect?: (post: any) => void;
}

let ELECTION_DATE = new Date('2026-06-21');

const TAB_NAMES = ['Fact-Checks', 'Announcements', 'Results'] as const;
type TabName = (typeof TAB_NAMES)[number];

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const normalizeTaxonomyValue = (value?: string) =>
  (value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const isFactCheckPost = (post: any) => {
  const tagValues = (post.tags?.nodes || []).flatMap((tag: any) => [
    normalizeTaxonomyValue(tag.slug),
    normalizeTaxonomyValue(tag.name),
  ]);
  const categoryValues = (post.categories?.nodes || []).flatMap(
    (category: any) => [
      normalizeTaxonomyValue(category.slug),
      normalizeTaxonomyValue(category.name),
    ],
  );

  const values = [...tagValues, ...categoryValues];

  return values.some(
    value =>
      value.includes('fact check') ||
      value.includes('factcheck') ||
      value.startsWith('fc '),
  );
};

const getTimeRemaining = (): TimeRemaining => {
  // Get current time in South Sudan (UTC+1)
  const now = new Date();

  // Get UTC time and add 1 hour for South Sudan timezone (UTC+1)
  const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;
  const southSudanTime = new Date(utcTime + 1 * 60 * 60 * 1000);

  // Subtract 4 hours from election date
  const adjustedElectionDate = new Date(
    ELECTION_DATE.getTime() - 5 * 60 * 60 * 1000,
  );
  const diff = Math.max(
    0,
    adjustedElectionDate.getTime() - southSudanTime.getTime(),
  );

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds };
};

export const ElectionsView: React.FC<ElectionsViewProps> = ({
  onBack: _onBack,
  onPostSelect,
}) => {
  const { colors, darkMode } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<TabName>('Fact-Checks');
  const [timeRemaining, setTimeRemaining] = React.useState<TimeRemaining>(
    getTimeRemaining(),
  );
  const [electionInfo, setElectionInfo] = React.useState<{
    event: string;
    date: string;
    time: string;
  } | null>(null);

  // Animation refs for each digit position
  const dayDigit1Anim = React.useRef(new Animated.Value(0)).current;
  const dayDigit2Anim = React.useRef(new Animated.Value(0)).current;
  const dayDigit3Anim = React.useRef(new Animated.Value(0)).current;
  const hourDigit1Anim = React.useRef(new Animated.Value(0)).current;
  const hourDigit2Anim = React.useRef(new Animated.Value(0)).current;
  const minDigit1Anim = React.useRef(new Animated.Value(0)).current;
  const minDigit2Anim = React.useRef(new Animated.Value(0)).current;
  const secDigit1Anim = React.useRef(new Animated.Value(0)).current;
  const secDigit2Anim = React.useRef(new Animated.Value(0)).current;

  const [prevTime, setPrevTime] = React.useState<TimeRemaining>(
    getTimeRemaining(),
  );

  // Animate individual digits when they change
  React.useEffect(() => {
    const animateDigit = (anim: Animated.Value) => {
      anim.setValue(-20);
      Animated.timing(anim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    };

    // Days - no padding, just convert to string
    const prevDaysStr = String(prevTime.days);
    const currDaysStr = String(timeRemaining.days);

    const prevHoursStr = String(prevTime.hours).padStart(2, '0');
    const currHoursStr = String(timeRemaining.hours).padStart(2, '0');
    const prevMinsStr = String(prevTime.minutes).padStart(2, '0');
    const currMinsStr = String(timeRemaining.minutes).padStart(2, '0');
    const prevSecsStr = String(prevTime.seconds).padStart(2, '0');
    const currSecsStr = String(timeRemaining.seconds).padStart(2, '0');

    // Days digits - animate only if the string representation changed
    if (prevDaysStr !== currDaysStr) {
      // Animate all day digit positions since the number of digits might change
      animateDigit(dayDigit1Anim);
      animateDigit(dayDigit2Anim);
      animateDigit(dayDigit3Anim);
    }

    // Hours digits
    if (prevHoursStr[0] !== currHoursStr[0]) animateDigit(hourDigit1Anim);
    if (prevHoursStr[1] !== currHoursStr[1]) animateDigit(hourDigit2Anim);

    // Minutes digits
    if (prevMinsStr[0] !== currMinsStr[0]) animateDigit(minDigit1Anim);
    if (prevMinsStr[1] !== currMinsStr[1]) animateDigit(minDigit2Anim);

    // Seconds digits
    if (prevSecsStr[0] !== currSecsStr[0]) animateDigit(secDigit1Anim);
    if (prevSecsStr[1] !== currSecsStr[1]) animateDigit(secDigit2Anim);

    setPrevTime(timeRemaining);
  }, [
    timeRemaining,
    prevTime,
    dayDigit1Anim,
    dayDigit2Anim,
    dayDigit3Anim,
    hourDigit1Anim,
    hourDigit2Anim,
    minDigit1Anim,
    minDigit2Anim,
    secDigit1Anim,
    secDigit2Anim,
  ]);

  // Update countdown every second (stop when it reaches zero)
  React.useEffect(() => {
    const timer = setInterval(() => {
      const newTime = getTimeRemaining();
      setTimeRemaining(newTime);

      // Stop the countdown when it reaches zero
      if (
        newTime.days === 0 &&
        newTime.hours === 0 &&
        newTime.minutes === 0 &&
        newTime.seconds === 0
      ) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch election posts (announcements, candidates)
  const { data, actions } = useElections();
  const { electionAnnouncements, candidates, announcements, loading, error } =
    data;

  // Extract election date from API response
  React.useEffect(() => {
    console.log('[ElectionsView] electionPageData changed:', {
      hasData: !!data.electionPageData,
      dataKeys: data.electionPageData ? Object.keys(data.electionPageData) : [],
    });

    if (data.electionPageData) {
      const electionData = extractElectionDataFromResponse(
        data.electionPageData,
      );
      console.log('[ElectionsView] Extraction result:', electionData);

      if (electionData) {
        ELECTION_DATE = electionData.date;
        const formattedDate = electionData.date.toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        });
        setElectionInfo({
          event: electionData.event,
          date: formattedDate,
          time: electionData.time,
        });
        console.log('[ElectionsView] Updated election info:', {
          event: electionData.event,
          date: formattedDate,
          time: electionData.time,
        });
      } else {
        console.warn('[ElectionsView] Failed to extract election data');
      }
    }
  }, [data.electionPageData]);

  // Split election posts: fact-checks vs regular announcements
  const factChecks = electionAnnouncements.filter(isFactCheckPost);

  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Render an announcement card (data comes pre-parsed from the election page HTML)
  const renderAnnouncementCard = (
    ann: ElectionPageAnnouncement,
    index: number,
  ) => (
    <TouchableOpacity
      key={ann.id || index}
      style={[
        styles.postCard,
        { backgroundColor: colors.background.secondary },
      ]}
      activeOpacity={0.7}
      onPress={() => ann.uri && Linking.openURL(ann.uri).catch(() => {})}
    >
      <View style={styles.postContent}>
        <Typography
          variant="p"
          color={colors.text.primary}
          style={styles.postTitle}
        >
          {ann.title}
        </Typography>
        {ann.date ? (
          <View style={styles.postMeta}>
            <Icon name="calendar-outline" size={14} color={colors.text.muted} />
            <Typography
              variant="span"
              color={colors.text.muted}
              style={styles.postDate}
            >
              {ann.date}
            </Typography>
          </View>
        ) : null}
        {ann.badges.length > 0 && (
          <View style={styles.tagsContainer}>
            {ann.badges.map((badge, i) => (
              <View
                key={i}
                style={[
                  styles.tagBadge,
                  {
                    backgroundColor: darkMode
                      ? 'rgba(58, 134, 255, 0.2)'
                      : '#E8F0FE',
                  },
                ]}
              >
                <Typography
                  variant="span"
                  color={darkMode ? Colors.accent : Colors.primary}
                  style={styles.tagText}
                >
                  {badge}
                </Typography>
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  // Render a candidate result card
  const renderCandidateResult = (
    candidate: ElectionPageCandidate,
    index: number,
    totalVotes: number,
  ) => {
    const partyColor = candidate.color || colors.accent;
    return (
      <View
        key={candidate.id || index}
        style={[
          styles.candidateCard,
          { backgroundColor: colors.background.secondary },
        ]}
      >
        <View style={styles.candidateRow}>
          {/* Candidate Image with party-color border ring */}
          {candidate.imageUrl ? (
            <View
              style={[
                styles.candidateImageWrapper,
                { borderColor: partyColor },
              ]}
            >
              <Image
                source={{ uri: candidate.imageUrl }}
                style={styles.candidateImage}
                resizeMode="cover"
              />
            </View>
          ) : (
            <View
              style={[
                styles.candidateImageWrapper,
                styles.candidateImagePlaceholder,
                {
                  backgroundColor: colors.background.tertiary,
                  borderColor: partyColor,
                },
              ]}
            >
              <Icon name="person-outline" size={40} color={colors.text.muted} />
            </View>
          )}

          {/* Candidate Info */}
          <View style={styles.candidateInfo}>
            <View style={styles.candidateHeader}>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.candidateName}
              >
                {candidate.candidate}
              </Typography>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.candidateParty}
              >
                {candidate.party}
              </Typography>
            </View>

            <View
              style={[
                styles.progressBar,
                { backgroundColor: colors.background.tertiary },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.max(candidate.percentage, 0)}%`,
                    backgroundColor: partyColor,
                  },
                ]}
              />
            </View>

            <View style={styles.candidateStats}>
              <Typography
                variant="h2"
                color={colors.text.primary}
                style={styles.voteLabel}
              >
                {candidate.votes}
              </Typography>
              <Typography
                variant="span"
                color={colors.text.primary}
                style={styles.voteLabel}
              >
                votes
              </Typography>
              <Typography
                variant="span"
                color={colors.text.primary}
                style={styles.voteLabel}
              >
                {'     '}
              </Typography>
              <Typography
                variant="h2"
                color={colors.text.primary}
                style={styles.voteLabel}
              >
                {candidate.percentage.toFixed(1)}%
              </Typography>
              <Typography
                variant="h2"
                color={colors.text.primary}
                style={styles.voteLabel}
              >
                {` of ${totalVotes} total`}
              </Typography>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Render a post card
  const renderPostCard = (
    post: any,
    index: number,
    options?: {
      showImage?: boolean;
      showTags?: boolean;
      showExcerpt?: boolean;
      showAuthor?: boolean;
    },
  ) => {
    const tags = post.tags?.nodes || [];
    const showImage = options?.showImage ?? true;
    const showTags = options?.showTags ?? true;
    const showExcerpt = options?.showExcerpt ?? true;
    const showAuthor = options?.showAuthor ?? true;
    const hasMeta = Boolean(
      post.date || (showAuthor && post.author?.node?.name),
    );

    return (
      <TouchableOpacity
        key={(post as any).databaseId || post.id || index}
        style={[
          styles.postCard,
          { backgroundColor: colors.background.secondary },
        ]}
        activeOpacity={0.7}
        onPress={() => {
          if (onPostSelect) {
            onPostSelect(post);
          }
        }}
      >
        {showImage ? (
          post.featuredImage?.node?.sourceUrl ? (
            <Image
              source={{ uri: post.featuredImage.node.sourceUrl }}
              style={styles.postImage}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.postImage,
                styles.postImagePlaceholder,
                { backgroundColor: colors.background.tertiary },
              ]}
            >
              <Icon name="image-outline" size={48} color={colors.text.muted} />
            </View>
          )
        ) : null}

        <View style={styles.postContent}>
          {/* Tags/Categories */}
          {showTags && tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {tags.slice(0, 2).map((tag: any, idx: number) => (
                <View
                  key={idx}
                  style={[
                    styles.tagBadge,
                    {
                      backgroundColor: darkMode
                        ? 'rgba(58, 134, 255, 0.2)'
                        : '#E8F0FE',
                    },
                  ]}
                >
                  <Typography
                    variant="span"
                    color={darkMode ? Colors.accent : Colors.primary}
                    style={styles.tagText}
                  >
                    {tag.name}
                  </Typography>
                </View>
              ))}
            </View>
          )}

          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.postTitle}
          >
            {post.title}
          </Typography>

          {showExcerpt && post.excerpt && (
            <Typography
              variant="span"
              color={colors.text.muted}
              style={styles.postExcerpt}
              numberOfLines={2}
            >
              {post.excerpt.replace(/<[^>]*>/g, '')}
            </Typography>
          )}

          {hasMeta && (
            <View style={styles.postMeta}>
              {post.date ? (
                <>
                  <Icon
                    name="calendar-outline"
                    size={14}
                    color={colors.text.muted}
                  />
                  <Typography
                    variant="span"
                    color={colors.text.muted}
                    style={styles.postDate}
                  >
                    {formatDate(post.date)}
                  </Typography>
                </>
              ) : null}
              {showAuthor && post.author?.node?.name ? (
                <>
                  {post.date ? (
                    <Typography variant="span" color={colors.text.muted}>
                      {' '}
                      •{' '}
                    </Typography>
                  ) : null}
                  <Typography
                    variant="span"
                    color={colors.text.muted}
                    style={styles.postAuthor}
                  >
                    {post.author.node.name}
                  </Typography>
                </>
              ) : null}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // Dynamic styles based on theme
  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
    tabBar: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: colors.background.tertiary,
      backgroundColor: colors.background.secondary,
    },
    tabActive: {
      borderBottomColor: colors.accent,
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View
          style={[styles.hero, { backgroundColor: colors.background.primary }]}
        >
          <Typography
            variant="h2"
            color={colors.text.primary}
            style={styles.heroTitle}
          >
            Fighting Disinformation in Elections
          </Typography>
          <Typography
            variant="p"
            color={colors.text.secondary}
            style={styles.heroSubtitle}
          >
            Our team of independent journalists and data scientists verify
            claims in real-time to ensure you have the facts you need to vote
            with confidence. Stay informed with Election fact-checks, and live
            polling data.
          </Typography>

          {/* Countdown Card */}
          <View>
            <View style={styles.countdownHeader}>
              {electionInfo && (
                <>
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.electionEvent}
                  >
                    {electionInfo.event}
                  </Typography>
                  <View style={styles.dateTimeRow}>
                    <View style={styles.dateContainer}>
                      <Icon
                        name="calendar"
                        size={16}
                        color={colors.text.muted}
                        style={styles.dateIcon}
                      />
                      <Typography
                        variant="h2"
                        color={colors.text.secondary}
                        style={styles.countdownLabel}
                      >
                        {electionInfo.date}
                      </Typography>
                    </View>
                    <View style={styles.timeContainer}>
                      <Icon
                        name="time"
                        size={16}
                        color={colors.text.muted}
                        style={styles.timeIcon}
                      />
                      <Typography
                        variant="p"
                        color={colors.text.secondary}
                        style={styles.electionTime}
                      >
                        {electionInfo.time}
                      </Typography>
                    </View>
                  </View>
                </>
              )}
            </View>

            {/* Countdown Timer */}
            <View style={styles.countdownRow}>
              {/* Days - dynamic digits (no leading zeros) */}
              <View style={styles.daysSection}>
                {(() => {
                  const daysStr = String(timeRemaining.days);
                  return daysStr.split('').map((digit, index) => (
                    <Animated.View
                      key={`day-${index}`}
                      style={{
                        transform: [
                          {
                            translateY:
                              index === 0
                                ? dayDigit1Anim
                                : index === 1
                                ? dayDigit2Anim
                                : dayDigit3Anim,
                          },
                        ],
                      }}
                    >
                      <Text
                        style={[
                          styles.countdownNumber,
                          { color: colors.text.primary },
                        ]}
                      >
                        {digit}
                      </Text>
                    </Animated.View>
                  ));
                })()}
                <Text
                  style={[
                    styles.countdownNumber,
                    { color: colors.text.primary, fontSize: 24, marginLeft: 4 },
                  ]}
                >
                  Days
                </Text>
              </View>

              <Text
                style={[
                  styles.countdownNumber,
                  {
                    color: colors.text.muted,
                    fontSize: 24,
                    marginHorizontal: 10,
                  },
                ]}
              >
                -
              </Text>

              {/* Hours - 2 digits */}
              <Animated.View
                style={{ transform: [{ translateY: hourDigit1Anim }] }}
              >
                <Text
                  style={[
                    styles.countdownNumber,
                    { color: colors.text.primary },
                  ]}
                >
                  {String(timeRemaining.hours).padStart(2, '0')[0]}
                </Text>
              </Animated.View>
              <Animated.View
                style={{ transform: [{ translateY: hourDigit2Anim }] }}
              >
                <Text
                  style={[
                    styles.countdownNumber,
                    { color: colors.text.primary },
                  ]}
                >
                  {String(timeRemaining.hours).padStart(2, '0')[1]}
                </Text>
              </Animated.View>

              <Text
                style={[styles.countdownNumber, { color: colors.text.primary }]}
              >
                :
              </Text>

              {/* Minutes - 2 digits */}
              <Animated.View
                style={{ transform: [{ translateY: minDigit1Anim }] }}
              >
                <Text
                  style={[
                    styles.countdownNumber,
                    { color: colors.text.primary },
                  ]}
                >
                  {String(timeRemaining.minutes).padStart(2, '0')[0]}
                </Text>
              </Animated.View>
              <Animated.View
                style={{ transform: [{ translateY: minDigit2Anim }] }}
              >
                <Text
                  style={[
                    styles.countdownNumber,
                    { color: colors.text.primary },
                  ]}
                >
                  {String(timeRemaining.minutes).padStart(2, '0')[1]}
                </Text>
              </Animated.View>

              <Text
                style={[styles.countdownNumber, { color: colors.text.primary }]}
              >
                :
              </Text>

              {/* Seconds - 2 digits */}
              <Animated.View
                style={{ transform: [{ translateY: secDigit1Anim }] }}
              >
                <Text
                  style={[
                    styles.countdownNumber,
                    { color: colors.text.primary },
                  ]}
                >
                  {String(timeRemaining.seconds).padStart(2, '0')[0]}
                </Text>
              </Animated.View>
              <Animated.View
                style={{ transform: [{ translateY: secDigit2Anim }] }}
              >
                <Text
                  style={[
                    styles.countdownNumber,
                    { color: colors.text.primary },
                  ]}
                >
                  {String(timeRemaining.seconds).padStart(2, '0')[1]}
                </Text>
              </Animated.View>
            </View>
            <Typography
              variant="p"
              color={colors.text.secondary}
              style={styles.countdownText}
            >
              remaining to cast your vote
            </Typography>
          </View>
        </View>

        {/* Tabs */}
        <View style={dynamicStyles.tabBar}>
          {TAB_NAMES.map(tab => {
            const isActive = tab === activeTab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, isActive && dynamicStyles.tabActive]}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.7}
              >
                <Typography
                  variant="p"
                  color={isActive ? colors.accent : colors.text.muted}
                  style={styles.tabText}
                >
                  {tab}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.accent} />
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.loadingText}
              >
                Loading election information...
              </Typography>
            </View>
          )}

          {error && (
            <View style={styles.errorContainer}>
              <Icon
                name="alert-circle-outline"
                size={48}
                color={colors.text.muted}
              />
              <Typography
                variant="p"
                color={colors.text.primary}
                style={styles.errorText}
              >
                {error}
              </Typography>
              <TouchableOpacity
                style={[styles.retryButton, { backgroundColor: colors.accent }]}
                onPress={actions.refresh}
              >
                <Typography variant="p" color={colors.white}>
                  Retry
                </Typography>
              </TouchableOpacity>
            </View>
          )}

          {!loading && !error && activeTab === 'Announcements' && (
            <View style={styles.postsContainer}>
              {announcements.length > 0 ? (
                announcements.map((ann, index) =>
                  renderAnnouncementCard(ann, index),
                )
              ) : (
                <View style={styles.emptyContainer}>
                  <Icon
                    name="megaphone-outline"
                    size={48}
                    color={colors.text.muted}
                  />
                  <Typography
                    variant="p"
                    color={colors.text.muted}
                    style={styles.emptyText}
                  >
                    No announcements yet
                  </Typography>
                </View>
              )}
            </View>
          )}

          {!loading && !error && activeTab === 'Results' && (
            <View style={styles.postsContainer}>
              {candidates.length > 0 ? (
                candidates.map((candidate, index) =>
                  renderCandidateResult(
                    candidate,
                    index,
                    candidates.reduce((sum, c) => sum + c.votes, 0),
                  ),
                )
              ) : (
                <View style={styles.emptyContainer}>
                  <Icon
                    name="bar-chart-outline"
                    size={48}
                    color={colors.text.muted}
                  />
                  <Typography
                    variant="p"
                    color={colors.text.muted}
                    style={styles.emptyText}
                  >
                    Election results will be published here after voting
                  </Typography>
                </View>
              )}
            </View>
          )}

          {!loading && !error && activeTab === 'Fact-Checks' && (
            <View style={styles.postsContainer}>
              {factChecks.length > 0 ? (
                factChecks.map((post, index) => renderPostCard(post, index))
              ) : (
                <View style={styles.emptyContainer}>
                  <Icon
                    name="checkmark-circle-outline"
                    size={48}
                    color={colors.text.muted}
                  />
                  <Typography
                    variant="p"
                    color={colors.text.muted}
                    style={styles.emptyText}
                  >
                    No fact-checks available yet
                  </Typography>
                </View>
              )}
            </View>
          )}
        </View>

        <Footer />
      </ScrollView>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={dynamicStyles.fab} iconColor={colors.white} />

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

  // Hero
  hero: {
    paddingHorizontal: 8,
    paddingBottom: 2,
    paddingTop: 16,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
    marginBottom: 8,
    marginTop: 0,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },

  countdownHeader: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  electionEvent: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  countdownLabel: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  electionTime: {
    fontSize: 13,
    fontWeight: '600',
  },
  dateTimeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginVertical: 8,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateIcon: {
    marginRight: 2,
  },
  timeIcon: {
    marginRight: 2,
  },
  daysSection: {
    flexDirection: 'row',
    // alignItems: 'center',
  },
  countdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    overflow: 'hidden',
  },
  countdownNumber: {
    fontSize: 40,
    fontWeight: '700',
    lineHeight: 48,
    letterSpacing: 0,
  },
  countdownLabels: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  countdownText: {
    fontSize: 14,
    marginBottom: 8,
  },
  countdownDate: {
    fontSize: 13,
    textAlign: 'center',
  },

  // Tabs
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Tab Content
  tabContent: {
    flex: 1,
  },
  postsContainer: {
    padding: 16,
  },
  postCard: {
    flexDirection: 'column',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 0,
  },
  postImagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  postContent: {
    padding: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  tagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 22,
  },
  postExcerpt: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  postMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  postDate: {
    fontSize: 12,
  },
  postAuthor: {
    fontSize: 12,
  },

  // Candidate Result Cards
  candidateCard: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  candidateRow: {
    flexDirection: 'row',
    gap: 16,
  },
  candidateImageWrapper: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 3,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  candidateImage: {
    width: 78,
    height: 78,
    borderRadius: 39,
  },
  candidateImagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  candidateInfo: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  candidateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 10,
    marginBottom: 6,
  },
  candidateName: {
    fontSize: 20,
    fontWeight: '700',
  },
  candidateParty: {
    fontSize: 14,
    fontStyle: 'italic',
    flexShrink: 1,
    textAlign: 'right',
  },
  candidateStats: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 8,
  },
  voteCount: {
    fontSize: 24,
    fontWeight: '700',
  },
  voteLabel: {
    fontSize: 12,
  },
  percentage: {
    fontSize: 22,
    fontWeight: '700',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 2,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },

  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
  },
  errorContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 12,
  },
});
