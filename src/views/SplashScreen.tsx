/**
 * SplashScreen View
 * Welcome screen for ClarityDesk news app
 */

import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { Typography } from '../components';
import Logo from '../assets/removebg-preview.svg';
import {
  prefetchAllData,
  type PrefetchStatus,
} from '../services/PrefetchService';

interface SplashScreenProps {
  onGetStarted: () => void;
}

const STATUS_LABEL: Record<PrefetchStatus, string> = {
  idle: '',
  loading: 'Loading content\u2026',
  done: 'Content ready \u2713',
  offline: 'Offline \u2014 cached content will be shown',
};

export const SplashScreen: React.FC<SplashScreenProps> = ({ onGetStarted }) => {
  const [prefetchStatus, setPrefetchStatus] = useState<PrefetchStatus>('idle');
  const hasAdvancedRef = useRef(false);
  const onGetStartedRef = useRef(onGetStarted);

  useEffect(() => {
    onGetStartedRef.current = onGetStarted;
  }, [onGetStarted]);

  useEffect(() => {
    prefetchAllData(setPrefetchStatus);
    const fallbackTimer = setTimeout(() => {
      if (hasAdvancedRef.current) {
        return;
      }

      hasAdvancedRef.current = true;
      onGetStartedRef.current();
    }, 2200);

    return () => {
      clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    if (
      (prefetchStatus === 'done' || prefetchStatus === 'offline') &&
      !hasAdvancedRef.current
    ) {
      hasAdvancedRef.current = true;
      onGetStartedRef.current();
    }
  }, [prefetchStatus]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#44ADB5" />

      {/* Logo Section */}
      <View style={styles.logoSection}>
        <Logo width={130} height={130} />
      </View>

      {/* Text Section */}
      <View style={styles.bottomSection}>
        <Typography variant="h2" color="#07273F" style={styles.tagline}>
          See the Facts. Find the Fix.
        </Typography>

        <Typography variant="p" color="#2D3035" style={styles.description}>
          We verify claims, explain complex issues and promote accurate
          information to support informed public discourse.
        </Typography>

        {prefetchStatus !== 'idle' && (
          <Typography
            variant="span"
            color={prefetchStatus === 'done' ? '#07273F' : '#2D3035'}
            style={styles.statusLabel}
          >
            {STATUS_LABEL[prefetchStatus]}
          </Typography>
        )}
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
    marginBottom: 12,
    fontSize: 14,
  },
  statusLabel: {
    marginTop: 8,
    fontSize: 12,
    opacity: 0.75,
    textAlign: 'center',
  },
});
