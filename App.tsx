/**
 * ClarityDesk - React Native App
 * Using Controller Architecture Pattern (add-property pattern)
 *
 * @format
 */

import React, { useState } from 'react';
import {
  StatusBar,
  useColorScheme,
  View,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { HomeView } from './src/views/HomeView';
import { SplashScreen } from './src/views/SplashScreen';
import { TopNavbar } from './src/components/TopNavbar';
import { BottomNavbar, TabName } from './src/components/BottomNavbar';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<TabName>('home');

  const handleGetStarted = () => {
    setShowSplash(false);
  };

  const handleMenuPress = () => {
    Alert.alert('Menu', 'Menu pressed');
  };

  const handleNotificationPress = () => {
    Alert.alert('Notifications', 'Notifications pressed');
  };

  const handleTabPress = (tab: TabName) => {
    setActiveTab(tab);
    // TODO: Navigate to different views based on tab
    Alert.alert('Navigation', `Navigating to ${tab}`);
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {showSplash ? (
        <SplashScreen onGetStarted={handleGetStarted} />
      ) : (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
          <TopNavbar
            onMenuPress={handleMenuPress}
            onNotificationPress={handleNotificationPress}
            notificationCount={3}
          />
          <View style={styles.content}>
            <HomeView />
          </View>
          <BottomNavbar activeTab={activeTab} onTabPress={handleTabPress} />
        </SafeAreaView>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});

export default App;
