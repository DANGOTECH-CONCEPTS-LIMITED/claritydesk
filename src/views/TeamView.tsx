/**
 * Team View Component
 * Fully static native page — no network dependency
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Image,
  ImageSourcePropType,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { Footer } from '../components/Footer';
import { useTheme } from '../utils/ThemeContext';
import { Colors } from '../utils/colors';

const HORIZONTAL_PADDING = 16;

interface TeamViewProps {
  onBack: () => void;
  onNavigateToContact?: () => void;
}

// ── Data ─────────────────────────────────────────────────────────────────────

const TEAM_MEMBERS: {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  image: ImageSourcePropType | null;
}[] = [
  {
    id: 'emmanuel',
    name: 'Emmanuel Bida Thomas',
    role: 'Project Director | Chief Editor',
    initials: 'ET',
    color: '#4EC3D6',
    image: require('../../assets/team/emmanuel.jpg'),
  },
  {
    id: 'jibi',
    name: 'Jibi Moses Daniel',
    role: 'Project Manager | Managing Editor',
    initials: 'JD',
    color: '#22C55E',
    image: require('../../assets/team/jibi.png'),
  },
  {
    id: 'martin',
    name: 'Martin Mawut Uchalla',
    role: 'Digital Editor | Social Media Manager',
    initials: 'MU',
    color: '#F97316',
    image: require('../../assets/team/martin.jpg'),
  },
  {
    id: 'gabriel',
    name: 'Gabriel Garang Garang',
    role: 'Fact-checker | Media Monitor',
    initials: 'GG',
    color: '#A855F7',
    image: require('../../assets/team/gabriel.png'),
  },
  {
    id: 'joseph',
    name: 'Joseph Henry',
    role: 'Fact-checker | Trainer',
    initials: 'JH',
    color: '#0EA5E9',
    image: require('../../assets/team/joseph.png'),
  },
];

const TEAM_ROLES = [
  {
    id: 'chief-editor',
    icon: 'newspaper-outline',
    title: 'Chief Editor',
    description:
      'Responsible for overseeing the entire editorial vision, ensuring alignment with the mission of fact-checking and solutions journalism. The Chief Editor also manages the team, sets deadlines, and maintains quality standards.',
  },
  {
    id: 'managing-editor',
    icon: 'git-branch-outline',
    title: 'Managing Editor',
    description:
      'This role focuses on the day-to-day operations of the editorial team. The Managing Editor coordinates workflows, manages schedules, and ensures that projects are on track. They serve as a key liaison between the Editor-in-Chief and the rest of the team.',
  },
  {
    id: 'digital-editor',
    icon: 'phone-portrait-outline',
    title: 'Digital Editor (Social Media Manager)',
    description:
      'Responsible for managing the online presence of The ClarityDesk, including social media strategy, website content, and audience engagement. This role is for promoting articles and interacting with readers.',
  },
  {
    id: 'editorial-assistant',
    icon: 'document-text-outline',
    title: 'Editorial Assistant',
    description:
      'The Editorial Assistant will support the team with administrative tasks, including scheduling, research assistance, and general coordination of editorial processes. This role helps the team focus more on content creation.',
  },
  {
    id: 'fact-checker',
    icon: 'checkmark-circle-outline',
    title: 'Fact-checker',
    description:
      'This role involves verifying facts in articles and ensuring the accuracy of information before publication. The Fact-Checker will collaborate closely with writers and researchers to maintain integrity in reporting.',
  },
  {
    id: 'solutions-journalist',
    icon: 'bulb-outline',
    title: 'Solutions Journalist',
    description:
      'This journalist will focus on identifying and reporting on effective solutions to social issues. They will investigate various case studies and highlight successful interventions, ensuring that the content is both engaging and informative.',
  },
  {
    id: 'data-journalist',
    icon: 'bar-chart-outline',
    title: 'Data Journalist (Data Analyst)',
    description:
      'This role will specialize in analyzing data sets and presenting findings in a clear, compelling manner. The Data Journalist will collaborate with both fact-checkers and solutions journalists to provide a strong evidence base for stories.',
  },
  {
    id: 'visual-storyteller',
    icon: 'color-palette-outline',
    title: 'Visual Storyteller (Graphics Designer)',
    description:
      'This person will create visual content to complement articles, such as infographics, charts, and illustrations.',
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────

interface MemberCardProps {
  name: string;
  role: string;
  initials: string;
  color: string;
  image: ImageSourcePropType | null;
  cardBg: string;
  textColor: string;
  mutedColor: string;
}

const MemberCard: React.FC<MemberCardProps> = ({
  name,
  role,
  initials,
  color,
  image,
  cardBg,
  textColor,
  mutedColor,
}) => (
  <View style={[styles.memberCard, { backgroundColor: cardBg }]}>
    {image ? (
      <Image source={image} style={styles.memberPhoto} resizeMode="cover" />
    ) : (
      <View style={[styles.memberAvatar, { backgroundColor: `${color}22` }]}>
        <Typography variant="h2" color={color} style={styles.memberInitials}>
          {initials}
        </Typography>
      </View>
    )}
    <View style={styles.memberInfo}>
      <Typography variant="h3" color={textColor} style={styles.memberName}>
        {name}
      </Typography>
      <Typography variant="span" color={color} style={styles.memberRole}>
        {role}
      </Typography>
    </View>
  </View>
);

interface RoleCardProps {
  icon: string;
  title: string;
  description: string;
  cardBg: string;
  textColor: string;
  mutedColor: string;
}

const RoleCard: React.FC<RoleCardProps> = ({
  icon,
  title,
  description,
  cardBg,
  textColor,
  mutedColor,
}) => (
  <View style={[styles.roleCard, { backgroundColor: cardBg }]}>
    <View style={styles.roleCardHeader}>
      <View style={styles.roleIconWrap}>
        <Icon name={icon} size={22} color={Colors.accent} />
      </View>
      <Typography variant="h3" color={textColor} style={styles.roleCardTitle}>
        {title}
      </Typography>
    </View>
    <Typography variant="p" color={mutedColor} style={styles.roleDescription}>
      {description}
    </Typography>
  </View>
);

// ── Main Component ────────────────────────────────────────────────────────────

export const TeamView: React.FC<TeamViewProps> = ({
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
            <Icon name="people-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.headerTitle}>
              Our Team
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.9)"
              style={styles.headerSubtitle}
            >
              The ClarityDesk Team Structure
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
                name="information-circle-outline"
                size={18}
                color={Colors.accent}
              />
              <Typography
                variant="span"
                color={Colors.accent}
                style={styles.badgeText}
              >
                LEARN MORE
              </Typography>
            </View>
            <Typography
              variant="p"
              color={colors.text.primary}
              style={styles.introText}
            >
              Our team structure allows for a balanced approach to fact-checking
              and solutions journalism while integrating data journalism. Each
              role is designed to contribute to a collaborative environment,
              ensuring that The ClarityDesk can produce high-quality, accurate,
              and engaging content that resonates with its audience.
            </Typography>
          </View>

          {/* ── Team Members ── */}
          <View style={styles.sectionHeader}>
            <Icon name="people" size={22} color={Colors.accent} />
            <Typography
              variant="h2"
              color={colors.text.primary}
              style={styles.sectionTitle}
            >
              Team Members
            </Typography>
          </View>
          <View style={styles.membersContainer}>
            {TEAM_MEMBERS.map(member => (
              <MemberCard
                key={member.id}
                name={member.name}
                role={member.role}
                initials={member.initials}
                color={member.color}
                image={member.image}
                cardBg={colors.background.secondary}
                textColor={colors.text.primary}
                mutedColor={colors.text.muted}
              />
            ))}
          </View>

          {/* ── Team Roles ── */}
          <View style={[styles.sectionHeader, { marginTop: 8 }]}>
            <Icon name="briefcase-outline" size={22} color={Colors.accent} />
            <Typography
              variant="h2"
              color={colors.text.primary}
              style={styles.sectionTitle}
            >
              Team Roles
            </Typography>
          </View>
          <View style={styles.rolesContainer}>
            {TEAM_ROLES.map(role => (
              <RoleCard
                key={role.id}
                icon={role.icon}
                title={role.title}
                description={role.description}
                cardBg={colors.background.secondary}
                textColor={colors.text.primary}
                mutedColor={colors.text.muted}
              />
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
              Join Our Team
            </Typography>
            <Typography
              variant="p"
              color="rgba(255,255,255,0.85)"
              style={styles.ctaSubtitle}
            >
              Interested in contributing to fact-checking and solutions
              journalism? Reach out to us.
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
    marginBottom: 28,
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
  // Section headings
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  sectionTitle: {
    flex: 1,
  },
  // Members
  membersContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: 12,
    marginBottom: 32,
  },
  memberCard: {
    borderRadius: 12,
    padding: 20,
    flexDirection: 'column',
    alignItems: 'center',
    gap: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  memberPhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  memberAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberInitials: {
    fontSize: 28,
    fontWeight: '700',
  },
  memberInfo: {
    alignItems: 'center',
    gap: 4,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  memberRole: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  // Roles
  rolesContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: 16,
    marginBottom: 32,
  },
  roleCard: {
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  roleCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  roleIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.accent}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleCardTitle: {
    flex: 1,
  },
  roleDescription: {
    lineHeight: 22,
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
