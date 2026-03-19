/**
 * Contents View Component
 * Displays document table of contents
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
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';
import { Footer } from '../components/Footer';
import { WhatsAppFAB } from '../components/WhatsAppFAB';

interface ContentItem {
  id: string;
  number: string;
  title: string;
}

interface ContentsViewProps {
  onBack: () => void;
  onSectionPress?: (sectionId: string) => void;
}

const CONTENTS: ContentItem[] = [
  { id: '1', number: '1', title: 'National Climate Change Response Strategy' },
  { id: '2', number: '2', title: 'Renewable Energy Development Plan' },
  { id: '3', number: '3', title: 'Forest Conservation and Reforestation' },
  { id: '4', number: '4', title: 'Sustainable Agriculture Framework' },
  { id: '5', number: '5', title: 'Urban Climate Resilience Guidelines' },
];

export const ContentsView: React.FC<ContentsViewProps> = ({
  onBack,
  onSectionPress,
}) => {
  const { colors } = useTheme();

  const handleSectionPress = (sectionId: string) => {
    if (onSectionPress) {
      onSectionPress(sectionId);
    } else {
      // Default behavior - navigate to section
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background.secondary },
      ]}
    >
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Typography
            variant="h2"
            color={Colors.primary}
            style={styles.headerTitle}
          >
            CONTENTS
          </Typography>
        </View>

        {/* Top Divider */}
        <View
          style={[
            styles.sectionDivider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        {/* Contents Card */}
        <View
          style={[styles.card, { backgroundColor: colors.background.primary }]}
        >
          {CONTENTS.map((item, index) => (
            <React.Fragment key={item.id}>
              <TouchableOpacity
                style={styles.contentItem}
                onPress={() => handleSectionPress(item.id)}
                activeOpacity={0.7}
              >
                <View style={styles.contentLeft}>
                  <View style={styles.numberBadge}>
                    <Typography
                      variant="p"
                      color={Colors.white}
                      style={styles.numberText}
                    >
                      {item.number}
                    </Typography>
                  </View>
                  <Typography
                    variant="p"
                    color={colors.text.primary}
                    style={styles.contentTitle}
                  >
                    {item.title}
                  </Typography>
                </View>
                <Icon
                  name="chevron-forward"
                  size={20}
                  color={colors.text.muted}
                />
              </TouchableOpacity>
              {index < CONTENTS.length - 1 && (
                <View
                  style={[
                    styles.divider,
                    { backgroundColor: colors.background.tertiary },
                  ]}
                />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* Bottom Divider */}
        <View
          style={[
            styles.sectionDivider,
            { backgroundColor: colors.background.tertiary },
          ]}
        />

        {/* Footer */}
        <View style={styles.footer}>
          <Typography
            variant="span"
            color={colors.text.muted}
            style={styles.footerText}
          >
            ClarityDesk 2025
          </Typography>
        </View>
        <Footer />
      </ScrollView>

      {/* Back Button - Absolute Positioned */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={onBack}
        activeOpacity={0.7}
      >
        <Icon name="arrow-back" size={22} color={Colors.primary} />
      </TouchableOpacity>

      {/* WhatsApp FAB */}
      <WhatsAppFAB style={styles.fab} iconSize={26} activeOpacity={0.85} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  card: {
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  contentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  contentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  numberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  numberText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  contentTitle: {
    flex: 1,
  },
  divider: {
    height: 1,
  },
  sectionDivider: {
    height: 1,
    marginHorizontal: 16,
  },
  footer: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#25D366',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
});
