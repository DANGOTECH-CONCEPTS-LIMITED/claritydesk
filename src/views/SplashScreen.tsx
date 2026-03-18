/**
 * SplashScreen View
 * Welcome screen for ClarityDesk news app
 */

import React from 'react';
import { View, StyleSheet, Dimensions, StatusBar } from 'react-native';
import { Button, Typography } from '../components';
import Logo from '../assets/removebg-preview.svg';

interface SplashScreenProps {
  onGetStarted: () => void;
}

const { width } = Dimensions.get('window');

export const SplashScreen: React.FC<SplashScreenProps> = ({ onGetStarted }) => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#44ADB5" />

      {/* Logo Section */}
      <View style={styles.logoSection}>
        <Logo width={130} height={130} />
      </View>

      {/* Text & Button Section */}
      <View style={styles.bottomSection}>
        <Typography variant="h2" color="#07273F" style={styles.tagline}>
          See the facts, Find the fix
        </Typography>

        <Typography variant="p" color="#2D3035" style={styles.description}>
          We verify claims, explain complex issues and promote accurate
          information to support informed public discourse.
        </Typography>

        <Button
          title="Getting Started"
          onPress={onGetStarted}
          variant="primary"
          style={styles.button}
          textStyle={styles.buttonText}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#44ADB5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  brandName: {
    marginTop: 12,
    letterSpacing: 2,
    fontWeight: 'bold',
  },
  bottomSection: {
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  tagline: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: 'bold',
  },
  description: {
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    fontSize: 14,
  },
  button: {
    backgroundColor: '#09324C',
    borderRadius: 10,
    paddingVertical: 16,
    width: width - 64,
    marginTop: 200,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
