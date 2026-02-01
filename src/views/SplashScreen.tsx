/**
 * SplashScreen View
 * Welcome screen for ClarityDesk news app
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  useColorScheme,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Typography } from '../components';

interface SplashScreenProps {
  onGetStarted: () => void;
}

const { width, height } = Dimensions.get('window');

export const SplashScreen: React.FC<SplashScreenProps> = ({ onGetStarted }) => {
  const isDarkMode = useColorScheme() === 'dark';

  const containerStyle = [
    styles.container,
    { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' },
  ];

  return (
    <SafeAreaView style={containerStyle}>
      <View style={styles.content}>
        {/* Logo/Image Section */}
        <View style={styles.imageContainer}>
          <Image
            source={require('../assets/splash.jpg')}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
        <View style={styles.separator} />
        {/* Title */}
        <Typography variant="h2" style={styles.title}>
          Fact-checking the stories that matter
        </Typography>
        <View style={styles.separator} />

        {/* Description */}
        <Typography variant="p" style={styles.description}>
          We verify claims, explain complex issues, and promote accurate
          information to support informed public discourse.
        </Typography>
      </View>

      {/* Get Started Button */}
      <View style={styles.buttonContainer}>
        <Button
          title="Get Started"
          onPress={onGetStarted}
          variant="primary"
          style={styles.button}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    textAlign: 'center',
  },
  imageContainer: {
    marginBottom: 32,
    marginHorizontal: 24,
  },
  image: {
    width: width - 48,
    height: height * 0.5,
  },
  separator: {
    height: 1,
    width: '100%',
    backgroundColor: '#E3E7EC',
  },
  title: {
    borderBlockColor: '#09324C',
    marginVertical: 20,
    textAlign: 'center',
    letterSpacing: 1,
  },
  description: {
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 30,
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  button: {
    width: '100%',
    paddingTop: 20,
  },
});
