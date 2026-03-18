/**
 * Corrections Policy View Component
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

interface CorrectionsPolicyViewProps {
  onBack: () => void;
  onNavigateToContact?: () => void;
}

// ── Data ─────────────────────────────────────────────────────────────────────

const WHEN_CORRECTIONS = [
  'A factual error is identified in a published article, fact-check, or analysis',
  'New, credible evidence emerges that materially affects a conclusion',
  'A source is misquoted, misattributed, or inaccurately described',
  'Context has been omitted in a way that significantly alters meaning',
  'An editorial judgment is shown to be inconsistent with available evidence',
];

const REVIEW_STEPS = [
  {
    id: 'assessment',
    icon: 'eye-outline',
    title: 'Initial Assessment',
    body: 'The editorial team reviews the request and assesses whether a potential error exists.',
  },
  {
    id: 'verification',
    icon: 'search-outline',
    title: 'Verification',
    body: 'The original verification process is revisited, and additional credible sources are consulted where necessary.',
  },
  {
    id: 'decision',
    icon: 'checkmark-done-outline',
    title: 'Editorial Decision',
    body: 'The ClarityDesk may decide to issue a correction, publish an update with new context, maintain the original content with an explanation, or reject the request if it is unsupported by evidence.',
  },
];

const HOW_PUBLISHED = [
  'The original article remains publicly accessible',
  'A clearly labelled correction notice is added at the top or bottom of the article',
  'The notice explains what was corrected, why, and the date of the correction',
  'If a conclusion or verdict changes, this is explicitly stated and justified',
];

const IFCN_ITEMS = [
  'Openness to correction requests',
  'Transparent and documented correction procedures',
  'Clear labelling of corrections and updates',
  'Protection of sources and contributors',
  'Editorial independence and accountability',
];

// ── Main Component ────────────────────────────────────────────────────────────

export const CorrectionsPolicyView: React.FC<CorrectionsPolicyViewProps> = ({
  onBack,
  onNavigateToContact,
}) => {
  const { colors } = useTheme();

  const handleEmailPress = () => {
    Linking.openURL('mailto:editor@claritydesk.org');
  };

  const handleContactPress = () => {
    if (onNavigateToContact) {
      onNavigateToContact();
    } else {
      Linking.openURL('mailto:editor@claritydesk.org');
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
            <Icon name="create-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.headerTitle}>
              Corrections Policy
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.9)"
              style={styles.headerSubtitle}
            >
              Accuracy · Transparency · Accountability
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
              <Icon name="ribbon-outline" size={18} color={Colors.accent} />
              <Typography
                variant="span"
                color={Colors.accent}
                style={styles.badgeText}
              >
                Our Commitment to Accuracy
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.introText}
            >
              The ClarityDesk is committed to accuracy, fairness, transparency,
              and accountability in all our fact-checking and media monitoring
              work. Despite rigorous editorial and verification processes,
              errors may occasionally occur. When they do, we correct them
              promptly, clearly, and transparently, in line with the
              International Fact-Checking Network (IFCN) Code of Principles.
            </Typography>
          </View>

          {/* ── When Corrections Are Made ── */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon
                  name="alert-circle-outline"
                  size={22}
                  color={Colors.accent}
                />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                When Corrections Are Made
              </Typography>
            </View>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.cardIntro}
              >
                A correction will be issued when:
              </Typography>
              {WHEN_CORRECTIONS.map((item, i) => (
                <View key={i} style={styles.bulletItem}>
                  <Icon
                    name="checkmark-circle"
                    size={18}
                    color={Colors.accent}
                    style={styles.bulletIcon}
                  />
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.bulletText}
                  >
                    {item}
                  </Typography>
                </View>
              ))}
              <View
                style={[
                  styles.noteBox,
                  { backgroundColor: `${Colors.accent}12` },
                ]}
              >
                <Icon
                  name="information-circle-outline"
                  size={16}
                  color={Colors.accent}
                />
                <Typography
                  variant="span"
                  color={colors.text.muted}
                  style={styles.noteText}
                >
                  Minor edits that do not affect substance (spelling,
                  formatting, or grammar) are corrected without a formal
                  correction notice.
                </Typography>
              </View>
            </View>
          </View>

          {/* ── How to Request ── */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon name="mail-outline" size={22} color={Colors.accent} />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                How to Request a Correction
              </Typography>
            </View>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.cardIntro}
              >
                We welcome correction requests from readers, sources, and the
                public. Requests can be submitted via:
              </Typography>
              <TouchableOpacity
                onPress={handleEmailPress}
                style={[
                  styles.emailRow,
                  { backgroundColor: `${Colors.accent}12` },
                ]}
                activeOpacity={0.7}
              >
                <Icon name="mail" size={18} color={Colors.accent} />
                <Typography
                  variant="p"
                  color={Colors.accent}
                  style={styles.emailText}
                >
                  editor@claritydesk.org
                </Typography>
              </TouchableOpacity>
              <Typography
                variant="span"
                color={colors.text.muted}
                style={styles.subjectLine}
              >
                Subject: Correction Request – [Article Title]
              </Typography>
              <Typography
                variant="p"
                color={colors.text.primary}
                style={StyleSheet.flatten([
                  styles.cardIntro,
                  { marginTop: 12 },
                ])}
              >
                Where possible, please include:
              </Typography>
              {[
                'The specific article or claim in question',
                'The part you believe is incorrect',
                'Supporting evidence or sources',
              ].map((item, i) => (
                <View key={i} style={styles.bulletItem}>
                  <Icon
                    name="chevron-forward-circle"
                    size={18}
                    color={Colors.accent}
                    style={styles.bulletIcon}
                  />
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.bulletText}
                  >
                    {item}
                  </Typography>
                </View>
              ))}
              <Typography
                variant="span"
                color={colors.text.muted}
                style={StyleSheet.flatten([styles.noteText, { marginTop: 8 }])}
              >
                All requests are logged and reviewed by the editorial team.
              </Typography>
            </View>
          </View>

          {/* ── Review Process ── */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon
                  name="git-branch-outline"
                  size={22}
                  color={Colors.accent}
                />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                Review Process
              </Typography>
            </View>
            <View style={styles.stepsContainer}>
              {REVIEW_STEPS.map((step, index) => (
                <View
                  key={step.id}
                  style={[
                    styles.stepCard,
                    { backgroundColor: colors.background.secondary },
                  ]}
                >
                  <View style={styles.stepHeader}>
                    <View style={styles.stepNumber}>
                      <Typography
                        variant="span"
                        color={Colors.accent}
                        style={styles.stepNumberText}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </Typography>
                    </View>
                    <View style={styles.iconWrap}>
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
                </View>
              ))}
            </View>
          </View>

          {/* ── How Corrections Are Published ── */}
          <View
            style={[
              styles.expectationsCard,
              { backgroundColor: `${Colors.accent}12` },
            ]}
          >
            <View style={styles.expectationsHeader}>
              <Icon name="newspaper-outline" size={24} color={Colors.accent} />
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.expectationsTitle}
              >
                How Corrections Are Published
              </Typography>
            </View>
            {HOW_PUBLISHED.map((item, i) => (
              <View key={i} style={styles.bulletItem}>
                <Icon
                  name="checkmark-circle"
                  size={18}
                  color={Colors.accent}
                  style={styles.bulletIcon}
                />
                <Typography
                  variant="p"
                  color={colors.text.primary}
                  style={styles.bulletText}
                >
                  {item}
                </Typography>
              </View>
            ))}
            <View
              style={[
                styles.exampleBox,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              <Typography
                variant="span"
                color={Colors.accent}
                style={styles.exampleLabel}
              >
                Example correction notice:
              </Typography>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.exampleText}
              >
                Correction (12 March 2026): An earlier version of this article
                incorrectly stated that the incident occurred in 2024. The
                correct year is 2023. The article has been updated.
              </Typography>
            </View>
          </View>

          {/* ── Updates & Evolving Information ── */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon name="refresh-outline" size={22} color={Colors.accent} />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                Updates and Evolving Information
              </Typography>
            </View>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              {[
                'Articles may be updated as new verified information becomes available',
                'Updates are labelled as "Update" and timestamped',
                'Earlier conclusions are preserved and contextualised where relevant',
              ].map((item, i) => (
                <View key={i} style={styles.bulletItem}>
                  <Icon
                    name="checkmark-circle"
                    size={18}
                    color={Colors.accent}
                    style={styles.bulletIcon}
                  />
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.bulletText}
                  >
                    {item}
                  </Typography>
                </View>
              ))}
            </View>
          </View>

          {/* ── Independence ── */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon name="shield-outline" size={22} color={Colors.accent} />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                Independence and Non-Partisanship
              </Typography>
            </View>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              <Typography
                variant="p"
                color={colors.text.primary}
                style={styles.introText}
              >
                Corrections and updates are made solely on the basis of evidence
                and editorial judgment. The ClarityDesk does not alter or remove
                content in response to political pressure, intimidation,
                financial incentives, or threats.
              </Typography>
            </View>
          </View>

          {/* ── IFCN Alignment ── */}
          <View
            style={[
              styles.expectationsCard,
              { backgroundColor: `${Colors.accent}12` },
            ]}
          >
            <View style={styles.expectationsHeader}>
              <Icon
                name="checkmark-done-circle-outline"
                size={24}
                color={Colors.accent}
              />
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.expectationsTitle}
              >
                Alignment with IFCN Standards
              </Typography>
            </View>
            {IFCN_ITEMS.map((item, i) => (
              <View key={i} style={styles.bulletItem}>
                <Icon
                  name="checkmark-circle"
                  size={18}
                  color={Colors.accent}
                  style={styles.bulletIcon}
                />
                <Typography
                  variant="p"
                  color={colors.text.primary}
                  style={styles.bulletText}
                >
                  {item}
                </Typography>
              </View>
            ))}
          </View>

          {/* ── CTA ── */}
          <TouchableOpacity
            style={[styles.ctaCard, { backgroundColor: Colors.accent }]}
            onPress={handleContactPress}
            activeOpacity={0.85}
          >
            <Icon name="mail-outline" size={32} color="#fff" />
            <Typography variant="h3" color="#fff" style={styles.ctaTitle}>
              Submit a Correction Request
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.85)"
              style={styles.ctaSubtitle}
            >
              Contact us at editor@claritydesk.org for correction requests,
              privacy concerns, or safety-related issues.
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
  sectionContainer: {
    paddingHorizontal: H_PAD,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    flex: 1,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: `${Colors.accent}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    gap: 10,
  },
  cardIntro: {
    lineHeight: 22,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bulletIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  bulletText: {
    flex: 1,
    lineHeight: 22,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 8,
    padding: 12,
    marginTop: 4,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  emailText: {
    fontWeight: '600',
  },
  subjectLine: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  stepsContainer: {
    gap: 16,
  },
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
  stepNumber: {
    minWidth: 28,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '700',
  },
  stepTitle: {
    flex: 1,
  },
  stepBody: {
    lineHeight: 22,
  },
  expectationsCard: {
    marginHorizontal: H_PAD,
    borderRadius: 12,
    padding: 20,
    gap: 12,
    marginBottom: 24,
  },
  expectationsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  expectationsTitle: {
    flex: 1,
  },
  exampleBox: {
    borderRadius: 8,
    padding: 14,
    gap: 6,
    marginTop: 4,
  },
  exampleLabel: {
    fontWeight: '700',
    fontSize: 13,
  },
  exampleText: {
    lineHeight: 20,
    fontSize: 13,
    fontStyle: 'italic',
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
    lineHeight: 22,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    marginTop: 8,
  },
  ctaButtonText: {
    fontWeight: '700',
  },
});
