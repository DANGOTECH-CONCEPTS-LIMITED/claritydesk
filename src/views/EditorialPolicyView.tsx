/**
 * Editorial Policy View Component
 * Fully static native page — no network dependency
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

interface EditorialPolicyViewProps {
  onBack: () => void;
  onNavigateToContact?: () => void;
}

// ── Data ─────────────────────────────────────────────────────────────────────

const POLICY_SECTIONS = [
  {
    id: 'accuracy',
    icon: 'checkmark-circle-outline',
    title: 'Commitment to Accuracy',
    points: [
      'All claims will undergo a rigorous verification process, utilising credible sources and evidence. Fact-checkers will cross-reference information from multiple reliable sources to ensure accuracy.',
      'If errors are identified in published fact-checks, they will be promptly corrected with a clear indication of the changes made. Readers will be informed of significant updates.',
    ],
  },
  {
    id: 'sources',
    icon: 'library-outline',
    title: 'Transparency of Sources',
    points: [
      'The ClarityDesk will provide full disclosure of all sources used in the fact-checking process. Each article will include citations and links to sources where available, allowing readers to verify information independently.',
      'The methodology used for fact-checking will be clearly outlined in each fact-check article, ensuring transparency in how conclusions are reached.',
    ],
  },
  {
    id: 'impartiality',
    icon: 'scale-outline',
    title: 'Impartiality and Fairness',
    points: [
      'The ClarityDesk will approach fact-checking with neutrality, avoiding bias in the selection and presentation of claims. All sides of a claim will be considered and represented fairly.',
      'When appropriate, fact-checkers will seek out and incorporate the views of relevant experts or stakeholders to present a comprehensive understanding of the claim being evaluated.',
    ],
  },
  {
    id: 'community',
    icon: 'people-outline',
    title: 'Community Engagement',
    points: [
      'The ClarityDesk encourages reader engagement and feedback regarding fact-checked articles. We welcome questions, comments, and suggestions for claims that may need further scrutiny.',
      'The fact-checking unit maintains accountability to the public by being open to scrutiny regarding its findings and processes.',
    ],
  },
  {
    id: 'expertise',
    icon: 'school-outline',
    title: 'Expertise and Professional Development',
    points: [
      'The fact-checking team will consist of individuals with relevant expertise in journalism, research, or specific subject areas. Continuous training and development opportunities will be provided to keep the team updated on best practices and emerging trends.',
      'An advisory board of experts in relevant fields may be consulted to enhance the accuracy and credibility of the fact-checking process.',
    ],
  },
  {
    id: 'independence',
    icon: 'shield-outline',
    title: 'Independence',
    points: [
      'The ClarityDesk operates independently from outside influences, including political, commercial, or activist interests. The integrity of our fact-checking process is paramount and will not be compromised.',
      'The sources of funding for The ClarityDesk are disclosed on our website to avoid conflicts of interest and maintain trust with our audience.',
    ],
  },
  {
    id: 'ethics',
    icon: 'ribbon-outline',
    title: 'Adherence to Ethical Standards',
    points: [
      'The privacy of individuals is respected in all our fact-checking processes. Personal information is not disclosed without consent unless it is important to the claim being fact-checked.',
      'The ClarityDesk is mindful of the potential impact of its reporting and strives to avoid causing harm to individuals or communities through its fact-checking activities.',
    ],
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────

interface SectionCardProps {
  icon: string;
  title: string;
  points: string[];
  cardBg: string;
  textColor: string;
  mutedColor: string;
}

const SectionCard: React.FC<SectionCardProps> = ({
  icon,
  title,
  points,
  cardBg,
  textColor,
  mutedColor,
}) => (
  <View style={[styles.sectionCard, { backgroundColor: cardBg }]}>
    <View style={styles.sectionHeader}>
      <View style={styles.iconWrap}>
        <Icon name={icon} size={22} color={Colors.accent} />
      </View>
      <Typography variant="h3" color={textColor} style={styles.sectionTitle}>
        {title}
      </Typography>
    </View>
    <View style={styles.pointsList}>
      {points.map((point, i) => (
        <View key={i} style={styles.pointItem}>
          <Icon
            name="checkmark-circle"
            size={18}
            color={Colors.accent}
            style={styles.pointIcon}
          />
          <Typography variant="p" color={mutedColor} style={styles.pointText}>
            {point}
          </Typography>
        </View>
      ))}
    </View>
  </View>
);

// ── Main Component ────────────────────────────────────────────────────────────

export const EditorialPolicyView: React.FC<EditorialPolicyViewProps> = ({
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
            <Icon name="document-text-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.headerTitle}>
              Editorial Policy
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.9)"
              style={styles.headerSubtitle}
            >
              IFCN Code of Principles
            </Typography>
          </View>
        </View>

        <View style={styles.content}>
          {/* ── Intro ── */}
          <View style={styles.introSection}>
            <View
              style={[
                styles.badge,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              <Icon
                name="shield-checkmark-outline"
                size={18}
                color={Colors.accent}
              />
              <Typography
                variant="span"
                color={Colors.accent}
                style={styles.badgeText}
              >
                ClarityDesk Editorial Standards
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.introText}
            >
              The ClarityDesk is committed to maintaining the highest standards
              of accuracy, fairness, and transparency in its fact-checking
              endeavours. In alignment with the International Fact-Checking
              Network (IFCN) Code of Principles, the following editorial policy
              outlines the guiding principles and practices for our
              fact-checking unit.
            </Typography>
          </View>

          {/* ── Policy Sections ── */}
          <View style={styles.sectionsContainer}>
            {POLICY_SECTIONS.map(section => (
              <SectionCard
                key={section.id}
                icon={section.icon}
                title={section.title}
                points={section.points}
                cardBg={colors.background.secondary}
                textColor={colors.text.primary}
                mutedColor={colors.text.muted}
              />
            ))}
          </View>

          {/* ── Closing Statement ── */}
          <View
            style={[
              styles.closingCard,
              { backgroundColor: colors.background.secondary },
            ]}
          >
            <Icon
              name="information-circle-outline"
              size={24}
              color={Colors.accent}
            />
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.closingText}
            >
              Through its editorial policy, The ClarityDesk builds trust with
              its audience, upholds journalistic integrity, and contributes to
              the broader landscape of fact-checking as a tool for informed
              public discourse. This policy is regularly reviewed and updated to
              ensure compliance with the IFCN Code of Principles and to meet the
              evolving needs of our readership.
            </Typography>
          </View>

          {/* ── CTA ── */}
          <TouchableOpacity
            style={[styles.ctaCard, { backgroundColor: Colors.accent }]}
            onPress={handleContactPress}
            activeOpacity={0.85}
          >
            <Icon name="mail-outline" size={32} color="#fff" />
            <Typography variant="h3" color="#fff" style={styles.ctaTitle}>
              Questions About Our Policy?
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.85)"
              style={styles.ctaSubtitle}
            >
              Reach out to our editorial team for any questions or feedback.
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

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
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
  content: {
    paddingVertical: 24,
  },
  introSection: {
    paddingHorizontal: H_PAD,
    marginBottom: 24,
    gap: 16,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  introText: {
    lineHeight: 24,
  },
  sectionsContainer: {
    paddingHorizontal: H_PAD,
    gap: 16,
    marginBottom: 24,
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.accent}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    flex: 1,
  },
  pointsList: {
    gap: 12,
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
  closingCard: {
    marginHorizontal: H_PAD,
    borderRadius: 12,
    padding: 20,
    gap: 12,
    alignItems: 'flex-start',
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  closingText: {
    lineHeight: 24,
  },
  ctaCard: {
    marginHorizontal: H_PAD,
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
