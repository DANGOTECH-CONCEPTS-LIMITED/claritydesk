/**
 * Ownership & Funding Information View Component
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

interface OwnershipFundingViewProps {
  onBack: () => void;
  onNavigateToContact?: () => void;
}

const GOVERNANCE_TEAM = [
  'Emmanuel Bida Thomas – Project Director & Chief Editor',
  'Jibi Moses Korsuk – Project Manager & Managing Editor',
];

const SUPPORT_AREAS = [
  'Human Resources (Project Staff and Contributors)',
  'Technological empowerment through digital tools subscriptions',
  'Technological empowerment through equipment purchases',
];

export const OwnershipFundingView: React.FC<OwnershipFundingViewProps> = ({
  onBack,
  onNavigateToContact,
}) => {
  const { colors } = useTheme();

  const handleDonatePress = () => {
    if (onNavigateToContact) {
      onNavigateToContact();
      return;
    }

    Linking.openURL('mailto:editor@claritydesk.org');
  };

  return (
    <View
      style={[styles.screen, { backgroundColor: colors.background.primary }]}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.headerContainer}>
          <View style={styles.bgCircleLeft} />
          <View style={styles.bgCircleRight} />
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Icon name="business-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.headerTitle}>
              Ownership & Funding Information
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.9)"
              style={styles.headerSubtitle}
            >
              Transparency · Governance · Independence
            </Typography>
          </View>
        </View>

        <View style={styles.content}>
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
                Commitment to Transparency
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.introText}
            >
              The ClarityDesk is committed to transparency in our ownership
              structure and funding sources.
            </Typography>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.introBody}
            >
              The ClarityDesk is a project of the Excellence Foundation for
              South Sudan (EFSS), a national nongovernmental organisation
              registered by the South Sudan Relief and Rehabilitation Commission
              (RRC) with Registration Number 3,852. Launched on 1 June 2025, The
              ClarityDesk has since been expanding every day to become one of
              the most leading, credible and reliable media integrity projects
              in South Sudan.
            </Typography>
          </View>

          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.background.secondary },
            ]}
          >
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon name="people-outline" size={22} color={Colors.accent} />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                Governance
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.sectionIntro}
            >
              The project is managed by the following key staff:
            </Typography>
            {GOVERNANCE_TEAM.map(member => (
              <View key={member} style={styles.bulletItem}>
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
                  {member}
                </Typography>
              </View>
            ))}
          </View>

          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.background.secondary },
            ]}
          >
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon name="cash-outline" size={22} color={Colors.accent} />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                Funding
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.sectionBody}
            >
              The ClarityDesk project received its first funding from
              Africtivistes through the Election Civic Tech Fund within the
              AHEAD Africa and Digitalise Youth projects, led by the Digital
              Democracy Initiative. Before that funding, as a start-up, we
              covered our expenses with individual financial contributions from
              our founding members, Emmanuel Bida and Jibi Moses, to purchase
              the domain and medium membership.
            </Typography>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.sectionBody}
            >
              We do not take any payouts or deals from any entities or
              individuals to write favourable material about them. We put
              quality independent journalism at the service of our audience.
              With specialised editors and a network of contributors, we debunk
              bad information to promote a healthy information ecosystem in
              South Sudan.
            </Typography>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.sectionBody}
            >
              As The ClarityDesk project grows into a bigger media integrity
              brand, the founders may no longer be able to meet the financial
              requirements of a bigger project.
            </Typography>
          </View>

          <View
            style={[
              styles.supportCard,
              { backgroundColor: `${Colors.accent}12` },
            ]}
          >
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon name="heart-outline" size={22} color={Colors.accent} />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                Why Support Matters
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.sectionBody}
            >
              The ClarityDesk is humbly asking donations from our audience,
              well-wishers and friends of the truth. The support will enhance
              our capacity to build on our existing online content dissemination
              channels to increase their ability to collect, edit and distribute
              quality content on fact-checking, information verification,
              solutions, and data journalism.
            </Typography>
            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.sectionIntro}
            >
              The proposed project capacity development for The ClarityDesk will
              enhance its effectiveness in these two areas:
            </Typography>
            {SUPPORT_AREAS.map(item => (
              <View key={item} style={styles.bulletItem}>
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

          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.background.secondary },
            ]}
          >
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon name="compass-outline" size={22} color={Colors.accent} />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                Editorial Independence
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.sectionBody}
            >
              The support will enable us to provide non-biased, factual and
              informative content that does not lean to any partisan side. This
              will ensure that we maintain a degree of independence and present
              all sides to the issues without creating an impression of undue
              influence from any entities or individuals.
            </Typography>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleDonatePress}
            style={[
              styles.contactCard,
              { backgroundColor: colors.background.secondary },
            ]}
          >
            <Icon name="mail-outline" size={24} color={Colors.accent} />
            <View style={styles.contactCopy}>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.contactTitle}
              >
                Donate or Reach Out
              </Typography>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={styles.contactText}
              >
                If you wish to donate to The ClarityDesk, contact us via
                editor@claritydesk.org
              </Typography>
            </View>
          </TouchableOpacity>

          <Footer />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerContainer: {
    backgroundColor: Colors.primary,
    paddingTop: 18,
    paddingBottom: 28,
    overflow: 'hidden',
  },
  bgCircleLeft: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: -60,
    left: -40,
  },
  bgCircleRight: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -40,
    right: -20,
  },
  headerContent: {
    paddingHorizontal: H_PAD,
    alignItems: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    textAlign: 'center',
    marginTop: 14,
    marginBottom: 8,
    lineHeight: 34,
  },
  headerSubtitle: {
    textAlign: 'center',
  },
  content: {
    padding: H_PAD,
    gap: 16,
  },
  introSection: {
    paddingTop: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  introText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    lineHeight: 24,
  },
  introBody: {
    lineHeight: 22,
  },
  sectionCard: {
    borderRadius: 16,
    padding: 18,
  },
  supportCard: {
    borderRadius: 16,
    padding: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${Colors.accent}18`,
  },
  sectionTitle: {
    flex: 1,
    fontSize: 18,
  },
  sectionIntro: {
    marginBottom: 10,
    lineHeight: 22,
  },
  sectionBody: {
    lineHeight: 22,
    marginBottom: 10,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  bulletIcon: {
    marginTop: 2,
    marginRight: 10,
  },
  bulletText: {
    flex: 1,
    lineHeight: 22,
  },
  contactCard: {
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  contactCopy: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 18,
    marginBottom: 6,
  },
  contactText: {
    lineHeight: 22,
  },
});
