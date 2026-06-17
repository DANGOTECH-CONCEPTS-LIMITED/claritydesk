/**
 * Methodology View Component
 * Displays The ClarityDesk fact-checking methodology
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

const HORIZONTAL_PADDING = 16;

interface MethodologyViewProps {
  onBack: () => void;
  onNavigateToContact?: () => void;
}

// ── Data ────────────────────────────────────────────────────────────────────

const METHODOLOGY_SECTIONS = [
  {
    id: 'sources',
    icon: 'search-outline',
    title: 'Transparency of Sources',
    intro:
      'All claims will be traced back to original sources. Fact-checkers will assess the credibility of the sources, ensuring they are authoritative and reliable.',
    points: [
      'The methodology and sources used in the fact-checking process will be clearly disclosed in each article, allowing readers to understand how conclusions were reached.',
    ],
  },
  {
    id: 'research',
    icon: 'layers-outline',
    title: 'Thorough Research Process',
    intro: null,
    points: [
      'Claim Identification: Fact-checkers will identify specific claims requiring verification, focusing on statements that are potentially misleading, controversial, or widely circulated.',
      'Gathering Evidence: Fact-checkers will collect information from diverse sources, including academic research, government reports, expert interviews, and databases.',
      'This will include cross-referencing multiple sources to verify accuracy.',
    ],
  },
  {
    id: 'standards',
    icon: 'ribbon-outline',
    title: 'Use of Established Standards',
    intro:
      'The ClarityDesk will employ a consistent framework for evaluating claims, which includes:',
    points: [
      'Accuracy: Is the claim true or false?',
      'Context: Is the claim presented in a misleading context?',
      'Relevance: Why is the claim significant to the audience?',
    ],
  },
  {
    id: 'expert',
    icon: 'people-outline',
    title: 'Expert Consultation',
    intro: null,
    points: [
      'For complex claims, fact-checkers will consult relevant experts or practitioners in the field. This helps ensure that interpretations are accurate and comprehensive.',
      'Before publication, fact-checked articles undergo a peer review process within the team to validate findings and interpretations.',
    ],
  },
  {
    id: 'feedback',
    icon: 'chatbubbles-outline',
    title: 'Feedback Mechanism',
    intro: null,
    points: [
      'We encourage readers to provide feedback on fact-checked articles. This involves commenting or reaching out directly with questions or concerns regarding the fact-checking process.',
      'We have established a clear policy for issuing corrections or updates if new evidence emerges post-publication, demonstrating a commitment to accuracy and transparency.',
    ],
  },
  {
    id: 'training',
    icon: 'school-outline',
    title: 'Training & Continuous Improvement',
    intro: null,
    points: [
      'Regular training sessions are conducted for the fact-checking team to stay updated on best practices, emerging trends, and new tools in fact-checking.',
      'We periodically review and refine our fact-checking methodology based on feedback and lessons learned from previous fact-checks.',
    ],
  },
];

const RATING_SYSTEM = [
  {
    label: 'True',
    icon: 'checkmark-circle',
    color: '#22C55E',
    desc: 'The claim is accurate and supported by evidence.',
  },
  {
    label: 'False',
    icon: 'close-circle',
    color: '#EF4444',
    desc: 'The claim is inaccurate.',
  },
  {
    label: 'Misleading',
    icon: 'alert-circle',
    color: '#F97316',
    desc: 'The claim contains some truth but is presented in a way that misleads.',
  },
  {
    label: 'Altered',
    icon: 'cut-outline',
    color: '#A855F7',
    desc: 'Genuine content — a quote, image, or video — has been edited or manipulated.',
  },
  {
    label: 'Unverified',
    icon: 'help-circle',
    color: '#64748B',
    desc: 'The claim lacks sufficient evidence for a definitive conclusion.',
  },
  {
    label: 'Satire',
    icon: 'happy-outline',
    color: '#0EA5E9',
    desc: 'The claim is false and has the potential to fool, but has no intention to deceive (e.g. humour, parody).',
  },
];

// ── Sub-components ───────────────────────────────────────────────────────────

interface SectionCardProps {
  icon: string;
  title: string;
  intro: string | null;
  points: string[];
  cardBg: string;
  textColor: string;
  mutedColor: string;
}

const SectionCard: React.FC<SectionCardProps> = ({
  icon,
  title,
  intro,
  points,
  cardBg,
  textColor,
  mutedColor,
}) => (
  <View style={[styles.sectionCard, { backgroundColor: cardBg }]}>
    <View style={styles.sectionCardHeader}>
      <View style={styles.sectionIconWrap}>
        <Icon name={icon} size={22} color={Colors.accent} />
      </View>
      <Typography
        variant="h3"
        color={textColor}
        style={styles.sectionCardTitle}
      >
        {title}
      </Typography>
    </View>
    {intro ? (
      <Typography variant="p" color={mutedColor} style={styles.sectionIntro}>
        {intro}
      </Typography>
    ) : null}
    <View style={styles.pointsList}>
      {points.map((point, i) => (
        <View key={i} style={styles.pointItem}>
          <Icon
            name="checkmark-circle"
            size={18}
            color={Colors.accent}
            style={styles.pointIcon}
          />
          <Typography variant="p" color={textColor} style={styles.pointText}>
            {point}
          </Typography>
        </View>
      ))}
    </View>
  </View>
);

// ── Main Component ───────────────────────────────────────────────────────────

export const MethodologyView: React.FC<MethodologyViewProps> = ({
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
            <Icon name="flask-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.headerTitle}>
              Methodology
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.9)"
              style={styles.headerSubtitle}
            >
              Fact-Checking Methodologies
            </Typography>
          </View>
        </View>

        {/* ── Intro ── */}
        <View style={styles.content}>
          <View style={styles.introSection}>
            <View
              style={[
                styles.ifcnBadge,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              <Icon
                name="shield-checkmark-outline"
                size={20}
                color={Colors.accent}
              />
              <Typography
                variant="span"
                color={Colors.accent}
                style={styles.ifcnText}
              >
                IFCN Code of Principles
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.introText}
            >
              To ensure rigorous standards in fact-checking while aligning with
              the International Fact-Checking Network (IFCN) Code of Principles,
              The ClarityDesk has adopted the following methodology.
            </Typography>
          </View>

          {/* ── Methodology Sections ── */}
          <View style={styles.sectionsContainer}>
            {METHODOLOGY_SECTIONS.map(section => (
              <SectionCard
                key={section.id}
                icon={section.icon}
                title={section.title}
                intro={section.intro}
                points={section.points}
                cardBg={colors.background.secondary}
                textColor={colors.text.primary}
                mutedColor={colors.text.muted}
              />
            ))}
          </View>

          {/* ── Rating System ── */}
          <View style={styles.ratingSection}>
            <View style={styles.ratingSectionHeader}>
              <Icon name="bar-chart-outline" size={24} color={Colors.accent} />
              <Typography
                variant="h2"
                color={colors.text.primary}
                style={styles.ratingSectionTitle}
              >
                Clear Rating System
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.ratingIntro}
            >
              Our truthfulness spectrum implements a clear rating system to
              categorise claims based on their accuracy.
            </Typography>
            <View style={styles.ratingsGrid}>
              {RATING_SYSTEM.map(rating => (
                <View
                  key={rating.label}
                  style={[
                    styles.ratingCard,
                    { backgroundColor: colors.background.secondary },
                  ]}
                >
                  <View
                    style={[
                      styles.ratingIconWrap,
                      { backgroundColor: `${rating.color}20` },
                    ]}
                  >
                    <Icon name={rating.icon} size={26} color={rating.color} />
                  </View>
                  <Typography
                    variant="h3"
                    color={rating.color}
                    style={styles.ratingLabel}
                  >
                    {rating.label}
                  </Typography>
                  <Typography
                    variant="span"
                    color={colors.text.muted}
                    style={styles.ratingDesc}
                  >
                    {rating.desc}
                  </Typography>
                </View>
              ))}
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
              Contact Us For More
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.85)"
              style={styles.ctaSubtitle}
            >
              Questions about our methodology? Reach out to the team.
            </Typography>
            <View style={styles.ctaButton}>
              <Typography
                variant="p"
                color={Colors.accent}
                style={styles.ctaButtonText}
              >
                Get in Touch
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
  screen: {
    flex: 1,
  },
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
  backButton: {
    alignSelf: 'flex-start',
    padding: 8,
    marginBottom: 8,
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  headerTitle: {
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    textAlign: 'center',
    fontSize: 16,
  },
  // Content
  content: {
    paddingVertical: 24,
  },
  // Intro
  introSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 24,
    gap: 16,
  },
  ifcnBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ifcnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  introText: {
    lineHeight: 24,
  },
  // Section cards
  sectionsContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: 16,
    marginBottom: 32,
  },
  sectionCard: {
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  sectionIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.accent}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCardTitle: {
    flex: 1,
  },
  sectionIntro: {
    marginBottom: 12,
    lineHeight: 22,
  },
  pointsList: {
    gap: 10,
  },
  pointItem: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  pointIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  pointText: {
    flex: 1,
    lineHeight: 22,
  },
  // Rating system
  ratingSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 32,
  },
  ratingSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  ratingSectionTitle: {
    flex: 1,
  },
  ratingIntro: {
    lineHeight: 22,
    marginBottom: 20,
  },
  ratingsGrid: {
    gap: 12,
  },
  ratingCard: {
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  ratingIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  ratingLabel: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
    marginTop: 2,
  },
  ratingDesc: {
    flex: 1,
    lineHeight: 20,
    fontSize: 13,
  },
  // CTA
  ctaCard: {
    marginHorizontal: HORIZONTAL_PADDING,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  ctaTitle: {
    textAlign: 'center',
    marginTop: 4,
  },
  ctaSubtitle: {
    textAlign: 'center',
    lineHeight: 20,
  },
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
  ctaButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
