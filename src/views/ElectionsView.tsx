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
  TextInput,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { Colors } from '../utils/colors';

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
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeTab, setActiveTab] = React.useState<TabName>('Results');
  const daysRemaining = getDaysRemaining();

  const openWhatsApp = () => {
    const phone = '256726313565';
    const message = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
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

        {/* Hero Section */}
        <View style={styles.hero}>
          <Typography variant="h2" color={Colors.white} style={styles.heroTitle}>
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
              <Typography variant="h1" color={Colors.white} style={styles.countdownNumber}>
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
        <View style={styles.tabBar}>
          {TAB_NAMES.map(tab => {
            const isActive = tab === activeTab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, isActive && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.7}
              >
                <Typography
                  variant="p"
                  color={isActive ? Colors.accent : Colors.text.muted}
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
            <View style={styles.performanceCard}>
              <View style={styles.performanceHeader}>
                <Icon name="bar-chart-outline" size={22} color={Colors.primary} />
                <Typography variant="p" color={Colors.primary} style={styles.performanceTitle}>
                  Candidate Performance
                </Typography>
              </View>

              {CANDIDATES.map((candidate, index) => (
                <View key={candidate.name}>
                  <View style={styles.candidateRow}>
                    <View style={styles.candidateInfo}>
                      <Typography variant="p" color={Colors.primary} style={styles.candidateName}>
                        {candidate.name}
                      </Typography>
                      <Typography variant="span" color={Colors.text.muted} style={styles.candidateParty}>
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
                      <Typography variant="span" color={Colors.text.muted} style={styles.candidateVotes}>
                        {formatVotes(candidate.votes)} votes
                      </Typography>
                    </View>
                  </View>
                  {/* Progress Bar */}
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${candidate.percentage}%`, backgroundColor: candidate.color },
                      ]}
                    />
                  </View>
                  {index < CANDIDATES.length - 1 && <View style={styles.candidateDivider} />}
                </View>
              ))}

              {/* Total */}
              <View style={styles.totalRow}>
                <Typography variant="p" color={Colors.primary} style={styles.totalLabel}>
                  Total Votes Cast
                </Typography>
                <Typography variant="p" color={Colors.primary} style={styles.totalValue}>
                  {formatVotes(TOTAL_VOTES)}
                </Typography>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'Announcements' && (
          <View style={styles.emptyTab}>
            <Icon name="megaphone-outline" size={48} color={Colors.text.muted} />
            <Typography variant="p" color={Colors.text.muted} style={styles.emptyTabText}>
              No announcements yet.
            </Typography>
          </View>
        )}

        {activeTab === 'Fact-Checks' && (
          <View style={styles.emptyTab}>
            <Icon name="checkmark-circle-outline" size={48} color={Colors.text.muted} />
            <Typography variant="p" color={Colors.text.muted} style={styles.emptyTabText}>
              No election fact-checks yet.
            </Typography>
          </View>
        )}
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
    paddingHorizontal: 16,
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
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
    backgroundColor: Colors.white,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: Colors.accent,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Results
  resultsSection: {
    padding: 16,
  },
  performanceCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    borderWidth: 0.5,
    borderColor: '#E0E0E0',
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
  progressBarBg: {
    height: 8,
    backgroundColor: '#E8E8E8',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  candidateDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '700',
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
