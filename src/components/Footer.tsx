import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../utils/ThemeContext';

const footerText = `This App was developed with the financial support of the Election Civic Tech Fund of AfricTivistes. Its contents are the sole responsibility of the Excellence Foundation for South Sudan and do not necessarily reflect the views of AfricTivistes. This Fund is carried out within the AHEAD Africa and Digitalise Youth projects.`;

export const Footer = () => {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary, borderColor: colors.background.tertiary }]}> 
      <Text style={[styles.text, { color: colors.text.secondary }]}>{footerText}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderTopWidth: 1,
    alignItems: 'center',
    marginTop: 20,
  },
  text: {
    fontSize: 12,
    textAlign: 'center',
  },
});
