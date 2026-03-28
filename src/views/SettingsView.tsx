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
import { Footer } from '../components/Footer';
import { WhatsAppFAB } from '../components/WhatsAppFAB';

import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { useBookmarks } from '../hooks/useBookmarks';
import { notificationService } from '../services/NotificationService';
import { clearAllCaches } from '../services/CacheService';
import { clearAllDocuments } from '../services/OfflineStorageService';

// Reads at bundle time — always in sync with the version you ship
const APP_VERSION: string = require('../../package.json').version;

const HORIZONTAL_PADDING = 16;

interface SettingsViewProps {
  onNavigate?: (screen: string) => void;
}

// --- Sub-components ---

const SectionTitle: React.FC<{ title: string; color?: string }> = ({
  title,
  color,
}) => (
  <View style={styles.sectionTitleContainer}>
    <Typography
      variant="h3"
      color={color || Colors.primary}
      style={styles.sectionTitleText}
    >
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
}> = ({
  icon,
  iconColor = Colors.primary,
  iconBg,
  title,
  subtitle,
  hasChevron,
  onPress,
  right,
  titleColor,
  subtitleColor,
  chevronColor,
}) => (
  <TouchableOpacity
    style={styles.settingRow}
    onPress={onPress}
    activeOpacity={onPress ? 0.7 : 1}
    disabled={!onPress}
  >
    <View
      style={[styles.settingIcon, iconBg ? { backgroundColor: iconBg } : null]}
    >
      <Icon name={icon} size={20} color={iconColor} />
    </View>
    <View style={styles.settingContent}>
      <Typography
        variant="p"
        color={titleColor || Colors.primary}
        style={styles.settingTitle}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography
          variant="span"
          color={subtitleColor || Colors.text.muted}
          style={styles.settingSubtitle}
        >
          {subtitle}
        </Typography>
      )}
    </View>
    {right}
    {hasChevron && (
      <Icon
        name="chevron-forward"
        size={20}
        color={chevronColor || Colors.text.muted}
      />
    )}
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
}> = ({
  icon,
  iconColor,
  title,
  subtitle,
  value,
  onToggle,
  indented,
  titleColor,
  subtitleColor,
}) => (
  <View style={[styles.settingRow, indented && styles.indentedRow]}>
    {icon && (
      <View style={styles.settingIcon}>
        <Icon name={icon} size={20} color={iconColor || Colors.primary} />
      </View>
    )}
    <View style={styles.settingContent}>
      <Typography
        variant="p"
        color={titleColor || Colors.primary}
        style={styles.settingTitle}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography
          variant="span"
          color={subtitleColor || Colors.text.muted}
          style={styles.settingSubtitle}
        >
          {subtitle}
        </Typography>
      )}
    </View>
    <Switch
      value={value}
      onValueChange={onToggle}
      trackColor={{ false: '#D0D0D0', true: Colors.accent }}
      thumbColor={Colors.white}
      style={styles.toggleSwitch}
    />
  </View>
);

// --- Main Component ---

export const SettingsView: React.FC<SettingsViewProps> = ({ onNavigate }) => {
  const { count: bookmarkCount, clearAllBookmarks } = useBookmarks();

  // Notification toggles — persisted via NotificationService prefs
  const [pushNotifications, setPushNotifications] = useState(true);
  const [breakingNews, setBreakingNews] = useState(true);
  const [newFactChecks, setNewFactChecks] = useState(true);
  const [electionUpdates, setElectionUpdates] = useState(true);

  // Load persisted notification preferences on mount
  React.useEffect(() => {
    notificationService.getPrefs().then(prefs => {
      setPushNotifications(prefs.pushEnabled);
      setBreakingNews(prefs.breakingNews);
      setNewFactChecks(prefs.newFactChecks);
      setElectionUpdates(prefs.electionUpdates);
    });
  }, []);

  const updateNotificationPrefs = async (
    patch: Partial<{
      pushEnabled: boolean;
      breakingNews: boolean;
      newFactChecks: boolean;
      electionUpdates: boolean;
    }>,
  ) => {
    const current = await notificationService.getPrefs();
    const updated = { ...current, ...patch };
    await notificationService.savePrefs(updated);
    if (patch.pushEnabled === false) {
      await notificationService.unregisterFromBackend();
    } else {
      const token = await notificationService.getToken();
      if (token) {
        await notificationService.clearRegisteredToken(); // force re-register with new prefs
        await notificationService.registerWithBackend(token, updated);
      }
    }
  };

  const handlePushToggle = async (val: boolean) => {
    if (val) {
      // Ask the OS for notification permission when the user enables the toggle
      const granted = await notificationService.requestPermission();
      if (!granted) {
        // Permission was denied — prompt them to open system settings
        Alert.alert(
          'Notifications Blocked',
          'To receive notifications, please enable them in your device settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => Linking.openSettings(),
            },
          ],
        );
        return; // Do not toggle on if permission not granted
      }
    }
    setPushNotifications(val);
    updateNotificationPrefs({ pushEnabled: val });
  };

  const handleBreakingNewsToggle = (val: boolean) => {
    setBreakingNews(val);
    updateNotificationPrefs({ breakingNews: val });
  };

  const handleFactChecksToggle = (val: boolean) => {
    setNewFactChecks(val);
    updateNotificationPrefs({ newFactChecks: val });
  };

  const handleElectionUpdatesToggle = (val: boolean) => {
    setElectionUpdates(val);
    updateNotificationPrefs({ electionUpdates: val });
  };

  // Theme context
  const {
    darkMode,
    setDarkMode,
    highContrast,
    setHighContrast,
    textSize: currentTextSize,
    setTextSize,
    colors: themeColors,
  } = useTheme();

  const handleNavItem = (screen: string) => {
    if (onNavigate) {
      onNavigate(screen);
    } else {
      Alert.alert('Navigation', `Navigating to ${screen}`);
    }
  };

  const cardBg = { backgroundColor: themeColors.background.primary };
  const dividerColor = {
    backgroundColor: darkMode ? themeColors.background.tertiary : '#F0F0F0',
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: themeColors.background.secondary },
      ]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            { backgroundColor: themeColors.background.primary },
          ]}
        >
          <Typography
            variant="h2"
            color={themeColors.text.primary}
            style={styles.headerTitle}
          >
            Settings
          </Typography>
          <Typography
            variant="p"
            color={themeColors.text.muted}
            style={styles.headerSubtitle}
          >
            Manage your preferences
          </Typography>
        </View>

        {/* OFFLINE CONTENT */}
        <SectionTitle
          title="OFFLINE CONTENT"
          color={themeColors.text.primary}
        />
        <View style={[styles.card, cardBg]}>
          <SettingRow
            icon="bookmark-outline"
            iconColor={Colors.accent}
            iconBg={darkMode ? '#1A3A3B' : '#E0F5F6'}
            title="Saved for Offline"
            subtitle={`${bookmarkCount} ${
              bookmarkCount === 1 ? 'item' : 'items'
            }`}
            titleColor={themeColors.text.primary}
            subtitleColor={themeColors.text.muted}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('savedForOffline')}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="trash-outline"
            iconColor="#E53935"
            title="Clear offline cache"
            titleColor={themeColors.text.primary}
            onPress={() => {
              Alert.alert(
                'Clear Cache',
                'This will remove all saved articles, downloaded documents, and cached data. This cannot be undone.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                      await Promise.all([
                        clearAllBookmarks(),
                        clearAllCaches(),
                        clearAllDocuments(),
                      ]);
                      Alert.alert(
                        'Done',
                        'Offline cache cleared successfully.',
                      );
                    },
                  },
                ],
              );
            }}
          />
        </View>

        {/* NOTIFICATIONS */}
        <SectionTitle title="NOTIFICATIONS" color={themeColors.text.primary} />
        <View style={[styles.card, cardBg]}>
          <ToggleRow
            icon="notifications-outline"
            iconColor={Colors.primary}
            title="Push Notifications"
            subtitle="Receive alerts and updates"
            titleColor={themeColors.text.primary}
            value={pushNotifications}
            onToggle={handlePushToggle}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <ToggleRow
            title="Breaking News"
            titleColor={themeColors.text.primary}
            value={breakingNews && pushNotifications}
            onToggle={handleBreakingNewsToggle}
            indented
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <ToggleRow
            title="New Fact-Checks"
            titleColor={themeColors.text.primary}
            value={newFactChecks && pushNotifications}
            onToggle={handleFactChecksToggle}
            indented
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <ToggleRow
            title="Election Updates"
            titleColor={themeColors.text.primary}
            value={electionUpdates && pushNotifications}
            onToggle={handleElectionUpdatesToggle}
            indented
          />
        </View>

        {/* APPEARANCE */}
        <SectionTitle title="APPEARANCE" color={themeColors.text.primary} />
        <View style={[styles.card, cardBg]}>
          {/* Text Size Selector - Top */}
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Icon
                name="text-outline"
                size={20}
                color={themeColors.text.primary}
              />
            </View>
            <View style={styles.settingContent}>
              <Typography
                variant="p"
                color={themeColors.text.primary}
                style={styles.settingTitle}
              >
                Text Size
              </Typography>
              <Typography
                variant="span"
                color={themeColors.text.muted}
                style={styles.settingSubtitle}
              >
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
                  {
                    backgroundColor: darkMode
                      ? themeColors.background.tertiary
                      : '#F0F0F0',
                  },
                  currentTextSize === size && styles.sizeButtonActive,
                ]}
                onPress={() => setTextSize(size)}
                activeOpacity={0.7}
              >
                <Typography
                  variant="p"
                  color={
                    currentTextSize === size
                      ? Colors.white
                      : themeColors.text.primary
                  }
                  style={styles.sizeButtonText}
                >
                  {size}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
          <View style={[styles.rowDivider, dividerColor]} />
          {/* High Contrast */}
          <ToggleRow
            icon="contrast-outline"
            iconColor={Colors.primary}
            title="High Contrast"
            subtitle="Improve visibility"
            titleColor={themeColors.text.primary}
            value={highContrast}
            onToggle={setHighContrast}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          {/* Dark Mode */}
          <ToggleRow
            icon="moon-outline"
            iconColor={Colors.primary}
            title="Dark Mode"
            subtitle="Reduce eye strain"
            titleColor={themeColors.text.primary}
            value={darkMode}
            onToggle={setDarkMode}
          />
        </View>

        {/* ===== SUPPORT & INFORMATION ===== */}
        <SectionTitle
          title="SUPPORT & INFORMATION"
          color={themeColors.text.primary}
        />
        <View style={[styles.card, cardBg]}>
          <SettingRow
            icon="shield-checkmark-outline"
            iconColor={themeColors.text.primary}
            title="Submit Claim"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() =>
              Linking.openURL(
                'https://docs.google.com/forms/d/e/1FAIpQLSf92pH_02rAkYtdN2lTK0gCpc8jG17LjjPRJIcM-iikwHhJTA/viewform',
              )
            }
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="bulb-outline"
            iconColor={themeColors.text.primary}
            title="Pitch a Story"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() =>
              Linking.openURL(
                'https://docs.google.com/forms/d/e/1FAIpQLScWWMUMb7TgknW2HPLYV1MEwKQ2OrexB2mx8Mjkk04UU6rGsA/viewform',
              )
            }
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="warning-outline"
            iconColor={themeColors.text.primary}
            title="Report Suspicious Content"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() =>
              Linking.openURL(
                'https://docs.google.com/forms/d/e/1FAIpQLSfni7gpHfer9_UEjrSEhFqkJWQGcUSOyfvULSr9YpRSlV5RLw/viewform',
              )
            }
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
        </View>

        {/* ===== LEGAL & PRIVACY ===== */}
        <SectionTitle
          title="LEGAL & PRIVACY"
          color={themeColors.text.primary}
        />
        <View style={[styles.card, cardBg]}>
          <SettingRow
            icon="shield-outline"
            iconColor={themeColors.text.primary}
            title="Privacy Policy"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('privacyPolicy')}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="newspaper-outline"
            iconColor={themeColors.text.primary}
            title="Editorial Policy"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('editorialPolicy')}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="people-outline"
            iconColor={themeColors.text.primary}
            title="Staff Non-Partisanship Policy"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('staffNonPartisanshipPolicy')}
          />
          <View style={[styles.rowDivider, dividerColor]} />
          <SettingRow
            icon="checkmark-circle-outline"
            iconColor={themeColors.text.primary}
            title="Corrections Policy"
            titleColor={themeColors.text.primary}
            chevronColor={themeColors.text.muted}
            hasChevron
            onPress={() => handleNavItem('correctionsPolicy')}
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
        {/* <View style={styles.footerContainer}>
          <Typography
            variant="span"
            color={themeColors.text.muted}
            style={styles.footer}
          >
            The ClarityDesk
          </Typography>
          <Typography
            variant="span"
            color={themeColors.text.muted}
            style={styles.footerVersion}
          >
            Version {APP_VERSION}
          </Typography>
        </View> */}
      </ScrollView>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={styles.fab} />

      <Footer />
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
    paddingBottom: 10,
  },

  // Search
  searchSection: {
    backgroundColor: Colors.primary,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 14,
    paddingBottom: 20,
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
    paddingVertical: 12,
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

  // Toggle switch - larger size
  toggleSwitch: {
    transform: [{ scaleX: 1.2 }, { scaleY: 1.2 }],
  },

  // Row divider
  rowDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },

  // Size selector
  sizeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 10,
  },
  sizeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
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
  footerContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footer: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  footerVersion: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 4,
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

export default SettingsView;
