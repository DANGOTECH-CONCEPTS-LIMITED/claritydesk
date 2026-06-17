/**
 * Menu Drawer Component
 * Slides in from the LEFT side (menu icon side)
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Animated,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from './Typography';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

const DRAWER_WIDTH = 260;

const FORM_LINKS = [
  {
    id: 'submit-claim',
    label: 'SUBMIT CLAIM',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSf92pH_02rAkYtdN2lTK0gCpc8jG17LjjPRJIcM-iikwHhJTA/viewform',
  },
  {
    id: 'pitch-story',
    label: 'PITCH A STORY',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLScWWMUMb7TgknW2HPLYV1MEwKQ2OrexB2mx8Mjkk04UU6rGsA/viewform',
  },
  {
    id: 'report-suspicious-content',
    label: 'REPORT SUSPICIOUS CONTENT',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSfni7gpHfer9_UEjrSEhFqkJWQGcUSOyfvULSr9YpRSlV5RLw/viewform',
  },
] as const;

export interface MenuItem {
  id: string;
  label: string;
  path?: string;
  children?: MenuItem[];
}

interface MenuDrawerProps {
  visible: boolean;
  onClose: () => void;
  activePath?: string;
  activeItemId?: string;
  onItemPress: (itemId: string, path?: string, label?: string) => void;
  menuItems?: MenuItem[];
}

const MENU_ITEMS: MenuItem[] = [
  { id: 'home', label: 'Home' },
  {
    id: 'about',
    label: 'About Us',
    children: [
      { id: 'about', label: 'About Us', path: '/about/about-us/' },
      { id: 'about-team', label: 'Team', path: '/about/team/' },
      { id: 'about-process', label: 'Process', path: '/about/process/' },
    ],
  },
  {
    id: 'fact-checks',
    label: 'Fact-checks',
    children: [
      { id: 'fc-all', label: 'All Fact-checks' },
      { id: 'fc-politics', label: 'FC Politics' },
      { id: 'fc-health', label: 'FC Health' },
      { id: 'fc-education', label: 'FC Education' },
      { id: 'fc-other', label: 'FC Other' },
    ],
  },
  {
    id: 'explainers',
    label: 'Explainers',
    children: [
      { id: 'ex-all', label: 'All Explainers' },
      { id: 'ex-politics', label: 'EX Politics' },
      { id: 'ex-health', label: 'EX Health' },
      { id: 'ex-education', label: 'EX Education' },
    ],
  },
  {
    id: 'data-sojo',
    label: 'Data | Sojo',
    children: [
      { id: 'data-stories', label: 'Data Stories', path: '/data-stories/' },
      {
        id: 'solution-stories',
        label: 'Solution Stories',
        path: '/solution-stories/',
      },
    ],
  },
  { id: 'documents', label: 'Documents' },
  { id: 'elections', label: 'Elections' },
  { id: 'blog', label: 'Blog' },
  { id: 'methodology', label: 'Methodology', path: '/methodology/' },
  {
    id: 'policies',
    label: 'Policies',
    children: [
      {
        id: 'editorial-policy',
        label: 'Editorial Policy',
        path: '/policies/editorial-policy/',
      },
      {
        id: 'staff-non-partisanship-policy',
        label: 'Staff Non-Partisanship Policy',
        path: '/policies/staff-non-partisanship-policy/',
      },
      {
        id: 'corrections-policy',
        label: 'Corrections Policy',
        path: '/policies/corrections-policy/',
      },
      {
        id: 'privacy-policy',
        label: 'Privacy Policy',
        path: '/policies/privacy-policy/',
      },
    ],
  },
  { id: 'contact', label: 'Contact Us' },
];

export const MenuDrawer: React.FC<MenuDrawerProps> = ({
  visible,
  onClose,
  activePath = '/',
  activeItemId,
  onItemPress,
  menuItems = MENU_ITEMS,
}) => {
  const { colors: themeColors } = useTheme();
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;
  const [expandedGroups, setExpandedGroups] = React.useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    if (visible) {
      setExpandedGroups({});
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -DRAWER_WIDTH,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slideAnim, overlayAnim]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -DRAWER_WIDTH,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(overlayAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  const handleOpenForm = (url: string) => {
    handleClose();
    setTimeout(() => {
      Linking.openURL(url).catch(error => {
        console.error('Failed to open form:', error);
      });
    }, 220);
  };

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Overlay */}
        <Animated.View style={[styles.overlay, { opacity: overlayAnim }]}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={handleClose}
          />
        </Animated.View>

        {/* Drawer - slides from LEFT */}
        <Animated.View
          style={[
            styles.drawer,
            {
              backgroundColor: themeColors.background.primary,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          {/* Close Button */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose} activeOpacity={0.7}>
              <Icon
                name="close-outline"
                size={30}
                color={themeColors.text.primary}
              />
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View
            style={[
              styles.menuDivider,
              { backgroundColor: themeColors.background.tertiary },
            ]}
          />

          {/* Menu Items */}
          <ScrollView
            style={styles.menuList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.menuListContent}
          >
            {menuItems.map((item, index) => {
              const hasChildren = item.children && item.children.length > 0;
              const hasActiveChild = Boolean(
                item.children?.some(
                  child =>
                    child.id === activeItemId ||
                    (!!child.path && child.path === activePath),
                ),
              );
              const isExpanded = expandedGroups[item.id] === true;
              const isActive = activeItemId
                ? activeItemId === item.id
                : activePath === item.path;

              return (
                <View key={item.id}>
                  <View
                    style={[styles.menuItem, isActive && styles.menuItemActive]}
                  >
                    {/* Label — always navigates */}
                    <TouchableOpacity
                      style={styles.menuItemRow}
                      onPress={() => {
                        onItemPress(item.id, item.path, item.label);
                        if (hasChildren) {
                          setExpandedGroups(prev => ({
                            ...prev,
                            [item.id]: prev[item.id] ?? true,
                          }));
                        }
                      }}
                      activeOpacity={0.7}
                    >
                      <Typography
                        variant="p"
                        color={
                          isActive ? Colors.white : themeColors.text.primary
                        }
                        style={styles.menuItemText}
                      >
                        {item.label}
                      </Typography>
                    </TouchableOpacity>

                    {/* Chevron — only toggles dropdown */}
                    {hasChildren && (
                      <TouchableOpacity
                        onPress={() =>
                          setExpandedGroups(prev => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        activeOpacity={0.7}
                        style={styles.chevronBtn}
                      >
                        <Icon
                          name={isExpanded ? 'chevron-up' : 'chevron-down'}
                          size={18}
                          color={
                            isActive ? Colors.white : themeColors.text.muted
                          }
                        />
                      </TouchableOpacity>
                    )}
                  </View>

                  {hasChildren &&
                    isExpanded &&
                    item.children!.map(child => {
                      const isChildActive = activeItemId
                        ? activeItemId === child.id
                        : activePath === child.path;
                      return (
                        <TouchableOpacity
                          key={child.id}
                          style={[
                            styles.subMenuItem,
                            isChildActive && styles.menuItemActive,
                          ]}
                          onPress={() =>
                            onItemPress(child.id, child.path, child.label)
                          }
                          activeOpacity={0.7}
                        >
                          <Typography
                            variant="p"
                            color={
                              isChildActive
                                ? Colors.white
                                : themeColors.text.secondary
                            }
                            style={styles.subMenuItemText}
                          >
                            {child.label}
                          </Typography>
                        </TouchableOpacity>
                      );
                    })}
                </View>
              );
            })}

            <View style={styles.formsSection}>
              <View style={styles.footerContent}>
                <Icon name="calendar-outline" size={28} color={Colors.accent} />
                <Typography
                  variant="span"
                  color={themeColors.text.primary}
                  style={styles.yearText}
                >
                  {new Date()
                    .toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })
                    .replace(/^(\d+)\s/, '$1. ')}
                </Typography>
              </View>

              {FORM_LINKS.map(form => (
                <TouchableOpacity
                  key={form.id}
                  style={styles.formButton}
                  onPress={() => handleOpenForm(form.url)}
                  activeOpacity={0.8}
                >
                  <Typography
                    variant="span"
                    color={Colors.white}
                    style={styles.formButtonText}
                    numberOfLines={1}
                  >
                    {form.label}
                  </Typography>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Footer with Calendar & Year */}
          <View
            style={[
              styles.footer,
              { borderTopColor: themeColors.background.tertiary },
            ]}
          >
            <View style={styles.copyrightContainer}>
              <Typography
                variant="span"
                color={themeColors.text.muted}
                style={styles.footerText}
              >
                © {new Date().getFullYear()} The ClarityDesk
              </Typography>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: Colors.white,
    paddingTop: 28,
  },
  header: {
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  menuList: {
    flex: 1,
  },
  menuListContent: {
    paddingBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  menuItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  menuItemActive: {
    backgroundColor: Colors.accent,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
  },
  subMenuItem: {
    paddingVertical: 12,
    paddingLeft: 40,
    paddingRight: 24,
  },
  subMenuItemText: {
    fontSize: 14,
    fontWeight: '400',
  },
  chevronBtn: {
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  menuDivider: {
    height: 1,
    marginBottom: 8,
  },
  formsSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 10,
  },
  formsHeading: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 4,
  },
  formButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formButtonText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: Colors.background.tertiary,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  footerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  copyrightContainer: {
    marginTop: 8,
    alignItems: 'center',
  },
  yearText: {
    fontSize: 16,
  },
  footerText: {
    fontSize: 15,
  },
});
