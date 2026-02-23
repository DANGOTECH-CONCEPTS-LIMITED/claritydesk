/**
 * New About View Component
 * Native mobile about page with GraphQL data
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { Footer } from '../components/Footer';
import { useTheme } from '../utils/ThemeContext';
import { Colors } from '../utils/colors';
import { fetchAboutPage } from '../services/GraphQLService';
import type { AboutPageData } from '../types';

const HORIZONTAL_PADDING = 16;
const { width } = Dimensions.get('window');

interface AboutViewNewProps {
  onBack: () => void;
  onNavigateToContact?: () => void;
}

export const AboutViewNew: React.FC<AboutViewNewProps> = ({ onBack, onNavigateToContact }) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [aboutData, setAboutData] = useState<AboutPageData | null>(null);

  useEffect(() => {
    // Optional: Load additional data from GraphQL if needed
    loadAboutData();
  }, []);

  const loadAboutData = async () => {
    try {
      const response = await fetchAboutPage();
      if (response?.pageBy) {
        setAboutData(response.pageBy);
      }
    } catch (error) {
      console.error('Failed to load about data:', error);
      // Continue showing hardcoded content even if GraphQL fails
    }
  };

  const stripHtml = (html: string) => {
    return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  };

  const handleContactUs = () => {
    if (onNavigateToContact) {
      onNavigateToContact();
    }
  };

  return (
    <View style={[styles.screenBg, { backgroundColor: colors.background.primary }]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.bgCircleLeft} />
          <View style={styles.bgCircleRight} />
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Icon name="information-circle-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.title}>
              {aboutData?.title || 'About Us'}
            </Typography>
            <Typography variant="p" color="rgba(255, 255, 255, 0.9)" style={styles.subtitle}>
              Building a more informed South Sudan
            </Typography>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* About Description */}
          <View style={styles.section}>
            <Typography variant="h2" color={colors.text.primary} style={styles.sectionTitle}>
              About The ClarityDesk
            </Typography>
            <Typography variant="p" color={colors.text.primary} style={styles.description}>
              The ClarityDesk is a fast-growing media integrity project headquartered in Juba, South Sudan, established on the 1st of June 2025 to offer trustworthy, insightful, and solution-oriented stories that not only verify facts but also present constructive responses to societal challenges through solutions and data journalism.
            </Typography>
            <Typography variant="p" color={colors.text.primary} style={styles.description}>
              The ClarityDesk integrates fact-checking, solutions journalism, and data journalism under the management of the Excellence Foundation for South Sudan (EFSS), a registered national nongovernmental organisation (NNGO).
            </Typography>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
              <Icon name="calendar-outline" size={32} color={Colors.accent} />
              <Typography variant="h2" color={colors.text.primary} style={styles.statValue}>
                2025
              </Typography>
              <Typography variant="span" color={colors.text.muted}>
                Established
              </Typography>
            </View>

            <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
              <Icon name="people-outline" size={32} color={Colors.accent} />
              <Typography variant="h2" color={colors.text.primary} style={styles.statValue}>
                10+
              </Typography>
              <Typography variant="span" color={colors.text.muted}>
                Staff
              </Typography>
            </View>
          </View>

          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
              <Icon name="school-outline" size={32} color={Colors.accent} />
              <Typography variant="h2" color={colors.text.primary} style={styles.statValue}>
                100+
              </Typography>
              <Typography variant="span" color={colors.text.muted}>
                Trainees
              </Typography>
            </View>

            <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
              <Icon name="newspaper-outline" size={32} color={Colors.accent} />
              <Typography variant="h2" color={colors.text.primary} style={styles.statValue}>
                200+
              </Typography>
              <Typography variant="span" color={colors.text.muted}>
                Articles
              </Typography>
            </View>
          </View>

          {/* Mission & Vision Cards */}
          <View style={styles.cardsContainer}>
            <View style={[styles.card, { backgroundColor: colors.background.secondary }]}>
              <View style={styles.cardHeader}>
                <Icon name="bulb-outline" size={32} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.cardTitle}>
                  Our Mission
                </Typography>
              </View>
              <Typography variant="p" color={colors.text.primary} style={styles.cardText}>
                Our mission is to provide timely and accurate media integrity services, ensuring that the public has access to verified information, thereby combating the information disorder and enhancing informed decision-making in South Sudan and beyond.
              </Typography>
            </View>

            <View style={[styles.card, { backgroundColor: colors.background.secondary }]}>
              <View style={styles.cardHeader}>
                <Icon name="eye-outline" size={32} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.cardTitle}>
                  Our Vision
                </Typography>
              </View>
              <Typography variant="p" color={colors.text.primary} style={styles.cardText}>
                To be the leading authority in media integrity, fostering a well-informed society where truth prevails over misinformation.
              </Typography>
            </View>
          </View>

          {/* Problem Statement */}
          <View style={styles.section}>
            <Typography variant="h2" color={colors.text.primary} style={styles.sectionTitle}>
              Problem Statement
            </Typography>
            <Typography variant="p" color={colors.text.primary} style={styles.description}>
              In South Sudan, misinformation spreads rapidly, especially on social media, leading to confusion, polarisation, and distrust. While issues like poverty, corruption, and conflict are frequently reported, there is little focus on solutions or success stories that can drive positive change.
            </Typography>
            <Typography variant="p" color={colors.text.primary} style={styles.description}>
              There is a lack of accessible, reliable data to inform the public and policymakers on important national issues, making it hard to make informed decisions.
            </Typography>
          </View>

          {/* What We Do */}
          <View style={styles.section}>
            <Typography variant="h2" color={colors.text.primary} style={styles.sectionTitle}>
              Our Services
            </Typography>
            <Typography variant="p" color={colors.text.primary} style={styles.description}>
              At The ClarityDesk, we encourage readers to submit claims for fact-checking through our social media handles (https://linktr.ee/theclaritydesk) or email hi@claritydesk.org, ensuring they provide relevant details about the claim.
            </Typography>
            <Typography variant="p" color={colors.text.primary} style={styles.description}>
              We focus on verifying public statements, statistical data, and misleading social media claims, while we do not fact-check personal opinions, speculative statements, rumors, or issues beyond our expertise. After submission, users will receive acknowledgement and updates on the outcome of their claims within 72 hours, fostering community engagement and transparency in our fact-checking process.
            </Typography>
            <View style={styles.servicesList}>
              <View style={styles.serviceItem}>
                <Icon name="checkmark-circle" size={28} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.serviceTitle}>
                  Fact-checking and Verification
                </Typography>
              </View>

              <View style={styles.serviceItem}>
                <Icon name="newspaper-outline" size={28} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.serviceTitle}>
                  Solutions Journalism
                </Typography>
              </View>

              <View style={styles.serviceItem}>
                <Icon name="stats-chart-outline" size={28} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.serviceTitle}>
                  Data Journalism
                </Typography>
              </View>

              <View style={styles.serviceItem}>
                <Icon name="tv-outline" size={28} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.serviceTitle}>
                  Digital Media Monitoring
                </Typography>
              </View>

              <View style={styles.serviceItem}>
                <Icon name="school-outline" size={28} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.serviceTitle}>
                  Media Mentorship and Training
                </Typography>
              </View>

              <View style={styles.serviceItem}>
                <Icon name="document-text-outline" size={28} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.serviceTitle}>
                  Policy, Research, and Advisory Support
                </Typography>
              </View>
            </View>
          </View>

          {/* CTA Section */}
          <View style={[styles.ctaSection, { backgroundColor: Colors.accent }]}>
            
            <Typography variant="h3" color="#fff" style={styles.ctaTitle}>
              Want to Submit a Claim?
            </Typography>
           
            <TouchableOpacity style={styles.ctaButton} onPress={handleContactUs}>
              <Icon name="mail-outline" size={20} color={Colors.accent} />
              <Typography variant="p" color={Colors.accent} style={styles.ctaButtonText}>
                Contact Us
              </Typography>
            </TouchableOpacity>
          </View>

          {/* Project Objectives */}
          <View style={styles.section}>
            <Typography variant="h2" color={colors.text.primary} style={styles.sectionTitle}>
              Project Objectives
            </Typography>
            <View style={styles.objectivesList}>
              <View style={styles.objectiveItem}>
                <Icon name="checkmark-circle" size={20} color={Colors.accent} />
                <Typography variant="p" color={colors.text.primary} style={styles.objectiveText}>
                  Regularly track and evaluate news stories, social media claims, and public statements for accuracy.
                </Typography>
              </View>
              <View style={styles.objectiveItem}>
                <Icon name="checkmark-circle" size={20} color={Colors.accent} />
                <Typography variant="p" color={colors.text.primary} style={styles.objectiveText}>
                  Develop educational programs to raise awareness about misinformation and promote critical thinking skills.
                </Typography>
              </View>
              <View style={styles.objectiveItem}>
                <Icon name="checkmark-circle" size={20} color={Colors.accent} />
                <Typography variant="p" color={colors.text.primary} style={styles.objectiveText}>
                  Create a user-friendly platform where individuals can easily access fact-checked information and engage with the organisation.
                </Typography>
              </View>
              <View style={styles.objectiveItem}>
                <Icon name="checkmark-circle" size={20} color={Colors.accent} />
                <Typography variant="p" color={colors.text.primary} style={styles.objectiveText}>
                  Expand citizens' skills to participate in the fact-checking process, encouraging them to spot, investigate misinformation and seek clarification on claims.
                </Typography>
              </View>
              <View style={styles.objectiveItem}>
                <Icon name="checkmark-circle" size={20} color={Colors.accent} />
                <Typography variant="p" color={colors.text.primary} style={styles.objectiveText}>
                  Create a digital outlet for solutions journalism and data-driven reporting to present complex information in accessible formats, enhancing public understanding of critical issues.
                </Typography>
              </View>
            </View>
          </View>
        </View>

        <Footer />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screenBg: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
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
  title: {
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 16,
  },
  content: {
    paddingVertical: 24,
  },
  cardsContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: 16,
    marginBottom: 24,
  },
  card: {
    padding: 20,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  cardTitle: {
    flex: 1,
  },
  cardText: {
    lineHeight: 22,
  },
  section: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  description: {
    lineHeight: 24,
    marginBottom: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: 16,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statValue: {
    marginTop: 8,
    marginBottom: 4,
  },
  servicesList: {
    gap: 16,
    marginTop: 8,
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  serviceTitle: {
    flex: 1,
    fontSize: 17,
  },
  objectivesList: {
    gap: 16,
  },
  objectiveItem: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  objectiveText: {
    flex: 1,
    lineHeight: 22,
  },
  ctaSection: {
    marginHorizontal: HORIZONTAL_PADDING,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  ctaTitle: {
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  ctaText: {
    textAlign: 'center',
    marginBottom: 20,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 8,
  },
  ctaButtonText: {
    fontSize: 15,
  },
});
