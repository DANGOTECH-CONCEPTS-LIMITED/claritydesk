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
import { FactChecksView } from './src/views/FactChecksView';
import { SplashScreen } from './src/views/SplashScreen';
import { AboutView } from './src/views/AboutView';
import { ExplainersView } from './src/views/ExplainersView';
import { FCPoiliticsView } from './src/views/FCPoliticsView';
import { DataSojoView } from './src/views/DataSojoView';
import { ElectionsView } from './src/views/ElectionsView';
import { BlogView } from './src/views/BlogView';
import { PoliciesView } from './src/views/PoliciesView';
import { ContactView } from './src/views/ContactView';
import { TopNavbar } from './src/components/TopNavbar';
import { BottomNavbar, TabName } from './src/components/BottomNavbar';
import { NotificationDrawer } from './src/components/NotificationDrawer';
import { MenuDrawer } from './src/components/MenuDrawer';

type Screen =
  | 'home'
  | 'factChecks'
  | 'about'
  | 'explainers'
  | 'fcPolitics'
  | 'dataSojo'
  | 'elections'
  | 'blog'
  | 'policies'
  | 'contact';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [showSplash, setShowSplash] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const handleGetStarted = () => {
    setShowSplash(false);
  };

  const handleMenuPress = () => {
    setShowMenu(true);
  };

  const handleNotificationPress = () => {
    setShowNotifications(true);
  };

  const handleMenuItemPress = (itemId: string) => {
    setShowMenu(false);
    switch (itemId) {
      case 'home':
        setCurrentScreen('home');
        setActiveTab('home');
        break;
      case 'about':
        setCurrentScreen('about');
        break;
      case 'fact-checks':
        setCurrentScreen('factChecks');
        setActiveTab('documents');
        break;
      case 'explainers':
        setCurrentScreen('explainers');
        break;
      case 'fc-politics':
        setCurrentScreen('fcPolitics');
        break;
      case 'data-sojo':
        setCurrentScreen('dataSojo');
        break;
      case 'elections':
        setCurrentScreen('elections');
        break;
      case 'blog':
        setCurrentScreen('blog');
        break;
      case 'policies':
        setCurrentScreen('policies');
        break;
      case 'contact':
        setCurrentScreen('contact');
        break;
      default:
        Alert.alert('Navigation', `Navigating to ${itemId}`);
    }
  };

  const handleViewAllFactChecks = () => {
    setCurrentScreen('factChecks');
    setActiveTab('documents');
  };

  const handleBackToHome = () => {
    setCurrentScreen('home');
    setActiveTab('home');
  };

  const handleTabPress = (tab: TabName) => {
    setActiveTab(tab);
    if (tab === 'home') {
      setCurrentScreen('home');
    } else if (tab === 'documents') {
      setCurrentScreen('factChecks');
    } else if (tab === 'elections') {
      setCurrentScreen('elections');
    } else {
      Alert.alert('Navigation', `Navigating to ${tab}`);
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'factChecks':
        return <FactChecksView onBack={handleBackToHome} />;
      case 'about':
        return <AboutView onBack={handleBackToHome} />;
      case 'explainers':
        return <ExplainersView onBack={handleBackToHome} />;
      case 'fcPolitics':
        return <FCPoiliticsView onBack={handleBackToHome} />;
      case 'dataSojo':
        return <DataSojoView onBack={handleBackToHome} />;
      case 'elections':
        return <ElectionsView onBack={handleBackToHome} />;
      case 'blog':
        return <BlogView onBack={handleBackToHome} />;
      case 'policies':
        return <PoliciesView onBack={handleBackToHome} />;
      case 'contact':
        return <ContactView onBack={handleBackToHome} />;
      default:
        return <HomeView onViewAll={handleViewAllFactChecks} />;
    }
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
          <View style={styles.content}>{renderScreen()}</View>
          <BottomNavbar activeTab={activeTab} onTabPress={handleTabPress} />

          {/* Drawers */}
          <NotificationDrawer
            visible={showNotifications}
            onClose={() => setShowNotifications(false)}
            onMarkAllRead={() => {}}
          />
          <MenuDrawer
            visible={showMenu}
            onClose={() => setShowMenu(false)}
            activeItem={currentScreen === 'factChecks' ? 'fact-checks' : currentScreen}
            onItemPress={handleMenuItemPress}
          />
        </SafeAreaView>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});

export default App;
