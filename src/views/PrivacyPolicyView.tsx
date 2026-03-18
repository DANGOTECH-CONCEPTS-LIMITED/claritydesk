/**
 * Privacy Policy View Component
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

interface PrivacyPolicyViewProps {
  onBack: () => void;
  onNavigateToContact?: () => void;
}

// ── Data ─────────────────────────────────────────────────────────────────────

const INFO_SECTIONS = [
  {
    id: 'personally-identifiable',
    icon: 'person-circle-outline',
    title: 'Personally Identifiable Information',
    body: 'Some services on our site, such as contact forms, questionnaires, polls, event registration, and application forms, may request you to submit personally identifiable information about yourself, such as name, e-mail address, and telephone number, to participate in such activities.',
  },
  {
    id: 'non-personally-identifiable',
    icon: 'analytics-outline',
    title: 'Non-Personally Identifiable Information',
    body: 'We, and our third-party service providers, may collect information that is anonymous or otherwise not intended to personally identify you when you visit our website. Such information may include: network or Internet protocol address and type of browser you are using, the type of operating system you are using, the web pages you have visited, sites visited before and after you visit our site, the type of handheld or mobile device used to view our website, and general location information.',
  },
  {
    id: 'social-networks',
    icon: 'share-social-outline',
    title: 'Information from Social Networks',
    body: 'Through our third-party social media plugins, we may request that you allow our website to gain access to your social media accounts to allow you to access some services within the site, like commenting, sharing articles, and engaging with other users. Such a request will enable such services to have access to certain personally identifiable information and non-personally identifiable information from your social media profile (e.g., name, e-mail address, photo, gender, birthday, location, user files like photos and videos, your list of friends, people you follow and/or who follow you, the posts or the "likes" you make).',
  },
];

const HOW_WE_USE = [
  'Fulfil your requests for our products and services',
  'Respond to your inquiries about our work',
  'Offer you other products or services that may be of interest to you',
  'Communicate with you and notify you when selected for a registered event',
  'Inform you of new products and send notifications',
  'Collect feedback about our products and services',
];

// ── Main Component ────────────────────────────────────────────────────────────

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({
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
            <Icon name="lock-closed-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.headerTitle}>
              Privacy Policy
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.9)"
              style={styles.headerSubtitle}
            >
              Privacy · Transparency · Security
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
                Your Privacy Matters
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.introText}
            >
              Since your privacy is important to us, we provide this privacy
              statement explaining our online activity and the options you have
              on how your information is collected and used on our website and
              other digital channels.
            </Typography>
          </View>

          {/* ── Information We Collect ── */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon name="server-outline" size={22} color={Colors.accent} />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                Information We Collect
              </Typography>
            </View>
            <View style={styles.cardsContainer}>
              {INFO_SECTIONS.map((section, index) => (
                <View
                  key={section.id}
                  style={[
                    styles.card,
                    { backgroundColor: colors.background.secondary },
                  ]}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.cardNumber}>
                      <Typography
                        variant="span"
                        color={Colors.accent}
                        style={styles.cardNumberText}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </Typography>
                    </View>
                    <View style={styles.iconWrap}>
                      <Icon
                        name={section.icon}
                        size={22}
                        color={Colors.accent}
                      />
                    </View>
                    <Typography
                      variant="h3"
                      color={colors.text.primary}
                      style={styles.cardTitle}
                    >
                      {section.title}
                    </Typography>
                  </View>
                  <Typography
                    variant="p"
                    color={colors.text.muted}
                    style={styles.cardBody}
                  >
                    {section.body}
                  </Typography>
                </View>
              ))}
            </View>
          </View>

          {/* ── How We Use Information ── */}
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
                How We Use the Information
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.sectionIntro}
            >
              We may use the information you provide us with to:
            </Typography>
            {HOW_WE_USE.map((item, i) => (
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

          {/* ── Data Security ── */}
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
                Data Security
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
                style={styles.cardBody}
              >
                The ClarityDesk uses a variety of physical and electronic
                security measures to ensure its databases are secure from any
                potential misuse, interference, loss, or unauthorised access or
                disclosure.
              </Typography>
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
                  The ClarityDesk website may, from time to time, contain links
                  to other websites. We are not responsible for the privacy or
                  cybersecurity practices of such other websites.
                </Typography>
              </View>
            </View>
          </View>

          {/* ── Access & Accuracy ── */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon name="key-outline" size={22} color={Colors.accent} />
              </View>
              <Typography
                variant="h3"
                color={colors.text.primary}
                style={styles.sectionTitle}
              >
                Access and Accuracy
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
                style={styles.cardBody}
              >
                All users have the right to access their personal information we
                hold about them. To exercise this right, please contact us
                through social media direct message, WhatsApp tipline, email, or
                our website contact form.
              </Typography>
              <Typography
                variant="p"
                color={colors.text.muted}
                style={StyleSheet.flatten([styles.cardBody, { marginTop: 4 }])}
              >
                You may use these channels to request access to your
                information, submit a complaint concerning your privacy, or
                report information you believe to be inaccurate. Any complaint
                or request will be addressed promptly and within at least 7
                business days.
              </Typography>
            </View>
          </View>

          {/* ── More Information ── */}
          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.background.secondary },
            ]}
          >
            <Icon
              name="chatbubble-ellipses-outline"
              size={28}
              color={Colors.accent}
            />
            <Typography
              variant="h3"
              color={colors.text.primary}
              style={styles.infoTitle}
            >
              Need More Information?
            </Typography>
            <Typography
              variant="p"
              color={colors.text.muted}
              style={styles.infoText}
            >
              If you would like any more information concerning how we handle
              your information, please contact us through social media direct
              message, WhatsApp tipline, email, or our website contact form.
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
              Questions About Your Privacy?
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.85)"
              style={styles.ctaSubtitle}
            >
              Reach out to our team via social media, WhatsApp tipline, email,
              or our website contact form.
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
  sectionIntro: {
    lineHeight: 22,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: `${Colors.accent}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardsContainer: {
    gap: 16,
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardNumber: {
    minWidth: 28,
  },
  cardNumberText: {
    fontSize: 13,
    fontWeight: '700',
  },
  cardTitle: {
    flex: 1,
  },
  cardBody: {
    lineHeight: 22,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 8,
    padding: 12,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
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
  infoCard: {
    marginHorizontal: H_PAD,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    gap: 10,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  infoTitle: {
    textAlign: 'center',
  },
  infoText: {
    textAlign: 'center',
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
