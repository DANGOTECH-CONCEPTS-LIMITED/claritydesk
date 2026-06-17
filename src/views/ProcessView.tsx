/**
 * Process View Component
 * Displays The ClarityDesk fact-checking process
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { Footer } from '../components/Footer';
import { useTheme } from '../utils/ThemeContext';
import { Colors } from '../utils/colors';

const H_PAD = 16;

interface ProcessViewProps {
  onBack: () => void;
  onNavigateToContact?: () => void;
}

// ── Data ─────────────────────────────────────────────────────────────────────

const PROCESS_STEPS = [
  {
    id: 'selection',
    icon: 'funnel-outline',
    number: '01',
    title: 'Selection of Claims',
    body: 'We prioritize claims that are widely circulated, controversial, or have the potential to mislead the public. This includes statements made by public figures, viral social media posts, and statistical claims that require clarification. Reader submissions also play a crucial role in identifying claims that warrant fact-checking.',
  },
  {
    id: 'research',
    icon: 'search-outline',
    number: '02',
    title: 'Research Process',
    body: 'Once a claim is selected, our fact-checking team conducts thorough research to verify its accuracy. This involves gathering information from credible sources, including academic studies, government reports, expert interviews, and reputable news outlets. We cross-reference multiple sources to ensure that our findings are well-supported and comprehensive.',
  },
  {
    id: 'writing',
    icon: 'create-outline',
    number: '03',
    title: 'Writing the Fact Check',
    body: 'After gathering the necessary evidence, our team drafts the fact check, clearly presenting the claim, the context surrounding it, and the findings of our research. We strive for clarity and accessibility, ensuring that our audience can easily understand the information. Each fact check includes citations to the sources used, allowing readers to verify the information independently.',
  },
  {
    id: 'publication',
    icon: 'share-social-outline',
    number: '04',
    title: 'Publication and Dissemination',
    body: 'Before publication, the fact check undergoes an internal review process to ensure accuracy and adherence to our editorial standards. Once published, we promote the fact check across our platforms, encouraging reader engagement and feedback. We also maintain a corrections policy to address any errors that may arise post-publication, demonstrating our commitment to transparency and accountability.',
  },
];

const CAN_FACT_CHECK = [
  {
    icon: 'megaphone-outline',
    label: 'Public Statements',
    desc: 'Claims made by public figures, organizations, or media outlets that are controversial or widely disseminated.',
  },
  {
    icon: 'stats-chart-outline',
    label: 'Statistical Data',
    desc: 'Claims based on statistics or data points that can be verified through reputable sources.',
  },
  {
    icon: 'phone-portrait-outline',
    label: 'Social Media Claims',
    desc: 'Statements or misinformation circulating on social media platforms that could mislead the public.',
  },
  {
    icon: 'git-branch-outline',
    label: 'Contextual Misrepresentations',
    desc: 'Claims that may be true in part but are misleading due to lack of context or nuance.',
  },
];

const CANNOT_FACT_CHECK = [
  {
    icon: 'person-outline',
    label: 'Personal Opinions or Anecdotes',
    desc: 'Personal viewpoints, experiences, or subjective statements that do not present factual claims.',
  },
  {
    icon: 'help-circle-outline',
    label: 'Speculative Statements',
    desc: 'Claims based on speculation, hypothetical scenarios, or future predictions that cannot be verified at the time of inquiry.',
  },
  {
    icon: 'chatbubble-ellipses-outline',
    label: 'Rumors and Gossip',
    desc: 'Unsubstantiated rumors or hearsay lacking credible evidence or sources.',
  },
  {
    icon: 'ban-outline',
    label: 'Claims Beyond Our Expertise',
    desc: 'Statements that fall outside the scope of our expertise or the ability to verify, such as obscure local issues without sufficient context.',
  },
];

const SUBMISSION_STEPS = [
  {
    icon: 'document-text-outline',
    label: 'The claim or statement you wish to verify.',
  },
  {
    icon: 'link-outline',
    label: 'The source or context of the claim.',
  },
  {
    icon: 'attach-outline',
    label: 'Any relevant links or additional details.',
  },
];

// ── Component ─────────────────────────────────────────────────────────────────

export const ProcessView: React.FC<ProcessViewProps> = ({
  onBack,
  onNavigateToContact,
}) => {
  const { colors } = useTheme();

  const handleContactPress = () => {
    if (onNavigateToContact) {
      onNavigateToContact();
    } else {
      Linking.openURL('mailto:hi@claritydesk.org');
    }
  };

  return (
    <View
      style={[styles.screen, { backgroundColor: colors.background.primary }]}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* ── Header ── */}
        <View style={styles.headerContainer}>
          <View style={styles.bgCircleLeft} />
          <View style={styles.bgCircleRight} />
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Icon name="git-merge-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.headerTitle}>
              Process
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.9)"
              style={styles.headerSubtitle}
            >
              Fact-checking Process
            </Typography>
          </View>
        </View>

        <View style={styles.content}>
          {/* ── Intro ── */}
          <View style={styles.section}>
            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.introText}
            >
              At The ClarityDesk, our fact-checking work is designed to ensure
              accuracy, transparency, and reliability throughout the entire
              process of selecting, researching, writing, and publishing fact
              checks.
            </Typography>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.introSubText}
            >
              Through this structured methodology, The ClarityDesk provides
              reliable, accurate, and engaging fact-checking for our audience to
              make informed decisions.
            </Typography>
          </View>

          {/* ── Process Steps ── */}
          <View style={styles.stepsContainer}>
            {PROCESS_STEPS.map((step, index) => (
              <View
                key={step.id}
                style={[
                  styles.stepCard,
                  { backgroundColor: colors.background.secondary },
                ]}
              >
                <View style={styles.stepHeader}>
                  <View style={styles.stepNumberWrap}>
                    <Typography
                      variant="span"
                      color={Colors.accent}
                      style={styles.stepNumber}
                    >
                      {step.number}
                    </Typography>
                  </View>
                  <View style={styles.stepIconWrap}>
                    <Icon name={step.icon} size={22} color={Colors.accent} />
                  </View>
                  <Typography
                    variant="h3"
                    color={colors.text.primary}
                    style={styles.stepTitle}
                  >
                    {step.title}
                  </Typography>
                </View>
                <Typography
                  variant="p"
                  color={colors.text.muted}
                  style={styles.stepBody}
                >
                  {step.body}
                </Typography>
                {index < PROCESS_STEPS.length - 1 && (
                  <View style={styles.stepConnector}>
                    <Icon name="chevron-down" size={18} color={Colors.accent} />
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* ── User Submissions ── */}
          <View
            style={[
              styles.submissionBanner,
              { backgroundColor: Colors.primary },
            ]}
          >
            <View style={styles.bgCircleLeft} />
            <View style={styles.submissionInner}>
              <Icon name="people-outline" size={36} color="#4EC3D6" />
              <Typography
                variant="h2"
                color="#fff"
                style={styles.submissionTitle}
              >
                User Submissions
              </Typography>
              <Typography
                variant="p"
                color="rgba(255,255,255,0.85)"
                style={styles.submissionSubtitle}
              >
                At The ClarityDesk, we value the input and engagement of our
                readers. We actively encourage users to submit claims for
                verification while providing clear guidelines on what types of
                claims can be fact-checked and what cannot.
              </Typography>
            </View>
          </View>

          {/* ── How to Submit ── */}
          <View style={styles.section}>
            <Typography
              variant="h2"
              color={colors.text.primary}
              style={styles.sectionTitle}
            >
              How to Submit Claims
            </Typography>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              <View style={styles.cardHeader}>
                <Icon
                  name="cloud-upload-outline"
                  size={24}
                  color={Colors.accent}
                />
                <Typography
                  variant="h3"
                  color={colors.text.primary}
                  style={styles.cardTitle}
                >
                  User-Friendly Submission Process
                </Typography>
              </View>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.cardText}
              >
                Readers can easily submit claims for fact-checking through our
                website via a dedicated submission form. This form will prompt
                users to provide:
              </Typography>
              <View style={styles.checkList}>
                {SUBMISSION_STEPS.map((item, i) => (
                  <View key={i} style={styles.checkItem}>
                    <Icon name={item.icon} size={18} color={Colors.accent} />
                    <Typography
                      variant="p"
                      color={colors.text.primary}
                      style={styles.checkText}
                    >
                      {item.label}
                    </Typography>
                  </View>
                ))}
              </View>
            </View>

            <View
              style={[
                styles.card,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              <View style={styles.cardHeader}>
                <Icon
                  name="share-social-outline"
                  size={24}
                  color={Colors.accent}
                />
                <Typography
                  variant="h3"
                  color={colors.text.primary}
                  style={styles.cardTitle}
                >
                  Engagement Channels
                </Typography>
              </View>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.cardText}
              >
                In addition to the submission form, we provide options for users
                to engage with us through social media platforms and email,
                making it convenient to reach out with claims.
              </Typography>
            </View>
          </View>

          {/* ── What We Fact-Check / Don't ── */}
          <View style={styles.section}>
            <Typography
              variant="h2"
              color={colors.text.primary}
              style={styles.sectionTitle}
            >
              Expectations for Fact-Checking
            </Typography>

            {/* Can */}
            <View
              style={[styles.expectationBlock, { borderLeftColor: '#22C55E' }]}
            >
              <View style={styles.expectationBlockHeader}>
                <View
                  style={[
                    styles.expectationBadge,
                    { backgroundColor: '#22C55E20' },
                  ]}
                >
                  <Icon name="checkmark-circle" size={18} color="#22C55E" />
                  <Typography
                    variant="span"
                    color="#22C55E"
                    style={styles.expectationBadgeText}
                  >
                    What We Fact-Check
                  </Typography>
                </View>
              </View>
              <View style={styles.expectationList}>
                {CAN_FACT_CHECK.map(item => (
                  <View
                    key={item.label}
                    style={[
                      styles.expectationCard,
                      { backgroundColor: colors.background.secondary },
                    ]}
                  >
                    <Icon name={item.icon} size={20} color="#22C55E" />
                    <View style={styles.expectationCardText}>
                      <Typography
                        variant="h3"
                        color={colors.text.primary}
                        style={styles.expectationLabel}
                      >
                        {item.label}
                      </Typography>
                      <Typography
                        variant="span"
                        color={colors.text.muted}
                        style={styles.expectationDesc}
                      >
                        {item.desc}
                      </Typography>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Cannot */}
            <View
              style={[styles.expectationBlock, { borderLeftColor: '#EF4444' }]}
            >
              <View style={styles.expectationBlockHeader}>
                <View
                  style={[
                    styles.expectationBadge,
                    { backgroundColor: '#EF444420' },
                  ]}
                >
                  <Icon name="close-circle" size={18} color="#EF4444" />
                  <Typography
                    variant="span"
                    color="#EF4444"
                    style={styles.expectationBadgeText}
                  >
                    What We Don't Fact-Check
                  </Typography>
                </View>
              </View>
              <View style={styles.expectationList}>
                {CANNOT_FACT_CHECK.map(item => (
                  <View
                    key={item.label}
                    style={[
                      styles.expectationCard,
                      { backgroundColor: colors.background.secondary },
                    ]}
                  >
                    <Icon name={item.icon} size={20} color="#EF4444" />
                    <View style={styles.expectationCardText}>
                      <Typography
                        variant="h3"
                        color={colors.text.primary}
                        style={styles.expectationLabel}
                      >
                        {item.label}
                      </Typography>
                      <Typography
                        variant="span"
                        color={colors.text.muted}
                        style={styles.expectationDesc}
                      >
                        {item.desc}
                      </Typography>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* ── Response to Submissions ── */}
          <View style={styles.section}>
            <Typography
              variant="h2"
              color={colors.text.primary}
              style={styles.sectionTitle}
            >
              Response to Submissions
            </Typography>
            <View style={styles.responseList}>
              <View
                style={[
                  styles.responseCard,
                  { backgroundColor: colors.background.secondary },
                ]}
              >
                <View
                  style={[
                    styles.responseIconWrap,
                    { backgroundColor: `${Colors.accent}18` },
                  ]}
                >
                  <Icon
                    name="mail-open-outline"
                    size={24}
                    color={Colors.accent}
                  />
                </View>
                <View style={styles.responseCardText}>
                  <Typography
                    variant="h3"
                    color={colors.text.primary}
                    style={styles.responseTitle}
                  >
                    Acknowledgment of Submissions
                  </Typography>
                  <Typography
                    variant="p"
                    color={colors.text.muted}
                    style={styles.responseBody}
                  >
                    Once a claim is submitted, users will receive an
                    acknowledgment confirming that their submission has been
                    received and is under review.
                  </Typography>
                </View>
              </View>
              <View
                style={[
                  styles.responseCard,
                  { backgroundColor: colors.background.secondary },
                ]}
              >
                <View
                  style={[
                    styles.responseIconWrap,
                    { backgroundColor: `${Colors.accent}18` },
                  ]}
                >
                  <Icon
                    name="checkmark-done-outline"
                    size={24}
                    color={Colors.accent}
                  />
                </View>
                <View style={styles.responseCardText}>
                  <Typography
                    variant="h3"
                    color={colors.text.primary}
                    style={styles.responseTitle}
                  >
                    Informing Users of Outcomes
                  </Typography>
                  <Typography
                    variant="p"
                    color={colors.text.muted}
                    style={styles.responseBody}
                  >
                    After the review process, we will communicate the outcome to
                    the user who submitted the claim — whether it has been
                    fact-checked or deemed uncheckable — along with an
                    explanation of the decision.
                  </Typography>
                </View>
              </View>
            </View>
          </View>

          {/* ── Ongoing Engagement ── */}
          <View style={styles.section}>
            <Typography
              variant="h2"
              color={colors.text.primary}
              style={styles.sectionTitle}
            >
              Ongoing Engagement
            </Typography>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              <View style={styles.cardHeader}>
                <Icon name="earth-outline" size={24} color={Colors.accent} />
                <Typography
                  variant="h3"
                  color={colors.text.primary}
                  style={styles.cardTitle}
                >
                  Community Involvement
                </Typography>
              </View>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.cardText}
              >
                We will feature a section on our website where we highlight
                claims submitted by users that have been fact-checked,
                showcasing our commitment to transparency and community
                engagement.
              </Typography>
            </View>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              <View style={styles.cardHeader}>
                <Icon name="sync-outline" size={24} color={Colors.accent} />
                <Typography
                  variant="h3"
                  color={colors.text.primary}
                  style={styles.cardTitle}
                >
                  Feedback Loop
                </Typography>
              </View>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.cardText}
              >
                We encourage ongoing dialogue by inviting readers to share their
                thoughts on the fact-checking process and suggest areas for
                improvement.
              </Typography>
            </View>
          </View>

          {/* ── CTA ── */}
          <TouchableOpacity
            style={[styles.ctaCard, { backgroundColor: Colors.accent }]}
            onPress={handleContactPress}
            activeOpacity={0.85}
          >
            <Icon name="mail-outline" size={32} color="#fff" />
            <Typography variant="h3" color="#fff" style={styles.ctaTitle}>
              Submit a Claim
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.85)"
              style={styles.ctaSubtitle}
            >
              Have a claim you want verified? Reach out to the team.
            </Typography>
            <View style={styles.ctaButton}>
              <Typography
                variant="p"
                color={Colors.accent}
                style={styles.ctaButtonText}
              >
                Contact Us
              </Typography>
              <Icon name="arrow-forward" size={16} color={Colors.accent} />
            </View>
          </TouchableOpacity>
        </View>
        <Footer />
      </ScrollView>
    </View>
  );
};

// ── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Header
  headerContainer: {
    backgroundColor: Colors.primary,
    paddingTop: 20,
    paddingBottom: 40,
    position: 'relative',
    overflow: 'hidden',
  },
  bgCircleLeft: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(78, 195, 214, 0.1)',
    top: -50,
    left: -50,
  },
  bgCircleRight: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(78, 195, 214, 0.15)',
    top: 100,
    right: -30,
  },
  backButton: { alignSelf: 'flex-start', padding: 8, marginBottom: 8 },
  headerContent: { alignItems: 'center', paddingHorizontal: 24 },
  headerTitle: { marginTop: 16, marginBottom: 8, textAlign: 'center' },
  headerSubtitle: { textAlign: 'center', fontSize: 16 },
  // Content
  content: { paddingVertical: 24 },
  section: { paddingHorizontal: H_PAD, marginBottom: 28 },
  sectionTitle: { marginBottom: 16 },
  introText: { lineHeight: 24, marginBottom: 12 },
  introSubText: { lineHeight: 24 },
  // Steps
  stepsContainer: { paddingHorizontal: H_PAD, gap: 4, marginBottom: 32 },
  stepCard: {
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  stepNumberWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${Colors.accent}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumber: { fontSize: 12, fontWeight: '700' },
  stepIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${Colors.accent}12`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTitle: { flex: 1 },
  stepBody: { lineHeight: 22 },
  stepConnector: { alignItems: 'center', marginTop: 12 },
  // Submission banner
  submissionBanner: {
    marginHorizontal: H_PAD,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 28,
    position: 'relative',
  },
  submissionInner: { padding: 28, alignItems: 'center', gap: 8 },
  submissionTitle: { textAlign: 'center', marginTop: 4 },
  submissionSubtitle: { textAlign: 'center', lineHeight: 22 },
  // Cards
  card: {
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  cardTitle: { flex: 1 },
  cardText: { lineHeight: 22 },
  checkList: { gap: 10, marginTop: 12 },
  checkItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkText: { flex: 1, lineHeight: 22 },
  // Expectation blocks
  expectationBlock: {
    borderLeftWidth: 3,
    paddingLeft: 14,
    marginBottom: 20,
  },
  expectationBlockHeader: { marginBottom: 12 },
  expectationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  expectationBadgeText: { fontSize: 13, fontWeight: '600' },
  expectationList: { gap: 10 },
  expectationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  expectationCardText: { flex: 1, gap: 4 },
  expectationLabel: { fontSize: 14 },
  expectationDesc: { lineHeight: 20, fontSize: 13 },
  // Response cards
  responseList: { gap: 14 },
  responseCard: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  responseIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  responseCardText: { flex: 1 },
  responseTitle: { marginBottom: 6 },
  responseBody: { lineHeight: 21 },
  // CTA
  ctaCard: {
    marginHorizontal: H_PAD,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  ctaTitle: { textAlign: 'center', marginTop: 4 },
  ctaSubtitle: { textAlign: 'center', lineHeight: 20 },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    gap: 8,
    marginTop: 8,
  },
  ctaButtonText: { fontSize: 15, fontWeight: '600' },
});
