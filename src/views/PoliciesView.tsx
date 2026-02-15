/**
 * Policies View Component
 * Displays policies list with filtering and detailed policy cards
 */

import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Text } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchBar } from '../components/SearchBar';
import { SearchModal } from '../components/SearchModal';
import { Footer } from '../components/Footer';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

interface PoliciesViewProps {
  onBack: () => void;
}

interface PolicyCardProps {
  title: string;
  status: 'In Force' | 'Bill' | 'Passed' | 'Draft';
  date: string;
  summary: string;
  category: string;
  likes: number;
  comments: number;
  onAmend: () => void;
  onVote: () => void;
  onComment: () => void;
}

const PrivacyPolicySummary: React.FC = () => {
  const { colors } = useTheme();

  return (
    <View style={[styles.privacyCard, { backgroundColor: colors.background.primary }]}>
      {/* Header with lock icon and title */}
      <View style={styles.privacyHeader}>
        <Icon name="lock-closed-outline" size={24} color={Colors.primary} />
        <Typography variant="h3" color={colors.text.primary} style={styles.privacyTitle}>
          Privacy Policy (Summary)
        </Typography>
      </View>

      {/* Two column layout */}
      <View style={styles.privacyColumns}>
        {/* Data Collection Column */}
        <View style={styles.privacyColumn}>
          <Typography variant="p" color={colors.text.primary} style={styles.privacyColumnTitle}>
            Data Collection
          </Typography>
          <View style={styles.privacyList}>
            <View style={styles.privacyListItem}>
              <Typography variant="span" color={colors.text.secondary} style={styles.bullet}>•</Typography>
              <Typography variant="span" color={colors.text.secondary} style={styles.privacyListText}>
                Personal info (via forms)
              </Typography>
            </View>
            <View style={styles.privacyListItem}>
              <Typography variant="span" color={colors.text.secondary} style={styles.bullet}>•</Typography>
              <Typography variant="span" color={colors.text.secondary} style={styles.privacyListText}>
                Non-personal data (device, IP)
              </Typography>
            </View>
            <View style={styles.privacyListItem}>
              <Typography variant="span" color={colors.text.secondary} style={styles.bullet}>•</Typography>
              <Typography variant="span" color={colors.text.secondary} style={styles.privacyListText}>
                Optional social plugin data
              </Typography>
            </View>
          </View>
        </View>

        {/* Usage Column */}
        <View style={styles.privacyColumn}>
          <Typography variant="p" color={colors.text.primary} style={styles.privacyColumnTitle}>
            Usage
          </Typography>
          <View style={styles.privacyList}>
            <View style={styles.privacyListItem}>
              <Typography variant="span" color={colors.text.secondary} style={styles.bullet}>•</Typography>
              <Typography variant="span" color={colors.text.secondary} style={styles.privacyListText}>
                Respond to inquiries
              </Typography>
            </View>
            <View style={styles.privacyListItem}>
              <Typography variant="span" color={colors.text.secondary} style={styles.bullet}>•</Typography>
              <Typography variant="span" color={colors.text.secondary} style={styles.privacyListText}>
                Event/update notifications
              </Typography>
            </View>
            <View style={styles.privacyListItem}>
              <Typography variant="span" color={colors.text.secondary} style={styles.bullet}>•</Typography>
              <Typography variant="span" color={colors.text.secondary} style={styles.privacyListText}>
                Service improvement
              </Typography>
            </View>
          </View>
        </View>
      </View>

      {/* Divider */}
      <View style={[styles.privacyDivider]} />

      {/* Security & Rights Section */}
      <View style={styles.securitySection}>
        <Typography variant="p" color={colors.text.primary} style={styles.securityTitle}>
          Security & Rights
        </Typography>
        <Typography variant="p" color={colors.text.secondary} style={styles.securityText}>
          We apply physical and electronic security measures. Users can request access/corrections to data. Complaints addressed within 7 business days.
        </Typography>
      </View>
    </View>
  );
};

export const PoliciesView: React.FC<PoliciesViewProps> = ({ onBack }) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);
  const [activeFilter, setActiveFilter] = React.useState('All');

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      {/* Search Bar - Fixed */}
      <View style={[styles.searchSection, { backgroundColor: Colors.primary }]}>
        <SearchBar
          onPress={() => setShowSearchModal(true)}
          placeholder="Search policies..."
        />
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Header */}
        <View style={[
          styles.heroSection,
          { backgroundColor: colors.primary, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }
        ]}>
          <Icon name="shield-outline" size={48} color="#fff" />
          <Typography variant="h2" color="#fff" style={styles.heroTitle}>
            Policies
          </Typography>
          <Typography variant="p" color="#fff" style={styles.heroSubtitle}>
            Transparency, Integrity & Accountability
          </Typography>
        </View>

        {/* Info Card */}
        <View style={[styles.infoCard, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.infoText, { color: colors.text.primary }]}>
            This page explains how The ClarityDesk operates to maintain accuracy, fairness, and public trust.
          </Text>
        </View>

        {/* Editorial Policy Card */}
        <View style={[styles.editorialCard, { backgroundColor: colors.background.primary }]}>
          <View style={styles.editorialHeader}>
            <Icon name="document-text-outline" size={24} color={colors.accent || "#23B3C2"} style={{ marginRight: 8 }} />
            <Text style={[styles.editorialTitle, { color: colors.text.primary }]}>Editorial Policy</Text>
          </View>
          <Text style={[styles.editorialIntro, { color: colors.text.primary }]}>
            We commit to accuracy, fairness, transparency, and independence.
          </Text>
          <View style={styles.editorialBulletRow}>
            <Text style={[styles.editorialBulletDot, { color: colors.accent || "#23B3C2" }]}>•</Text>
            <Text style={[styles.editorialBulletText, { color: colors.text.primary }]}>
              Claims are verified using credible, cross-referenced evidence.
            </Text>
          </View>
          <View style={styles.editorialBulletRow}>
            <Text style={[styles.editorialBulletDot, { color: colors.accent || "#23B3C2" }]}>•</Text>
            <Text style={[styles.editorialBulletText, { color: colors.text.primary }]}>
              We disclose sources and explain how conclusions were reached.
            </Text>
          </View>
          <View style={styles.editorialBulletRow}>
            <Text style={[styles.editorialBulletDot, { color: colors.accent || "#23B3C2" }]}>•</Text>
            <Text style={[styles.editorialBulletText, { color: colors.text.primary }]}>
              We seek impartiality and represent relevant perspectives fairly.
            </Text>
          </View>
          <View style={styles.editorialBulletRow}>
            <Text style={[styles.editorialBulletDot, { color: colors.accent || "#23B3C2" }]}>•</Text>
            <Text style={[styles.editorialBulletText, { color: colors.text.primary }]}>
              We welcome public scrutiny and feedback.
            </Text>
          </View>
        </View>

        {/* Fact-Checking Methodology Card */}
        <View style={[styles.factCheckCard, { backgroundColor: colors.background.primary }]}>
          <View style={styles.factCheckHeader}>
            <Icon name="checkmark-circle-outline" size={26} color={colors.primary || "#0E2A3B"} style={{ marginRight: 8 }} />
            <Text style={[styles.factCheckTitle, { color: colors.text.primary }]}>Fact-Checking Methodology</Text>
          </View>
          <Text style={[styles.factCheckParagraph, { color: colors.text.primary }]}>
            Our fact-checking aligns with the IFCN Code of Principles.
          </Text>

          {/* 1) Claim Identification */}
          <Text style={styles.factCheckStepTitle}>1) <Text style={styles.factCheckStepBold}>Claim Identification</Text></Text>
          <Text style={styles.factCheckParagraph}>
            We prioritise claims that are widely circulated, controversial, or likely to mislead.
          </Text>
          <View style={styles.factCheckDivider} />

          {/* 2) Evidence Gathering */}
          <Text style={styles.factCheckStepTitle}>2) <Text style={styles.factCheckStepBold}>Evidence Gathering</Text></Text>
          <Text style={styles.factCheckParagraph}>
            We use reliable sources such as:
          </Text>
          <View style={styles.factCheckBulletRow}>
            <Text style={styles.factCheckBulletDot}>•</Text>
            <Text style={styles.factCheckBulletText}>Official/government reports</Text>
          </View>
          <View style={styles.factCheckBulletRow}>
            <Text style={styles.factCheckBulletDot}>•</Text>
            <Text style={styles.factCheckBulletText}>Academic research</Text>
          </View>
          <View style={styles.factCheckBulletRow}>
            <Text style={styles.factCheckBulletDot}>•</Text>
            <Text style={styles.factCheckBulletText}>Expert consultation</Text>
          </View>
          <View style={styles.factCheckBulletRow}>
            <Text style={styles.factCheckBulletDot}>•</Text>
            <Text style={styles.factCheckBulletText}>Credible databases and documentation</Text>
          </View>
          <Text style={styles.factCheckHighlight}>
            We cross-check multiple sources for accuracy.
          </Text>
          <View style={styles.factCheckDivider} />

          {/* 3) Assessment Standards */}
          <Text style={styles.factCheckStepTitle}>3) <Text style={styles.factCheckStepBold}>Assessment Standards</Text></Text>
          <Text style={styles.factCheckAssessment}><Text style={styles.factCheckAssessmentBold}>Accuracy:</Text> true or false?</Text>
          <Text style={styles.factCheckAssessment}><Text style={styles.factCheckAssessmentBold}>Context:</Text> is it misleading without context?</Text>
          <Text style={styles.factCheckAssessment}><Text style={styles.factCheckAssessmentBold}>Relevance:</Text> why does it matter?</Text>
          <View style={styles.factCheckDivider} />

          {/* 4) Review Before Publication */}
          <Text style={styles.factCheckStepTitle}>4) <Text style={styles.factCheckStepBold}>Review Before Publication</Text></Text>
          <Text style={styles.factCheckParagraph}>
            Fact-checks undergo internal review to validate findings.
          </Text>
          <View style={styles.factCheckDivider} />

          {/* 5) Rating System */}
          <Text style={styles.factCheckStepTitle}>5) <Text style={styles.factCheckStepBold}>Rating System</Text></Text>
          <View style={styles.ratingGrid}>
            <View style={styles.ratingRow}>
              <View style={[styles.ratingBox, { backgroundColor: colors.background.tertiary }]}>
                <Text style={[styles.ratingText, { color: colors.text.primary }]}>True</Text>
              </View>
              <View style={[styles.ratingBox, { backgroundColor: colors.background.tertiary }]}>
                <Text style={[styles.ratingText, { color: colors.text.primary }]}>False</Text>
              </View>
            </View>
            <View style={styles.ratingRow}>
              <View style={[styles.ratingBox, { backgroundColor: colors.background.tertiary }]}>
                <Text style={[styles.ratingText, { color: colors.text.primary }]}>Misleading</Text>
              </View>
              <View style={[styles.ratingBox, { backgroundColor: colors.background.tertiary }]}>
                <Text style={[styles.ratingText, { color: colors.text.primary }]}>Altered</Text>
              </View>
            </View>
            <View style={styles.ratingRow}>
              <View style={[styles.ratingBox, { backgroundColor: colors.background.tertiary }]}>
                <Text style={[styles.ratingText, { color: colors.text.primary }]}>Unverified</Text>
              </View>
              <View style={[styles.ratingBox, { backgroundColor: colors.background.tertiary }]}>
                <Text style={[styles.ratingText, { color: colors.text.primary }]}>Satire</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Staff Non-Partisanship Card */}
        <View style={[styles.staffCard, { backgroundColor: colors.background.primary }]}>
          <View style={styles.staffHeader}>
            <Icon name="person-outline" size={24} color={colors.accent || "#23B3C2"} style={{ marginRight: 8 }} />
            <Text style={[styles.staffTitle, { color: colors.text.primary }]}>Staff Non-Partisanship</Text>
          </View>
          <View style={styles.staffBulletRow}>
            <Text style={[styles.staffBulletDot, { color: colors.accent || "#23B3C2" }]}>•</Text>
            <Text style={[styles.staffBulletText, { color: colors.text.primary }]}>
              All staff must remain neutral and non-partisan.
            </Text>
          </View>
          <View style={styles.staffBulletRow}>
            <Text style={[styles.staffBulletDot, { color: colors.accent || "#23B3C2" }]}>•</Text>
            <Text style={[styles.staffBulletText, { color: colors.text.primary }]}>
              No public political endorsements that could compromise credibility.
            </Text>
          </View>
          <View style={styles.staffBulletRow}>
            <Text style={[styles.staffBulletDot, { color: colors.accent || "#23B3C2" }]}>•</Text>
            <Text style={[styles.staffBulletText, { color: colors.text.primary }]}>
              Claims are evaluated based on evidence only, not ideology or affiliation.
            </Text>
          </View>
        </View>

        {/* Ownership & Funding Card */}
        <View style={[styles.ownershipCard, { backgroundColor: colors.background.primary }]}>
          <View style={styles.ownershipHeader}>
            <Icon name="albums-outline" size={26} color={colors.accent || "#23B3C2"} style={{ marginRight: 8 }} />
            <Text style={[styles.ownershipTitle, { color: colors.text.primary }]}>Ownership & Funding</Text>
          </View>
          <Text style={[styles.ownershipSectionTitle, { color: colors.text.primary }]}>OWNERSHIP</Text>
          <Text style={[styles.ownershipText, { color: colors.text.primary }]}>
            The ClarityDesk is a project of Excellence Foundation for South Sudan (EFSS), registered by the South Sudan Relief and Rehabilitation Commission (RRC) (Registration Number 3,852).
          </Text>
          <Text style={[styles.ownershipSectionTitle, { color: colors.text.primary }]}>FUNDING & INDEPENDENCE</Text>
          <Text style={[styles.ownershipText, { color: colors.text.primary }]}>
            We do not accept payouts or deals to publish favourable coverage. Funding sources are disclosed to maintain trust.
          </Text>
          <View style={[styles.ownershipBox, { backgroundColor: colors.background.tertiary }]}>
            <Text style={[styles.ownershipBoxText, { color: colors.text.primary }]}>
              <Text style={styles.ownershipBoxBold}>Initial funding: </Text>
              Africtivistes (Election Civic Tech Fund) under AHEAD Africa and Digitalise Youth projects.
            </Text>
            <Text style={[styles.ownershipBoxText, { color: colors.text.primary }]}>
              <Text style={styles.ownershipBoxBold}>Startup costs: </Text>
              Supported by founders.
            </Text>
            <Text style={[styles.ownershipBoxText, { color: colors.text.primary }]}>
              <Text style={styles.ownershipBoxBold}>Donations: </Text>
              Support staffing and tools, enabling independent journalism.
            </Text>
          </View>
          <Text style={[styles.ownershipContact, { color: colors.text.secondary }]}>
            For donations: editor@claritydesk.org
          </Text>
        </View>

        {/* Corrections Policy Card */}
        <View style={[styles.correctionsCard, { backgroundColor: colors.background.primary }]}>
          <View style={styles.correctionsHeader}>
            <Icon name="alert-circle-outline" size={24} color={colors.primary || "#153047"} style={{ marginRight: 8 }} />
            <Text style={[styles.correctionsTitle, { color: colors.text.primary }]}>Corrections Policy</Text>
          </View>
          <Text style={[styles.correctionsText, { color: colors.text.primary }]}>
            We correct errors promptly and transparently. Readers can report issues via social media, WhatsApp, email, or contact form.
          </Text>
          <View style={[styles.correctionsBox, { backgroundColor: colors.background.tertiary}]}>
            <Text style={[styles.correctionsBoxTitle, { color: colors.text.primary }]}>When an error is confirmed:</Text>
            <View style={styles.correctionsBoxBulletRow}>
              <Text style={[styles.correctionsBoxBulletDot, { color: colors.primary || "#153047" }]}>•</Text>
              <Text style={[styles.correctionsBoxBulletText, { color: colors.text.primary }]}>
                Article is updated with an editor’s note explaining changes.
              </Text>
            </View>
            <View style={styles.correctionsBoxBulletRow}>
              <Text style={[styles.correctionsBoxBulletDot, { color: colors.primary || "#153047" }]}>•</Text>
              <Text style={[styles.correctionsBoxBulletText, { color: colors.text.primary }]}>
                Significant corrections may be published as separate notices.
              </Text>
            </View>
            <View style={styles.correctionsBoxBulletRow}>
              <Text style={[styles.correctionsBoxBulletDot, { color: colors.primary || "#153047" }]}>•</Text>
              <Text style={[styles.correctionsBoxBulletText, { color: colors.text.primary }]}>
                Corrections are documented with dates in our archive.
              </Text>
            </View>
          </View>
        </View>

        {/* Privacy Policy Summary */}
        <View style={styles.privacySummaryContainer}>
          <PrivacyPolicySummary />
        </View>

        {/* Divider above funding disclaimer */}
        <View style={styles.factCheckDivider} />
        {/* Funding Disclaimer */}
        <View style={[styles.fundingDisclaimerContainer, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.fundingDisclaimerText, { color: colors.text.muted || '#7B8794' }]}>
            This website was developed with financial support of the Election Civic Tech Fund of AfricTivistes. Contents are the responsibility of EFSS and do not necessarily reflect the views of AfricTivistes.
          </Text>
        </View>

        {/* Bottom padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        source="policies"
      />

      <Footer />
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
    paddingBottom: 24,
  },
  // Search Bar
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 20,
  },
  // Hero Header
  heroSection: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    // Optional: add shadow for floating effect if desired
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.06,
    // shadowRadius: 8,
    // elevation: 2,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  // Header
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    fontSize: 15,
    fontWeight: '500',
  },
  titleSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  filterChips: {
    marginBottom: 16,
  },
  cardsContainer: {
    paddingHorizontal: 16,
    gap: 16,
  },
  bottomPadding: {
    height: 20,
  },
  // Privacy Policy Summary Styles
  privacySummaryContainer: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  privacyCard: {
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  privacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  privacyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  privacyColumns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  privacyColumn: {
    flex: 1,
  },
  privacyColumnTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  privacyList: {
    gap: 8,
  },
  privacyListItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bullet: {
    fontSize: 14,
    marginRight: 8,
    lineHeight: 20,
  },
  privacyListText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  privacyDivider: {
    height: 1,
    marginVertical: 20,
  },
  securitySection: {
    gap: 8,
  },
  securityTitle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  securityText: {
    fontSize: 14,
    lineHeight: 22,
  },
  // Card Styles
  card: {
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    lineHeight: 22,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  dateText: {
    fontSize: 13,
  },
  summary: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  categoryTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    marginBottom: 14,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 13,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    marginHorizontal: 8,
    marginBottom: 18,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  infoText: {
    color: '#344054',
    fontSize: 17,
    lineHeight: 24,
  },
  editorialCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    marginHorizontal: 8,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  editorialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  editorialTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#153047',
  },
  editorialIntro: {
    fontSize: 16,
    color: '#344054',
    marginBottom: 12,
  },
  editorialBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  editorialBulletDot: {
    color: '#23B3C2',
    fontSize: 22,
    marginRight: 10,
    marginTop: -2,
    lineHeight: 24,
  },
  editorialBulletText: {
    flex: 1,
    fontSize: 16,
    color: '#344054',
    lineHeight: 24,
  },
  // Fact-Checking Methodology Styles
  factCheckCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    marginHorizontal: 8,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  factCheckHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  factCheckTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#153047',
  },
  factCheckParagraph: {
    fontSize: 16,
    color: '#344054',
    marginBottom: 12,
    lineHeight: 22,
  },
  factCheckStepTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#153047',
    marginTop: 8,
    marginBottom: 4,
  },
  factCheckStepBold: {
    fontWeight: 'bold',
    color: '#153047',
  },
  factCheckBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  factCheckBulletDot: {
    color: '#23B3C2',
    fontSize: 18,
    marginRight: 8,
    marginTop: 2,
    lineHeight: 22,
  },
  factCheckBulletText: {
    flex: 1,
    fontSize: 15,
    color: '#344054',
    lineHeight: 22,
  },
  factCheckHighlight: {
    color: '#23B3C2',
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 8,
    fontSize: 15,
  },
  factCheckDivider: {
    height: 1,
    backgroundColor: '#E6E9ED',
    marginVertical: 14,
  },
  factCheckAssessment: {
    fontSize: 15,
    marginBottom: 4,
    color: '#344054',
  },
  factCheckAssessmentBold: {
    fontWeight: 'bold',
    color: '#153047',
  },
  ratingGrid: {
    marginTop: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  ratingBox: {
    flex: 1,
    backgroundColor: '#F4F6F8',
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#344054',
  },
  staffCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    marginHorizontal: 8,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  staffHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  staffTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#153047',
  },
  staffBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  staffBulletDot: {
    color: '#23B3C2',
    fontSize: 22,
    marginRight: 10,
    marginTop: -2,
    lineHeight: 24,
  },
  staffBulletText: {
    flex: 1,
    fontSize: 16,
    color: '#344054',
    lineHeight: 24,
  },
  correctionsCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    marginHorizontal: 8,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  correctionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  correctionsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#153047',
  },
  correctionsText: {
    fontSize: 16,
    color: '#344054',
    marginBottom: 12,
    lineHeight: 22,
  },
  correctionsBox: {
    backgroundColor: '#F5FAFF',
    borderRadius: 10,
    padding: 14,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#D6E6F7',
  },
  correctionsBoxTitle: {
    fontWeight: 'bold',
    color: '#153047',
    marginBottom: 8,
    fontSize: 15,
  },
  correctionsBoxBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  correctionsBoxBulletDot: {
    color: '#153047',
    fontSize: 18,
    marginRight: 8,
    marginTop: 2,
    lineHeight: 22,
  },
  correctionsBoxBulletText: {
    flex: 1,
    fontSize: 15,
    color: '#153047',
    lineHeight: 22,
  },
  ownershipCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    marginHorizontal: 8,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  ownershipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  ownershipTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#153047',
  },
  ownershipSectionTitle: {
    fontWeight: 'bold',
    color: '#153047',
    marginTop: 10,
    marginBottom: 4,
    fontSize: 15,
    letterSpacing: 0.5,
  },
  ownershipText: {
    fontSize: 16,
    color: '#344054',
    marginBottom: 8,
    lineHeight: 22,
  },
  ownershipBox: {
    backgroundColor: '#F5FAFF',
    borderRadius: 10,
    padding: 14,
    marginTop: 4,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#D6E6F7',
  },
  ownershipBoxText: {
    fontSize: 15,
    color: '#153047',
    marginBottom: 6,
    lineHeight: 22,
  },
  ownershipBoxBold: {
    fontWeight: 'bold',
    color: '#153047',
  },
  ownershipContact: {
    color: '#5B6B7A',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  fundingDivider: {
    height: 1,
    backgroundColor: '#E6E9ED',
    marginTop: 30,
    marginBottom: 10,

  },
  fundingDisclaimerContainer: {
    marginTop: 0,
    marginBottom: 10,
    paddingHorizontal: 24,
    paddingVertical: 18,
    alignItems: 'center',
  },
  fundingDisclaimerText: {
    color: '#7B8794',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});
