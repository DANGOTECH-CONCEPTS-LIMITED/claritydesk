/**
 * Team View Component
 * Displays team members with native mobile UI
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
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
import { fetchTeamMembers } from '../services/GraphQLService';
import type { TeamMember } from '../types';

const { width } = Dimensions.get('window');
const CARD_PADDING = 16;
const CARD_WIDTH = (width - CARD_PADDING * 3) / 2; // Two columns with padding

interface TeamViewProps {
  onBack: () => void;
}

export const TeamView: React.FC<TeamViewProps> = ({ onBack }) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

  useEffect(() => {
    loadTeamMembers();
  }, []);

  const loadTeamMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchTeamMembers();
      if (response?.teamMembers?.nodes) {
        setTeamMembers(response.teamMembers.nodes);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load team members');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialPress = (url: string) => {
    if (url) {
      Linking.openURL(url).catch(err => {
        console.error('Failed to open link:', err);
      });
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
          Loading team...
        </Typography>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Icon name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
        </View>
        <View style={styles.center}>
          <Typography variant="h2" color={colors.text.primary}>
            Error
          </Typography>
          <Typography variant="p" color={colors.text.muted} style={styles.errorText}>
            {error}
          </Typography>
          <TouchableOpacity onPress={loadTeamMembers} style={styles.retryButton}>
            <Typography variant="p" color="#fff">
              Retry
            </Typography>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.bgCircleLeft} />
          <View style={styles.bgCircleRight} />
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Icon name="people" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.title}>
              Our Team
            </Typography>
            <Typography variant="p" color="rgba(255, 255, 255, 0.9)" style={styles.subtitle}>
              Meet the people behind ClarityDesk
            </Typography>
          </View>
        </View>

        {/* Team Members Grid */}
        <View style={styles.teamGrid}>
          {teamMembers.map((member) => (
            <View
              key={member.id}
              style={[
                styles.memberCard,
                { backgroundColor: colors.background.secondary },
              ]}
            >
              {/* Member Photo */}
              {member.featuredImage?.node?.sourceUrl ? (
                <Image
                  source={{ uri: member.featuredImage.node.sourceUrl }}
                  style={styles.memberPhoto}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.memberPhoto, styles.placeholderPhoto]}>
                  <Icon name="person" size={50} color={colors.text.muted} />
                </View>
              )}

              {/* Member Info */}
              <View style={styles.memberInfo}>
                <Typography
                  variant="h3"
                  color={colors.text.primary}
                  style={styles.memberName}
                  numberOfLines={2}
                >
                  {member.title}
                </Typography>
                
                {member.customFields?.position && (
                  <Typography
                    variant="span"
                    color={Colors.accent}
                    style={styles.memberPosition}
                    numberOfLines={2}
                  >
                    {member.customFields.position}
                  </Typography>
                )}

                {member.excerpt && (
                  <Typography
                    variant="span"
                    color={colors.text.muted}
                    style={styles.memberExcerpt}
                    numberOfLines={3}
                  >
                    {stripHtml(member.excerpt)}
                  </Typography>
                )}

                {/* Social Links */}
                <View style={styles.socialLinks}>
                  {member.customFields?.twitter && (
                    <TouchableOpacity
                      onPress={() => handleSocialPress(member.customFields?.twitter || '')}
                      style={styles.socialButton}
                    >
                      <Icon name="logo-twitter" size={18} color={colors.text.primary} />
                    </TouchableOpacity>
                  )}
                  {member.customFields?.linkedin && (
                    <TouchableOpacity
                      onPress={() => handleSocialPress(member.customFields?.linkedin || '')}
                      style={styles.socialButton}
                    >
                      <Icon name="logo-linkedin" size={18} color={colors.text.primary} />
                    </TouchableOpacity>
                  )}
                  {member.customFields?.facebook && (
                    <TouchableOpacity
                      onPress={() => handleSocialPress(member.customFields?.facebook || '')}
                      style={styles.socialButton}
                    >
                      <Icon name="logo-facebook" size={18} color={colors.text.primary} />
                    </TouchableOpacity>
                  )}
                  {member.customFields?.email && (
                    <TouchableOpacity
                      onPress={() => handleSocialPress(`mailto:${member.customFields?.email}`)}
                      style={styles.socialButton}
                    >
                      <Icon name="mail" size={18} color={colors.text.primary} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          ))}
        </View>

        <Footer />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  scrollContent: {
    flexGrow: 1,
  },
  loadingText: {
    marginTop: 16,
  },
  errorText: {
    marginTop: 8,
    marginBottom: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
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
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
    alignSelf: 'flex-start',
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
  teamGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: CARD_PADDING,
    paddingTop: 24,
    paddingBottom: 16,
    gap: CARD_PADDING,
  },
  memberCard: {
    width: CARD_WIDTH,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  memberPhoto: {
    width: '100%',
    height: CARD_WIDTH,
    backgroundColor: '#e0e0e0',
  },
  placeholderPhoto: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberInfo: {
    padding: 12,
  },
  memberName: {
    fontSize: 16,
    marginBottom: 4,
  },
  memberPosition: {
    fontSize: 13,
    marginBottom: 8,
    fontWeight: '600',
  },
  memberExcerpt: {
    fontSize: 12,
    marginBottom: 12,
    lineHeight: 16,
  },
  socialLinks: {
    flexDirection: 'row',
    gap: 8,
  },
  socialButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(78, 195, 214, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
