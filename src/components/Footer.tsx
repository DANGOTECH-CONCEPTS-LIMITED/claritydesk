import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../utils/ThemeContext';

const footerText = `This App was developed with the financial support of the Election Civic Tech Fund of AfricTivistes. Its contents are the sole responsibility of the Excellence Foundation for South Sudan and do not necessarily reflect the views of AfricTivistes. This Fund is carried out within the AHEAD Africa and Digitalise Youth projects.`;

export const Footer = () => {
  const { colors } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary, borderColor: colors.background.tertiary }]}> 
      <TouchableOpacity 
        style={styles.headerButton}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <Text style={[styles.title, { color: colors.text.primary }]}>About This App</Text>
        <Icon 
          name={isExpanded ? 'chevron-up' : 'chevron-down'} 
          size={18} 
          color={colors.text.secondary} 
        />
      </TouchableOpacity>
      
      {isExpanded && (
        <Text style={[styles.text, { color: colors.text.secondary }]}>{footerText}</Text>
      )}
      
      <Text style={[styles.copyright, { color: colors.text.muted }]}>
        © {new Date().getFullYear()} ClarityDesk. All rights reserved.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderTopWidth: 1,
    marginTop: 24,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  text: {
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'left',
    marginTop: 12,
    marginBottom: 8,
  },
  copyright: {
    fontSize: 10,
    textAlign: 'center',
    marginTop: 8,
  },
});
