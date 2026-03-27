/**
 * New Contact View Component
 * Native mobile contact form with GraphQL data
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { Footer } from '../components/Footer';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { fetchSocialLinks } from '../services/GraphQLService';
import {
  saveToCache,
  getFromCache,
  CACHE_KEYS,
} from '../services/CacheService';
import type { SocialLink } from '../types';

// Email API Configuration
const EMAIL_API_URL =
  'https://api.dangotechconcepts.com/ClarityDeskApi/api/notifications/send-email';
const EMAIL_API_KEY = 'ssJ0PEmE8ZeoUX8yv4JOtuUXPrP2lCmt';
const EMAIL_RECIPIENT = 'hi@claritydesk.org';

const { width } = Dimensions.get('window');
const HORIZONTAL_PADDING = 16;

interface ContactViewNewProps {
  onBack: () => void;
}

// Default social media links (fallback if GraphQL fails)
const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  {
    id: '1',
    platform: 'X',
    url: 'https://x.com/claritydesk',
    icon: 'logo-twitter',
    color: '#000000',
  },
  {
    id: '2',
    platform: 'Linktree',
    url: 'https://linktr.ee/theclaritydesk',
    icon: 'link-outline',
    color: '#43E55E',
  },
  {
    id: '3',
    platform: 'FaceBook',
    url: 'https://facebook.com/claritydesk',
    icon: 'logo-facebook',
    color: '#1877F2',
  },
  {
    id: '4',
    platform: 'WhatsApp Link',
    url: buildWhatsAppUrl(),
    icon: 'logo-whatsapp',
    color: '#25D366',
  },
  {
    id: '5',
    platform: 'Medium',
    url: 'https://medium.com/@claritydesk',
    icon: 'logo-medium',
    color: '#000000',
  },
  {
    id: '6',
    platform: 'YouTube',
    url: 'https://youtube.com/@claritydesk',
    icon: 'logo-youtube',
    color: '#FF0000',
  },
  {
    id: '7',
    platform: 'Slideshare',
    url: 'https://slideshare.net/claritydesk',
    icon: 'albums-outline',
    color: '#008ED2',
  },
  {
    id: '8',
    platform: 'Beacons',
    url: 'https://beacons.ai/claritydesk',
    icon: 'radio-outline',
    color: '#6C63FF',
  },
  {
    id: '9',
    platform: 'Instagram',
    url: 'https://instagram.com/claritydesk',
    icon: 'logo-instagram',
    color: '#E4405F',
  },
  {
    id: '10',
    platform: 'LinkedIn',
    url: 'https://linkedin.com/company/claritydesk',
    icon: 'logo-linkedin',
    color: '#0A66C2',
  },
  {
    id: '11',
    platform: 'Telegram Channel',
    url: 'https://t.me/claritydesk',
    icon: 'paper-plane-outline',
    color: '#0088cc',
  },
  {
    id: '12',
    platform: 'Scribd',
    url: 'https://scribd.com/claritydesk',
    icon: 'document-text-outline',
    color: '#1E7B85',
  },
  {
    id: '13',
    platform: 'Vocal Media',
    url: 'https://vocal.media/authors/claritydesk',
    icon: 'mic-outline',
    color: '#FF6A39',
  },
  {
    id: '14',
    platform: 'Threads',
    url: 'https://threads.net/@claritydesk',
    icon: 'at-outline',
    color: '#000000',
  },
  {
    id: '15',
    platform: 'Afripods',
    url: 'https://afripods.com/claritydesk',
    icon: 'headset-outline',
    color: '#FF9500',
  },
  {
    id: '16',
    platform: 'Whatsapp Channel',
    url: 'https://whatsapp.com/channel/claritydesk',
    icon: 'chatbubbles-outline',
    color: '#128C7E',
  },
];

// Platforms whose URLs are controlled locally and must not be overridden by CMS data
const LOCAL_CONTROLLED_PLATFORMS = new Set(['whatsapp link']);

const mergeSocialLinks = (links: SocialLink[]): SocialLink[] => {
  const merged = new Map<string, SocialLink>();

  DEFAULT_SOCIAL_LINKS.forEach(link => {
    merged.set(link.platform.toLowerCase(), link);
  });

  links.forEach(link => {
    if (!link.url) {
      return;
    }

    const key = link.platform.toLowerCase();
    if (LOCAL_CONTROLLED_PLATFORMS.has(key)) {
      return; // Keep the local whatsapp.ts config as the single source of truth
    }

    merged.set(key, link);
  });

  return Array.from(merged.values());
};

const FormLabel: React.FC<{ text: string; textColor?: string }> = ({
  text,
  textColor,
}) => (
  <Typography
    variant="span"
    color={textColor || Colors.text.primary}
    style={styles.label}
  >
    {text}
  </Typography>
);

export const ContactViewNew: React.FC<ContactViewNewProps> = ({ onBack }) => {
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [socialLinks, setSocialLinks] =
    useState<SocialLink[]>(DEFAULT_SOCIAL_LINKS);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  useEffect(() => {
    loadContactData();
  }, []);

  const loadContactData = async () => {
    setLoading(true);
    try {
      const cachedSocialLinks = await getFromCache<SocialLink[]>(
        CACHE_KEYS.SOCIAL_LINKS,
      );

      if (cachedSocialLinks && cachedSocialLinks.length > 0) {
        setSocialLinks(mergeSocialLinks(cachedSocialLinks));
      }

      const socialResponse = await fetchSocialLinks().catch(() => null);

      if (socialResponse?.socialLinks?.nodes?.length) {
        const links = socialResponse.socialLinks.nodes.map((node: any) => ({
          id: node.id,
          platform: node.customFields?.platform || node.title,
          url: node.customFields?.url || '',
          icon: node.customFields?.icon || 'link-outline',
          color: node.customFields?.color || Colors.accent,
        }));
        const mergedLinks = mergeSocialLinks(links);
        setSocialLinks(mergedLinks);
        await saveToCache(CACHE_KEYS.SOCIAL_LINKS, mergedLinks);
      }
    } catch {
      // Even if everything fails, we fall back to cached data or defaults.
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

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.message) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    setSubmitting(true);

    try {
      // Send email using ClarityDesk Notifications API
      const subject =
        formData.subject || 'Contact Form Submission from ClarityDesk App';
      const body = `<p><strong>Name:</strong> ${formData.name}</p><p><strong>Email:</strong> ${formData.email}</p><p><strong>Message:</strong></p><p>${formData.message}</p>`;

      const response = await fetch(EMAIL_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          apiKey: EMAIL_API_KEY,
          to: EMAIL_RECIPIENT,
          subject,
          body,
          isHtml: true,
        }),
      });

      if (!response.ok) {
        const responseData = await response.json().catch(() => ({}));
        throw new Error(
          (responseData as { message?: string }).message ||
            'Failed to send email',
        );
      }

      Alert.alert(
        'Success!',
        'Your message has been sent successfully. We will get back to you soon.',
        [{ text: 'OK' }],
      );

      // Clear form after successful submission
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error('Failed to send email:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      Alert.alert(
        'Error',
        `Failed to send message. Error: ${errorMessage}\n\nPlease try again or contact us directly at hi@claritydesk.org`,
        [{ text: 'OK' }],
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          styles.center,
          { backgroundColor: colors.background.primary },
        ]}
      >
        <ActivityIndicator size="large" color={colors.accent} />
        <Typography
          variant="p"
          color={colors.text.primary}
          style={styles.loadingText}
        >
          Loading...
        </Typography>
      </View>
    );
  }

  return (
    <View
      style={[styles.screenBg, { backgroundColor: colors.background.primary }]}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.bgCircleLeft} />
          <View style={styles.bgCircleRight} />
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Icon name="mail-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.title}>
              Contact Us
            </Typography>
            <Typography
              variant="p"
              color="rgba(255, 255, 255, 0.9)"
              style={styles.subtitle}
            >
              Contact us with your suggestions
            </Typography>
          </View>
        </View>

        {/* Intro Text */}
        <View style={styles.introContainer}>
          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.introText}
          >
            Get in touch with ClarityDesk for inquiries, support, or
            partnerships. Our team is ready to help you streamline operations
            and achieve your goals. Reach out today and let's start the
            conversation.
          </Typography>
        </View>

        {/* Contact Form */}
        <View style={styles.formContainer}>
          <Typography
            variant="h2"
            color={colors.text.primary}
            style={styles.formTitle}
          >
            E-MAIL FORM
          </Typography>

          <View style={styles.formGroup}>
            <FormLabel
              text="Your Name (required)"
              textColor={colors.text.primary}
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background.secondary,
                  color: colors.text.primary,
                  borderColor: colors.text.muted,
                },
              ]}
              placeholder="Your full name"
              placeholderTextColor={colors.text.muted}
              value={formData.name}
              onChangeText={text => setFormData({ ...formData, name: text })}
            />
          </View>

          <View style={styles.formGroup}>
            <FormLabel
              text="Your Email (required)"
              textColor={colors.text.primary}
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background.secondary,
                  color: colors.text.primary,
                  borderColor: colors.text.muted,
                },
              ]}
              placeholder="your.email@example.com"
              placeholderTextColor={colors.text.muted}
              value={formData.email}
              onChangeText={text => setFormData({ ...formData, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.formGroup}>
            <FormLabel text="Your Message" textColor={colors.text.primary} />
            <TextInput
              style={[
                styles.textarea,
                {
                  backgroundColor: colors.background.secondary,
                  color: colors.text.primary,
                  borderColor: colors.text.muted,
                },
              ]}
              placeholder="Tell us more about your inquiry..."
              placeholderTextColor={colors.text.muted}
              value={formData.message}
              onChangeText={text => setFormData({ ...formData, message: text })}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              submitting && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Typography variant="p" color="#fff">
                Send Message
              </Typography>
            )}
          </TouchableOpacity>
        </View>

        {/* Donation Section */}
        <View
          style={[
            styles.donationContainer,
            { backgroundColor: colors.background.secondary },
          ]}
        >
          <Icon name="heart-outline" size={48} color={Colors.accent} />
          <Typography
            variant="h3"
            color={colors.text.primary}
            style={styles.donationTitle}
          >
            Support Our Mission
          </Typography>
          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.donationText}
          >
            The ClarityDesk is humbly asking donations from our audience,
            well-wishers and friends of media integrity. The support will
            enhance our capacity to build on our existing online content
            dissemination channels to increase their ability to collect, edit
            and distribute quality content on fact-checking, information
            verification, solutions, and data journalism.
          </Typography>
          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.donationText}
          >
            The support will enable us to provide non-biased, factual and
            informative content that does not lean to any partisan side. This
            will ensure that we maintain a degree of independence and present
            all sides to the issues without creating an impression of undue
            influence from any entities or individuals.
          </Typography>
          <TouchableOpacity
            style={styles.donateButton}
            onPress={() =>
              Linking.openURL(
                'https://www.globalgiving.org/donate/102222/excellence-foundation-for-south-sudan/',
              )
            }
          >
            <Icon name="card-outline" size={20} color="#fff" />
            <Typography
              variant="p"
              color="#fff"
              style={styles.donateButtonText}
            >
              Donate Now
            </Typography>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL('mailto:editor@claritydesk.org')}
          >
            <Typography
              variant="span"
              color={colors.accent}
              style={styles.donationContact}
            >
              Contact: editor@claritydesk.org
            </Typography>
          </TouchableOpacity>
        </View>

        {/* Contact Info */}
        <View style={styles.contactInfoContainer}>
          <Typography
            variant="h3"
            color={colors.text.primary}
            style={styles.contactInfoTitle}
          >
            Location
          </Typography>
          <Typography
            variant="p"
            color={colors.text.primary}
            style={styles.contactInfoSubtext}
          >
            You can always visit our offices and get to know our staff. Just jot
            down the address.
          </Typography>

          <View style={styles.contactInfoList}>
            <View style={styles.contactInfoItem}>
              <Icon name="location" size={24} color={Colors.accent} />
              <Typography
                variant="p"
                color={colors.text.primary}
                style={styles.contactInfoText}
              >
                South Sudan
              </Typography>
            </View>

            <TouchableOpacity
              style={styles.contactInfoItem}
              onPress={() => Linking.openURL('mailto:hi@claritydesk.org')}
            >
              <Icon name="mail" size={24} color={Colors.accent} />
              <Typography
                variant="p"
                color={colors.text.primary}
                style={styles.contactInfoText}
              >
                hi@claritydesk.org
              </Typography>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactInfoItem}
              onPress={() => Linking.openURL('tel:+211923500332')}
            >
              <Icon name="call" size={24} color={Colors.accent} />
              <Typography
                variant="p"
                color={colors.text.primary}
                style={styles.contactInfoText}
              >
                +211923500332
              </Typography>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactInfoItem}
              onPress={() => Linking.openURL('tel:+211985987007')}
            >
              <Icon name="call" size={24} color={Colors.accent} />
              <Typography
                variant="p"
                color={colors.text.primary}
                style={styles.contactInfoText}
              >
                +211985987007
              </Typography>
            </TouchableOpacity>
          </View>
        </View>

        {/* Social Media Links */}
        <View style={styles.socialContainer}>
          <Typography
            variant="h3"
            color={colors.text.primary}
            style={styles.socialTitle}
          >
            Follow Us
          </Typography>
          <Typography
            variant="p"
            color={colors.text.muted}
            style={styles.socialSubtitle}
          >
            Stay connected across all our platforms
          </Typography>
          <View style={styles.socialGrid}>
            {socialLinks.map(link => (
              <TouchableOpacity
                key={link.id}
                style={[
                  styles.socialCard,
                  { backgroundColor: colors.background.secondary },
                ]}
                onPress={() => handleSocialPress(link.url)}
              >
                <View
                  style={[
                    styles.socialIconContainer,
                    { backgroundColor: link.color },
                  ]}
                >
                  <Icon name={link.icon as any} size={24} color="#fff" />
                </View>
                <Typography
                  variant="span"
                  color={colors.text.primary}
                  style={styles.socialLabel}
                  numberOfLines={2}
                >
                  {link.platform}
                </Typography>
              </TouchableOpacity>
            ))}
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
  introContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 20,
  },
  introText: {
    lineHeight: 24,
    textAlign: 'center',
  },
  donationContainer: {
    marginHorizontal: HORIZONTAL_PADDING,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  donationTitle: {
    marginTop: 12,
    marginBottom: 16,
    textAlign: 'center',
  },
  donationText: {
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 12,
  },
  donateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accent,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    gap: 8,
    marginTop: 8,
    marginBottom: 12,
  },
  donateButtonText: {
    fontSize: 16,
  },
  donationContact: {
    fontSize: 14,
    textAlign: 'center',
  },
  contactInfoContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 24,
  },
  contactInfoTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  contactInfoSubtext: {
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  contactInfoList: {
    gap: 16,
  },
  contactInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contactInfoText: {
    flex: 1,
    fontSize: 16,
  },
  formContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 24,
  },
  formTitle: {
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 120,
  },
  submitButton: {
    backgroundColor: Colors.accent,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  whatsappContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 24,
    alignItems: 'center',
  },
  whatsappTitle: {
    marginBottom: 16,
  },
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25D366',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    gap: 8,
  },
  whatsappText: {
    fontSize: 16,
  },
  socialContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 24,
  },
  socialTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  socialSubtitle: {
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  socialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  socialCard: {
    width: (width - HORIZONTAL_PADDING * 2 - 12 * 3) / 4,
    aspectRatio: 1,
    borderRadius: 12,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  socialIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  socialLabel: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 13,
  },
});
