/**
 * New Policies View Component
 * Native mobile policies page with GraphQL data
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { Footer } from '../components/Footer';
import { useTheme } from '../utils/ThemeContext';
import { Colors } from '../utils/colors';
import { fetchPageByUri } from '../services/GraphQLService';

const HORIZONTAL_PADDING = 16;

interface PoliciesViewNewProps {
  onBack: () => void;
}

export const PoliciesViewNew: React.FC<PoliciesViewNewProps> = ({ onBack }) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [pageData, setPageData] = useState<any>(null);

  useEffect(() => {
    loadPoliciesData();
  }, []);

  const loadPoliciesData = async () => {
    setLoading(true);
    try {
      const response = await fetchPageByUri('/policies/');
      if (response?.pageBy) {
        setPageData(response.pageBy);
      }
    } catch (error) {
      console.error('Failed to load policies data:', error);
    } finally {
      setLoading(false);
    }
  };

  const stripHtml = (html: string) => {
    return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Typography variant="p" color={colors.text.primary} style={styles.loadingText}>
          Loading...
        </Typography>
      </View>
    );
  }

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
            <Icon name="document-text-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.title}>
              {pageData?.title || 'Policies'}
            </Typography>
            <Typography variant="p" color="rgba(255, 255, 255, 0.9)" style={styles.subtitle}>
              Our policies and guidelines
            </Typography>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {pageData?.content && (
            <View style={styles.section}>
              <Typography variant="p" color={colors.text.primary} style={styles.description}>
                {stripHtml(pageData.content)}
              </Typography>
            </View>
          )}

          {/* Policy Cards */}
          <View style={styles.policiesContainer}>
            <View style={[styles.policyCard, { backgroundColor: colors.background.secondary }]}>
              <View style={styles.policyHeader}>
                <Icon name="shield-checkmark" size={28} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.policyTitle}>
                  Privacy Policy
                </Typography>
              </View>
              <Typography variant="p" color={colors.text.muted} style={styles.policyDescription}>
                Learn how we collect, use, and protect your personal information.
              </Typography>
              <View style={styles.policySummary}>
                <View style={styles.summaryItem}>
                  <Icon name="checkmark-circle" size={16} color={Colors.accent} />
                  <Typography variant="span" color={colors.text.primary}>
                    We collect minimal data
                  </Typography>
                </View>
                <View style={styles.summaryItem}>
                  <Icon name="checkmark-circle" size={16} color={Colors.accent} />
                  <Typography variant="span" color={colors.text.primary}>
                    No third-party sharing
                  </Typography>
                </View>
                <View style={styles.summaryItem}>
                  <Icon name="checkmark-circle" size={16} color={Colors.accent} />
                  <Typography variant="span" color={colors.text.primary}>
                    Data encryption
                  </Typography>
                </View>
              </View>
            </View>

            <View style={[styles.policyCard, { backgroundColor: colors.background.secondary }]}>
              <View style={styles.policyHeader}>
                <Icon name="document-text" size={28} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.policyTitle}>
                  Terms of Service
                </Typography>
              </View>
              <Typography variant="p" color={colors.text.muted} style={styles.policyDescription}>
                Understand your rights and responsibilities when using ClarityDesk.
              </Typography>
              <View style={styles.policySummary}>
                <View style={styles.summaryItem}>
                  <Icon name="checkmark-circle" size={16} color={Colors.accent} />
                  <Typography variant="span" color={colors.text.primary}>
                    Free to use
                  </Typography>
                </View>
                <View style={styles.summaryItem}>
                  <Icon name="checkmark-circle" size={16} color={Colors.accent} />
                  <Typography variant="span" color={colors.text.primary}>
                    Respect community guidelines
                  </Typography>
                </View>
                <View style={styles.summaryItem}>
                  <Icon name="checkmark-circle" size={16} color={Colors.accent} />
                  <Typography variant="span" color={colors.text.primary}>
                    Content usage rights
                  </Typography>
                </View>
              </View>
            </View>

            <View style={[styles.policyCard, { backgroundColor: colors.background.secondary }]}>
              <View style={styles.policyHeader}>
                <Icon name="information-circle" size={28} color={Colors.accent} />
                <Typography variant="h3" color={colors.text.primary} style={styles.policyTitle}>
                  Editorial Policy
                </Typography>
              </View>
              <Typography variant="p" color={colors.text.muted} style={styles.policyDescription}>
                Our commitment to accuracy, fairness, and transparency in journalism.
              </Typography>
              <View style={styles.policySummary}>
                <View style={styles.summaryItem}>
                  <Icon name="checkmark-circle" size={16} color={Colors.accent} />
                  <Typography variant="span" color={colors.text.primary}>
                    Fact-based reporting
                  </Typography>
                </View>
                <View style={styles.summaryItem}>
                  <Icon name="checkmark-circle" size={16} color={Colors.accent} />
                  <Typography variant="span" color={colors.text.primary}>
                    Independent verification
                  </Typography>
                </View>
                <View style={styles.summaryItem}>
                  <Icon name="checkmark-circle" size={16} color={Colors.accent} />
                  <Typography variant="span" color={colors.text.primary}>
                    Corrections policy
                  </Typography>
                </View>
              </View>
            </View>
          </View>

          {/* Contact Info */}
          <View style={[styles.contactCard, { backgroundColor: Colors.accent }]}>
            <Icon name="mail-outline" size={32} color="#fff" />
            <Typography variant="h3" color="#fff" style={styles.contactTitle}>
              Questions About Our Policies?
            </Typography>
            <Typography variant="p" color="#fff" style={styles.contactText}>
              Contact us at legal@claritydesk.ug for any policy-related inquiries.
            </Typography>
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
  section: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 24,
  },
  description: {
    lineHeight: 24,
  },
  policiesContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: 16,
    marginBottom: 24,
  },
  policyCard: {
    padding: 20,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  policyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  policyTitle: {
    flex: 1,
  },
  policyDescription: {
    marginBottom: 16,
    lineHeight: 20,
  },
  policySummary: {
    gap: 8,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactCard: {
    marginHorizontal: HORIZONTAL_PADDING,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  contactTitle: {
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  contactText: {
    textAlign: 'center',
  },
});
