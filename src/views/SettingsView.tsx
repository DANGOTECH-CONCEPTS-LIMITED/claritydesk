/**
 * Settings View Component
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchModal } from '../components/SearchModal';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

const HORIZONTAL_PADDING = 16;

interface SettingsViewProps {
  onNavigate?: (screen: string) => void;
}

// --- Sub-components ---

const SectionTitle: React.FC<{ title: string; color?: string }> = ({ title, color }) => (
  <View style={styles.sectionTitleContainer}>
    <Typography variant="h3" color={color || Colors.primary} style={styles.sectionTitleText}>
      {title}
    </Typography>
  </View>
);

const SettingRow: React.FC<{
  icon: string;
  iconColor?: string;
  iconBg?: string;
  title: string;
  subtitle?: string;
  hasChevron?: boolean;
  onPress?: () => void;
  right?: React.ReactNode;
  titleColor?: string;
  subtitleColor?: string;
  chevronColor?: string;
}> = ({ icon, iconColor = Colors.primary, iconBg, title, subtitle, hasChevron, onPress, right, titleColor, subtitleColor, chevronColor }) => (
  <TouchableOpacity
    style={styles.settingRow}
    onPress={onPress}
    activeOpacity={onPress ? 0.7 : 1}
    disabled={!onPress}
  >
    <View style={[styles.settingIcon, iconBg ? { backgroundColor: iconBg } : null]}>
      <Icon name={icon} size={20} color={iconColor} />
    </View>
    <View style={styles.settingContent}>
      <Typography variant="p" color={titleColor || Colors.primary} style={styles.settingTitle}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="span" color={subtitleColor || Colors.text.muted} style={styles.settingSubtitle}>
          {subtitle}
        </Typography>
      )}
    </View>
    {right}
    {hasChevron && <Icon name="chevron-forward" size={20} color={chevronColor || Colors.text.muted} />}
  </TouchableOpacity>
);

const ToggleRow: React.FC<{
  icon?: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  value: boolean;
  onToggle: (val: boolean) => void;
  indented?: boolean;
  titleColor?: string;
  subtitleColor?: string;
}> = ({ icon, iconColor, title, subtitle, value, onToggle, indented, titleColor, subtitleColor }) => (
  <View style={[styles.settingRow, indented && styles.indentedRow]}>
    {icon && (
      <View style={styles.settingIcon}>
        <Icon name={icon} size={20} color={iconColor || Colors.primary} />
      </View>
    )}
    <View style={styles.settingContent}>
      <Typography variant="p" color={titleColor || Colors.primary} style={styles.settingTitle}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="span" color={subtitleColor || Colors.text.muted} style={styles.settingSubtitle}>
          {subtitle}
        </Typography>
      )}
    </View>
    <Switch
      value={value}
      onValueChange={onToggle}
      trackColor={{ false: '#D0D0D0', true: Colors.accent }}
      thumbColor={Colors.white}
    />
  </View>
);

// --- Main Component ---

export const SettingsView: React.FC<SettingsViewProps> = ({ onNavigate }) => {
  const [showSearchModal, setShowSearchModal] = useState(false);

  // Notification toggles
  const [pushNotifications, setPushNotifications] = useState(true);
  const [breakingNews, setBreakingNews] = useState(true);
  const [newFactChecks, setNewFactChecks] = useState(true);
  const [electionUpdates, setElectionUpdates] = useState(true);

  // Accessibility
  const [textSize, setTextSize] = useState<'Small' | 'Medium' | 'Large'>('Medium');
  const {
    darkMode,
    setDarkMode,
    highContrast,
    setHighContrast,
    colors: themeColors,
  } = useTheme();

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  const handleNavItem = (screen: string) => {
    if (onNavigate) {
      onNavigate(screen);
    } else {
      Alert.alert('Navigation', `Navigating to ${screen}`);
    }
  };

  const cardBg = { backgroundColor: themeColors.background.primary };
  const dividerColor = { backgroundColor: darkMode ? themeColors.background.tertiary : '#F0F0F0' };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background.secondary }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={[styles.searchContainer, darkMode && { backgroundColor: themeColors.background.tertiary }]}>
            <Icon name="search-outline" size={20} color={themeColors.text.primary} />
            <TextInput
              style={[styles.searchInput, { color: themeColors.text.primary }]}
              placeholder="Search articles..."
              placeholderTextColor={themeColors.text.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Header */}
        <View style={[styles.header, { backgroundColor: themeColors.background.primary }]}>
          <Typography variant="h2" color={themeColors.text.primary} style={styles.headerTitle}>
            Settings
          </Typography>
          <Typography variant="p" color={themeColors.text.muted} style={styles.headerSubtitle}>
            Manage your preferences and account
          </Typography>
        </View>

        <View style={[styles.fullDivider, { backgroundColor: darkMode ? themeColors.background.tertiary : '#E0E0E0' }]} />

        {/* ===== OFFLINE CONTENT ===== */}
        <SectionTitle title="OFFLINE CONTENT" color={themeColors.text.primary} />
        <View style={[styles.card, cardBg]}>
          <SettingRow
            icon="bookmark-outline"
            iconColor={Colors.accent}
            iconBg={darkMode ? '#1A3A3B' : '#E0F5F6'}
            title="Saved for Offline"
            subtitle="0 items (0 articles, 0 documents)"
            titleColor={themeColors.text.primary}
            subtitleColor={themeColors.text.muted}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => Alert.alert('Offline', 'No saved items yet')}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="trash-outline"
            iconColor="#E53935"
            title="Clear offline cache"
            titleColor={themeColors.text.primary}
            onPress={() => Alert.alert('Clear Cache', 'Offline cache cleared')}
          />
        </View>

        {/* ===== NOTIFICATIONS ===== */}
        <SectionTitle title="NOTIFICATIONS" color={themeColors.text.primary} />
        <View style={[styles.card, cardBg]}>
          <ToggleRow
            icon="notifications-outline"
            iconColor={themeColors.text.primary}
            title="Push Notifications"
            subtitle="Receive alerts and updates"
            titleColor={themeColors.text.primary}
            subtitleColor={themeColors.text.muted}
            value={pushNotifications}
            onToggle={setPushNotifications}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <ToggleRow
            title="Breaking News"
            titleColor={themeColors.text.primary}
            value={breakingNews}
            onToggle={setBreakingNews}
            indented
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <ToggleRow
            title="New Fact-Checks"
            titleColor={themeColors.text.primary}
            value={newFactChecks}
            onToggle={setNewFactChecks}
            indented
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <ToggleRow
            title="Election Updates"
            titleColor={themeColors.text.primary}
            value={electionUpdates}
            onToggle={setElectionUpdates}
            indented
          />
        </View>

        {/* ===== ACCESSIBILITY ===== */}
        <SectionTitle title="ACCESSIBILITY" color={themeColors.text.primary} />
        <View style={[styles.card, cardBg]}>
          {/* Text Size */}
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Icon name="text-outline" size={20} color={themeColors.text.primary} />
            </View>
            <View style={styles.settingContent}>
              <Typography variant="p" color={themeColors.text.primary} style={styles.settingTitle}>
                Text Size
              </Typography>
              <Typography variant="span" color={themeColors.text.muted} style={styles.settingSubtitle}>
                Adjust reading comfort
              </Typography>
            </View>
          </View>
          <View style={styles.sizeSelector}>
            {(['Small', 'Medium', 'Large'] as const).map(size => (
              <TouchableOpacity
                key={size}
                style={[
                  styles.sizeButton,
                  { backgroundColor: darkMode ? themeColors.background.tertiary : '#F0F0F0' },
                  textSize === size && styles.sizeButtonActive,
                ]}
                onPress={() => setTextSize(size)}
                activeOpacity={0.7}
              >
                <Typography
                  variant="p"
                  color={textSize === size ? Colors.white : themeColors.text.primary}
                  style={styles.sizeButtonText}
                >
                  {size}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
          <View style={[styles.rowDivider, dividerColor]} />
          <ToggleRow
            icon="contrast-outline"
            iconColor={themeColors.text.primary}
            title="High Contrast"
            subtitle="Improve visibility"
            titleColor={themeColors.text.primary}
            subtitleColor={themeColors.text.muted}
            value={highContrast}
            onToggle={setHighContrast}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <ToggleRow
            icon="moon-outline"
            iconColor={themeColors.text.primary}
            title="Dark Mode"
            subtitle="Reduce eye strain"
            titleColor={themeColors.text.primary}
            subtitleColor={themeColors.text.muted}
            value={darkMode}
            onToggle={setDarkMode}
          />
        </View>

        {/* ===== SUPPORT & INFORMATION ===== */}
        <SectionTitle title="SUPPORT & INFORMATION" color={themeColors.text.primary} />
        <View style={[styles.card, cardBg]}>
          <SettingRow
            icon="help-circle-outline"
            iconColor={themeColors.text.primary}
            title="Help Center"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('help')}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="mail-outline"
            iconColor={themeColors.text.primary}
            title="Contact Us"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('contact')}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="chatbubble-outline"
            iconColor={themeColors.text.primary}
            title="Submit Feedback"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('feedback')}
          />
        </View>

        {/* ===== LEGAL & PRIVACY ===== */}
        <SectionTitle title="LEGAL & PRIVACY" color={themeColors.text.primary} />
        <View style={[styles.card, cardBg]}>
          <SettingRow
            icon="shield-outline"
            iconColor={themeColors.text.primary}
            title="Privacy Policy"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('policies')}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="document-text-outline"
            iconColor={themeColors.text.primary}
            title="Terms of Service"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('policies')}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="information-circle-outline"
            iconColor={themeColors.text.primary}
            title="About The ClarityDesk"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('about')}
          />
        </View>

        {/* Footer */}
        <Typography variant="span" color={themeColors.text.muted} style={styles.footer}>
          The ClarityDesk
        </Typography>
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
    backgroundColor: '#F5F5F5',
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

  // Header
  header: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: Colors.white,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },

  // Full divider
  fullDivider: {
    height: 1,
    backgroundColor: '#E0E0E0',
  },

  // Section title
  sectionTitleContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 24,
    paddingBottom: 12,
  },
  sectionTitleText: {
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  // Card
  card: {
    marginHorizontal: HORIZONTAL_PADDING,
    backgroundColor: Colors.white,
    borderRadius: 12,
    overflow: 'hidden',
  },

  // Setting row
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  indentedRow: {
    paddingLeft: 56,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  settingSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },

  // Row divider
  rowDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginLeft: 16,
  },

  // Text size selector
  sizeSelector: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  sizeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
  },
  sizeButtonActive: {
    backgroundColor: Colors.primary,
  },
  sizeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Footer
  footer: {
    textAlign: 'center',
    fontSize: 13,
    paddingVertical: 24,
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
