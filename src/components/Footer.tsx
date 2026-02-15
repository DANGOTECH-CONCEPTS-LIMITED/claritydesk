import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const footerText = `This App was developed with the financial support of the Election Civic Tech Fund of AfricTivistes. Its contents are the sole responsibility of the Excellence Foundation for South Sudan and do not necessarily reflect the views of AfricTivistes. This Fund is carried out within the AHEAD Africa and Digitalise Youth projects.`;

export const Footer = () => (
  <View style={styles.container}>
    <Text style={styles.text}>{footerText}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderTopWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  text: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
});
