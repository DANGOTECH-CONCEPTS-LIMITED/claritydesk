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
  ImageBackground,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchBar } from '../components/SearchBar';
import { SearchModal } from '../components/SearchModal';
import { Colors, DarkColors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

const ElectionsImage = require('../assets/elections.jpeg');

interface ElectionsViewProps {
  onBack: () => void;
}

const ELECTION_DATE = new Date('2026-06-15');

const TAB_NAMES = ['Results', 'Announcements', 'Fact-Checks'] as const;
type TabName = (typeof TAB_NAMES)[number];

type Candidate = {
  name: string;
  party: string;
  votes: number;
  percentage: number;
  color: string;
};

const CANDIDATES: Candidate[] = [
  { name: 'Candidate A', party: 'Progressive Party', votes: 1245000, percentage: 42, color: Colors.primary },
  { name: 'Candidate B', party: 'Unity Alliance', votes: 1035000, percentage: 35, color: Colors.accent },
  { name: 'Candidate C', party: 'Reform Coalition', votes: 532000, percentage: 18, color: '#6B7280' },
  { name: 'Candidate D', party: 'Independent', votes: 148000, percentage: 5, color: '#D1D5DB' },
];

const TOTAL_VOTES = CANDIDATES.reduce((sum, c) => sum + c.votes, 0);

const getDaysRemaining = () => {
  const now = new Date();
  const diff = ELECTION_DATE.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

const formatVotes = (votes: number) => votes.toLocaleString();

export const ElectionsView: React.FC<ElectionsViewProps> = ({ onBack: _onBack }) => {
  const { colors, darkMode } = useTheme();
  const [activeTab, setActiveTab] = React.useState<TabName>('Results');
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const daysRemaining = getDaysRemaining();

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
    tabBar: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: colors.background.tertiary,
      backgroundColor: colors.background.secondary,
    },
    tabActive: {
      borderBottomColor: colors.accent,
    },
    performanceCard: {
      backgroundColor: colors.background.secondary,
      borderRadius: 12,
      padding: 20,
      borderWidth: 0.5,
      borderColor: colors.background.tertiary,
    },
    progressBarBg: {
      height: 8,
      backgroundColor: colors.background.tertiary,
      borderRadius: 4,
      overflow: 'hidden',
      marginBottom: 4,
    },
    candidateDivider: {
      height: 1,
      backgroundColor: colors.background.tertiary,
      marginVertical: 16,
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 20,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.background.tertiary,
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.hero}>
          <Typography variant="h2" color={colors.white} style={styles.heroTitle}>
            2026 General Elections
          </Typography>
          <Typography variant="p" color="rgba(255,255,255,0.8)" style={styles.heroSubtitle}>
            Official information and fact-checks about the upcoming elections
          </Typography>

          {/* Countdown Card */}
          <View style={styles.countdownCard}>
            <View style={styles.countdownHeader}>
              <Typography variant="span" color="rgba(255,255,255,0.7)" style={styles.countdownLabel}>
                ELECTION DAY
              </Typography>
              <Icon name="time-outline" size={20} color="rgba(255,255,255,0.5)" />
            </View>
            <View style={styles.countdownRow}>
              <Typography variant="h1" color={colors.white} style={styles.countdownNumber}>
                {daysRemaining}
              </Typography>
              <Typography variant="p" color="rgba(255,255,255,0.8)" style={styles.countdownText}>
                days remaining
              </Typography>
            </View>
            <Typography variant="span" color="rgba(255,255,255,0.6)" style={styles.countdownDate}>
              June 15, 2026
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
        {activeTab === 'Results' && (
          <View style={styles.resultsSection}>
            {/* Candidate Performance */}
            <View style={dynamicStyles.performanceCard}>
              <View style={styles.performanceHeader}>
                <Icon name="bar-chart-outline" size={22} color={colors.primary} />
                <Typography variant="p" color={colors.primary} style={styles.performanceTitle}>
                  Candidate Performance
                </Typography>
              </View>

              {CANDIDATES.map((candidate, index) => (
                <View key={candidate.name}>
                  <View style={styles.candidateRow}>
                    <View style={styles.candidateInfo}>
                      <Typography variant="p" color={colors.primary} style={styles.candidateName}>
                        {candidate.name}
                      </Typography>
                      <Typography variant="span" color={colors.text.muted} style={styles.candidateParty}>
                        {candidate.party}
                      </Typography>
                    </View>
                    <View style={styles.candidateStats}>
                      <Typography
                        variant="h3"
                        color={candidate.color}
                        style={styles.candidatePercentage}
                      >
                        {candidate.percentage}%
                      </Typography>
                      <Typography variant="span" color={colors.text.muted} style={styles.candidateVotes}>
                        {formatVotes(candidate.votes)} votes
                      </Typography>
                    </View>
                  </View>
                  {/* Progress Bar */}
                  <View style={dynamicStyles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${candidate.percentage}%`, backgroundColor: candidate.color },
                      ]}
                    />
                  </View>
                  {index < CANDIDATES.length - 1 && <View style={dynamicStyles.candidateDivider} />}
                </View>
              ))}

              {/* Total */}
              <View style={dynamicStyles.totalRow}>
                <Typography variant="p" color={colors.primary} style={styles.totalLabel}>
                  Total Votes Cast
                </Typography>
                <Typography variant="p" color={colors.primary} style={styles.totalValue}>
                  {formatVotes(TOTAL_VOTES)}
                </Typography>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'Announcements' && (
          <View style={styles.announcementsTab}>
            <View style={[styles.sectionCard, { backgroundColor: colors.background.primary }]}>
              {[
                { title: 'Polling Stations Updated', date: 'Feb 4, 2026', badge: 'Update', badgeColor: '#E8EEFF', badgeTextColor: '#3366FF' },
                { title: 'Early Voting Schedule Released', date: 'Feb 2, 2026', badge: 'Announcement', badgeColor: '#F0F0F0', badgeTextColor: '#666666' },
                { title: 'Voter Registration Extended', date: 'Jan 30, 2026', badge: 'Important', badgeColor: '#FDECEC', badgeTextColor: '#E04848' },
              ].map((item, index, arr) => (
                <View key={item.title}>
                  <View style={styles.announcementRow}>
                    <View style={{ flex: 1 }}>
                      <Typography variant="p" color={colors.text.primary} style={styles.announcementTitle}>
                        {item.title}
                      </Typography>
                      <Typography variant="span" color={colors.text.muted} style={styles.announcementDate}>
                        {item.date}
                      </Typography>
                    </View>
                    <View style={[styles.announcementBadge, { backgroundColor: item.badgeColor }]}>
                      <Typography variant="span" color={item.badgeTextColor} style={styles.announcementBadgeText}>
                        {item.badge}
                      </Typography>
                    </View>
                  </View>
                  {index < arr.length - 1 && (
                    <View style={[styles.dateDivider, { backgroundColor: darkMode ? colors.background.tertiary : '#F0F0F0' }]} />
                  )}
                </View>
              ))}
            </View>
          </View>
        )}

        {activeTab === 'Fact-Checks' && (
          <View style={styles.factChecksTab}>
            {/* Quick Actions */}
            <View style={[styles.sectionCard, { backgroundColor: colors.background.primary, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 4 }]}>
              <Typography variant="h3" color={colors.text.primary} style={styles.sectionTitle}>
                Quick Actions
              </Typography>
              <View style={styles.quickActionsRow}>
                <TouchableOpacity
                  style={[styles.quickActionBtn, { backgroundColor: Colors.accent }]}
                  activeOpacity={0.8}
                  onPress={() => Linking.openURL('https://www.ec.or.ug')}
                >
                  <Icon name="people-outline" size={22} color={Colors.white} />
                  <Typography variant="p" color={Colors.white} style={styles.quickActionText}>
                    Register to Vote
                  </Typography>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.quickActionBtn, { backgroundColor: colors.background.secondary, borderWidth: 1, borderColor: darkMode ? colors.background.tertiary : '#E5E7EB' }]}
                  activeOpacity={0.8}
                  onPress={() => Linking.openURL('https://www.ec.or.ug')}
                >
                  <Icon name="location-outline" size={22} color={colors.text.primary} />
                  <Typography variant="p" color={colors.text.primary} style={styles.quickActionText}>
                    Find Polling Station
                  </Typography>
                </TouchableOpacity>
              </View>
            </View>

            {/* Important Dates */}
            <Typography variant="h3" color={colors.text.primary} style={styles.sectionHeading}>
              Important Dates
            </Typography>
            <View style={[styles.sectionCard, { backgroundColor: colors.background.primary }]}>
              {[
                { title: 'Voter Registration Deadline', date: 'March 15, 2026', urgent: true },
                { title: 'Campaign Period Begins', date: 'April 1, 2026', urgent: false },
                { title: 'Campaign Period Ends', date: 'May 30, 2026', urgent: false },
                { title: 'Election Day', date: 'June 15, 2026', urgent: true },
              ].map((item, index, arr) => (
                <View key={item.title}>
                  <View style={styles.dateRow}>
                    <View style={[styles.dateIcon, { backgroundColor: item.urgent ? Colors.accent : (darkMode ? colors.background.tertiary : '#E8F5F6') }]}>
                      <Icon name="calendar-outline" size={20} color={item.urgent ? Colors.white : '#B0B0B0'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Typography variant="p" color={colors.text.primary} style={styles.dateTitle}>
                        {item.title}
                      </Typography>
                      <Typography variant="span" color={colors.text.muted} style={styles.dateSubtitle}>
                        {item.date}
                      </Typography>
                    </View>
                    {item.urgent && (
                      <Icon name="alert-circle-outline" size={22} color={Colors.accent} />
                    )}
                  </View>
                  {index < arr.length - 1 && (
                    <View style={[styles.dateDivider, { backgroundColor: darkMode ? colors.background.tertiary : '#F3F4F6' }]} />
                  )}
                </View>
              ))}
            </View>

            {/* Your Vote Matters Banner */}
            <ImageBackground
              source={ElectionsImage}
              style={styles.voteBanner}
              imageStyle={styles.voteBannerImage}
            >
              <View style={styles.voteBannerOverlay}>
                <Typography variant="h3" color={Colors.white} style={styles.voteBannerTitle}>
                  Your Vote Matters
                </Typography>
                <Typography variant="p" color="rgba(255,255,255,0.85)" style={styles.voteBannerSubtitle}>
                  Make sure you're registered and ready to vote on June 15, 2026
                </Typography>
                <TouchableOpacity
                  style={styles.voteBannerBtn}
                  activeOpacity={0.8}
                  onPress={() => Linking.openURL('https://www.ec.or.ug')}
                >
                  <Typography variant="p" color={Colors.primary} style={styles.voteBannerBtnText}>
                    Voter Registration Guide
                  </Typography>
                </TouchableOpacity>
              </View>
            </ImageBackground>

            {/* Election Fact-Checks */}
            <Typography variant="h3" color={colors.text.primary} style={styles.sectionHeading}>
              Election Fact-Checks
            </Typography>
            <View style={[styles.sectionCard, { backgroundColor: colors.background.primary }]}>
              <View style={styles.factChecksEmpty}>
                <Icon name="calendar-outline" size={36} color={colors.text.muted} />
                <Typography variant="p" color={colors.text.muted} style={styles.factChecksEmptyText}>
                  No election articles yet
                </Typography>
              </View>
            </View>

            {/* Voter Information */}
            <Typography variant="h3" color={colors.text.primary} style={styles.sectionHeading}>
              Voter Information
            </Typography>
            <View style={[styles.sectionCard, { backgroundColor: colors.background.primary }]}>
              {[
                { title: 'Who Can Vote?', description: 'Citizens aged 18 and above with valid identification' },
                { title: 'What to Bring', description: 'National ID card or valid government-issued identification' },
                { title: 'Voting Hours', description: 'Polls open from 7:00 AM to 7:00 PM on election day' },
              ].map((item, index, arr) => (
                <View key={item.title}>
                  <View style={styles.infoItem}>
                    <Typography variant="p" color={colors.text.primary} style={styles.infoTitle}>
                      {item.title}
                    </Typography>
                    <Typography variant="span" color={colors.text.muted} style={styles.infoDescription}>
                      {item.description}
                    </Typography>
                  </View>
                  {index < arr.length - 1 && (
                    <View style={[styles.dateDivider, { backgroundColor: darkMode ? colors.background.tertiary : '#F3F4F6' }]} />
                  )}
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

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

  // Hero
  hero: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  countdownCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    padding: 18,
  },
  countdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  countdownLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    marginBottom: 4,
  },
  countdownNumber: {
    fontSize: 48,
    fontWeight: '700',
    lineHeight: 56,
  },
  countdownText: {
    fontSize: 16,
  },
  countdownDate: {
    fontSize: 13,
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

  // Results
  resultsSection: {
    padding: 16,
  },
  performanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 24,
  },
  performanceTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  candidateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  candidateInfo: {
    flex: 1,
  },
  candidateName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  candidateParty: {
    fontSize: 13,
  },
  candidateStats: {
    alignItems: 'flex-end',
  },
  candidatePercentage: {
    fontSize: 24,
    fontWeight: '700',
  },
  candidateVotes: {
    fontSize: 12,
    marginTop: 2,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '700',
  },

  // Announcements Tab
  announcementsTab: {
    padding: 16,
  },
  announcementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  announcementTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  announcementDate: {
    fontSize: 13,
  },
  announcementBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  announcementBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Empty tab
  emptyTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyTabText: {
    fontSize: 15,
  },

  // Fact-Checks Tab
  factChecksTab: {
    padding: 16,
  },
  sectionCard: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 8,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
  },
  dateIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 3,
  },
  dateSubtitle: {
    fontSize: 13,
  },
  dateDivider: {
    height: 1,
  },
  voteBanner: {
    borderRadius: 16,
    marginBottom: 20,
    marginTop: 8,
    overflow: 'hidden',
  },
  voteBannerImage: {
    borderRadius: 16,
  },
  voteBannerOverlay: {
    backgroundColor: 'rgba(7, 39, 63, 0.55)',
    padding: 22,
  },
  voteBannerTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  voteBannerSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  voteBannerBtn: {
    backgroundColor: Colors.white,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  voteBannerBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoItem: {
    paddingVertical: 14,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 13,
    lineHeight: 20,
  },
  factChecksEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
    gap: 10,
  },
  factChecksEmptyText: {
    fontSize: 14,
  },
});
