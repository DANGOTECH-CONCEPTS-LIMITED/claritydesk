/**
 * Contact View Component
 * Contact form + social media links
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { Colors } from '../utils/colors';

const HORIZONTAL_PADDING = 16;

interface ContactViewProps {
  onBack: () => void;
}

// Social media data
const SOCIAL_LINKS = [
  { id: 'facebook', label: 'Facebook', icon: 'logo-facebook', color: '#1877F2', url: 'https://facebook.com/claritydesk' },
  { id: 'twitter', label: 'X (Twitter)', icon: 'logo-twitter', color: '#000000', url: 'https://twitter.com/claritydesk' },
  { id: 'instagram', label: 'Instagram', icon: 'logo-instagram', color: '#E4405F', url: 'https://instagram.com/claritydesk' },
  { id: 'threads', label: 'Threads', icon: 'chatbubble-outline', color: '#000000', url: '' },
  { id: 'linkedin', label: 'LinkedIn', icon: 'logo-linkedin', color: '#0A66C2', url: 'https://linkedin.com/company/claritydesk' },
  { id: 'youtube', label: 'YouTube', icon: 'logo-youtube', color: '#FF0000', url: 'https://youtube.com/claritydesk' },
  { id: 'telegram', label: 'Telegram', icon: 'paper-plane-outline', color: '#26A5E4', url: '' },
  { id: 'whatsapp', label: 'WhatsApp', icon: 'logo-whatsapp', color: '#25D366', url: 'https://wa.me/256726313565' },
  { id: 'medium', label: 'Medium', icon: 'book-outline', color: '#00AB6C', url: '' },
  { id: 'vocal', label: 'Vocal\nMedia', icon: 'mic-outline', color: '#E84C3D', url: '' },
  { id: 'linktree', label: 'Linktree', icon: 'link-outline', color: '#43E660', url: '' },
  { id: 'beacons', label: 'Beacons', icon: 'radio-outline', color: '#F5A623', url: '' },
  { id: 'slideshare', label: 'Slideshare', icon: 'easel-outline', color: '#0077B5', url: '' },
  { id: 'scribd', label: 'Scribd', icon: 'document-text-outline', color: '#1A7BBA', url: '' },
  { id: 'afripods', label: 'Afripods', icon: 'mic-outline', color: '#E84C3D', url: '' },
  { id: 'wa-channel', label: 'WhatsApp\nChannel', icon: 'chatbubbles-outline', color: '#25D366', url: '' },
];

const FormLabel: React.FC<{ text: string }> = ({ text }) => (
  <View style={styles.labelRow}>
    <Typography variant="p" color={Colors.primary} style={styles.label}>
      {text}
    </Typography>
    <Typography variant="span" color="#E53935" style={styles.asterisk}>
      {' *'}
    </Typography>
  </View>
);

export const ContactView: React.FC<ContactViewProps> = ({ onBack: _onBack }) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [subject, setSubject] = React.useState('');
  const [message, setMessage] = React.useState('');

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  const handleSubmit = () => {
    if (!fullName.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      Alert.alert('Required', 'Please fill in all required fields.');
      return;
    }
    Alert.alert('Submitted', 'Thank you for contacting us!');
  };

  const handleSocialPress = (item: (typeof SOCIAL_LINKS)[number]) => {
    if (item.url) {
      Linking.openURL(item.url);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Icon name="search-outline" size={20} color={Colors.primary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search articles..."
              placeholderTextColor={Colors.text.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Title */}
        <Typography variant="h2" color={Colors.primary} style={styles.title}>
          Contact Us
        </Typography>

        {/* Form */}
        <View style={styles.form}>
          <FormLabel text="Full Name" />
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            placeholderTextColor="#B0B0B0"
            value={fullName}
            onChangeText={setFullName}
          />

          <FormLabel text="Email Address" />
          <TextInput
            style={styles.input}
            placeholder="your.email@example.com"
            placeholderTextColor="#B0B0B0"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <FormLabel text="Subject" />
          <TextInput
            style={styles.input}
            placeholder="What is this about?"
            placeholderTextColor="#B0B0B0"
            value={subject}
            onChangeText={setSubject}
          />

          <FormLabel text="Message" />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Tell us more about your inquiry..."
            placeholderTextColor="#B0B0B0"
            value={message}
            onChangeText={setMessage}
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            activeOpacity={0.8}
          >
            <Typography variant="p" color={Colors.white} style={styles.submitText}>
              Submit
            </Typography>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Connect With Us */}
        <View style={styles.socialSection}>
          <Typography variant="h3" color={Colors.primary} style={styles.connectTitle}>
            Connect With Us
          </Typography>
          <Typography variant="p" color={Colors.text.muted} style={styles.connectSubtitle}>
            Follow us on social media
          </Typography>

          <View style={styles.socialGrid}>
            {SOCIAL_LINKS.map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.socialItem}
                onPress={() => handleSocialPress(item)}
                activeOpacity={0.7}
              >
                <View style={styles.socialIconCircle}>
                  <Icon name={item.icon} size={22} color={item.color} />
                </View>
                <Typography
                  variant="span"
                  color={Colors.text.primary}
                  style={styles.socialLabel}
                  numberOfLines={2}
                >
                  {item.label}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* WhatsApp FAB */}
      <TouchableOpacity style={styles.fab} onPress={openWhatsApp} activeOpacity={0.8}>
        <Icon name="logo-whatsapp" size={28} color={Colors.white} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 80,
  },

  // Search
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 14,
    paddingBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: Colors.text.primary,
    padding: 0,
  },

  // Title
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 24,
    paddingBottom: 8,
  },

  // Form
  form: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 8,
  },
  labelRow: {
    flexDirection: 'row',
    marginBottom: 8,
    marginTop: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
  asterisk: {
    fontSize: 15,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: Colors.text.primary,
    backgroundColor: Colors.white,
  },
  textArea: {
    height: 140,
    paddingTop: 14,
  },
  submitButton: {
    backgroundColor: Colors.accent,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitText: {
    fontSize: 16,
    fontWeight: '700',
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: HORIZONTAL_PADDING,
    marginTop: 32,
    marginBottom: 24,
  },

  // Social Section
  socialSection: {
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  connectTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  connectSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  socialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  socialItem: {
    width: '16.66%',
    alignItems: 'center',
    marginBottom: 20,
  },
  socialIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  socialLabel: {
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 13,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#25D366',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
