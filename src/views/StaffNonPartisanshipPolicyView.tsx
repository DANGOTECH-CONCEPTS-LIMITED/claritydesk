/**
 * Staff Non-Partisanship Policy View Component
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

interface StaffNonPartisanshipPolicyViewProps {
  onBack: () => void;
  onNavigateToContact?: () => void;
}

// ── Data ─────────────────────────────────────────────────────────────────────

const POLICY_PILLARS = [
  {
    id: 'neutrality',
    icon: 'scale-outline',
    title: 'Neutrality in the Workplace',
    body: 'All staff members are expected to approach their work with neutrality, avoiding any affiliations or expressions of support for political parties, candidates, or ideological movements that could compromise the integrity of our reporting.',
  },
  {
    id: 'separation',
    icon: 'person-outline',
    title: 'Personal vs. Professional Separation',
    body: 'Staff members must maintain a clear separation between their personal beliefs and their professional responsibilities, particularly when researching and writing fact checks. This includes refraining from engaging in political discourse on social media or public forums that may undermine the perception of our independence.',
  },
  {
    id: 'evidence',
    icon: 'search-outline',
    title: 'Evidence-Based Evaluation',
    body: 'To foster a culture of fairness, all claims will be evaluated based solely on verifiable evidence and credible sources, ensuring that our conclusions are grounded in facts rather than personal opinions or political agendas.',
  },
  {
    id: 'trust',
    icon: 'shield-checkmark-outline',
    title: 'Building Public Trust',
    body: 'This commitment to non-partisanship helps us build trust with our audience and reinforces The ClarityDesk\u2019s mission to provide unbiased and reliable fact-checking.',
  },
];

// ── Main Component ────────────────────────────────────────────────────────────

export const StaffNonPartisanshipPolicyView: React.FC<
  StaffNonPartisanshipPolicyViewProps
> = ({ onBack, onNavigateToContact }) => {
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
            <Icon name="people-circle-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.headerTitle}>
              Staff Non-Partisanship Policy
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.9)"
              style={styles.headerSubtitle}
            >
              Objectivity · Impartiality · Independence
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
                ClarityDesk Staff Standards
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.introText}
            >
              At The ClarityDesk, we uphold a strict non-partisanship policy to
              ensure that our fact-checking efforts remain objective, impartial,
              and free from political bias.
            </Typography>
          </View>

          {/* ── Policy Pillars ── */}
          <View style={styles.pillarsContainer}>
            {POLICY_PILLARS.map((pillar, index) => (
              <View
                key={pillar.id}
                style={[
                  styles.pillarCard,
                  { backgroundColor: colors.background.secondary },
                ]}
              >
                <View style={styles.pillarHeader}>
                  <View style={styles.pillarNumber}>
                    <Typography
                      variant="span"
                      color={Colors.accent}
                      style={styles.pillarNumberText}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </Typography>
                  </View>
                  <View style={styles.iconWrap}>
                    <Icon name={pillar.icon} size={22} color={Colors.accent} />
                  </View>
                  <Typography
                    variant="h3"
                    color={colors.text.primary}
                    style={styles.pillarTitle}
                  >
                    {pillar.title}
                  </Typography>
                </View>
                <Typography
                  variant="p"
                  color={colors.text.muted}
                  style={styles.pillarBody}
                >
                  {pillar.body}
                </Typography>
              </View>
            ))}
          </View>

          {/* ── Key Expectations Banner ── */}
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
                Key Expectations
              </Typography>
            </View>
            {[
              'Avoid affiliations with political parties or ideological movements',
              'Separate personal beliefs from professional responsibilities',
              'Refrain from political discourse on social media or public forums',
              'Base all fact-check conclusions solely on verifiable evidence',
            ].map((item, i) => (
              <View key={i} style={styles.expectationItem}>
                <Icon
                  name="checkmark-circle"
                  size={18}
                  color={Colors.accent}
                  style={styles.expectationIcon}
                />
                <Typography
                  variant="p"
                  color={colors.text.primary}
                  style={styles.expectationText}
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
              Questions About This Policy?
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
  pillarsContainer: {
    paddingHorizontal: H_PAD,
    gap: 16,
    marginBottom: 24,
  },
  pillarCard: {
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  pillarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  pillarNumber: {
    minWidth: 28,
  },
  pillarNumberText: {
    fontSize: 13,
    fontWeight: '700',
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: `${Colors.accent}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarTitle: {
    flex: 1,
  },
  pillarBody: {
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
  expectationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  expectationIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  expectationText: {
    flex: 1,
    lineHeight: 22,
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
