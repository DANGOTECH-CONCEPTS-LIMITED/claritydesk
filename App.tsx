/**
 * ClarityDesk - React Native App
 * Using Controller Architecture Pattern (add-property pattern)
 *
 * @format
 */

import React, { useState } from 'react';
import {
  StatusBar,
  View,
  StyleSheet,
  Alert,
  Text,
  TextInput,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/utils/ThemeContext';
import { HomeView } from './src/views/HomeView';
import { FactChecksView } from './src/views/FactChecksView';
import { FactCheckDetailView } from './src/views/FactCheckDetailView';
import { SplashScreen } from './src/views/SplashScreen';
import { AboutView } from './src/views/AboutView';
import { ExplainersView } from './src/views/ExplainersView';
import { FCPoiliticsView } from './src/views/FCPoliticsView';
import { DataSojoView } from './src/views/DataSojoView';
import { ElectionsView } from './src/views/ElectionsView';
import { BlogView } from './src/views/BlogView';
import { BlogDetailView } from './src/views/BlogDetailView';
import { PoliciesView } from './src/views/PoliciesView';
import { ContactView } from './src/views/ContactView';
import { SettingsView } from './src/views/SettingsView';
import { DocumentsView } from './src/views/DocumentsView';
import { DocumentDetailView } from './src/views/DocumentDetailView';
import { DataSojoDetailView } from './src/views/DataSojoDetailView';
import { TopNavbar } from './src/components/TopNavbar';
import { BottomNavbar, TabName } from './src/components/BottomNavbar';
import { NotificationDrawer } from './src/components/NotificationDrawer';
import { MenuDrawer } from './src/components/MenuDrawer';

const GLOBAL_FONT_FAMILY = 'Inter';

const TextConstructor = Text as unknown as { defaultProps?: { style?: any } };
const TextInputConstructor = TextInput as unknown as { defaultProps?: { style?: any } };

if (TextConstructor.defaultProps == null) {
  TextConstructor.defaultProps = {};
}

TextConstructor.defaultProps.style = [TextConstructor.defaultProps.style, { fontFamily: GLOBAL_FONT_FAMILY }];

if (TextInputConstructor.defaultProps == null) {
  TextInputConstructor.defaultProps = {};
}

TextInputConstructor.defaultProps.style = [
  TextInputConstructor.defaultProps.style,
  { fontFamily: GLOBAL_FONT_FAMILY },
];

type Screen =
  | 'home'
  | 'factChecks'
  | 'factCheckDetail'
  | 'about'
  | 'explainers'
  | 'fcPolitics'
  | 'dataSojo'
  | 'dataSojoDetail'
  | 'documents'
  | 'documentDetail'
  | 'elections'
  | 'blog'
  | 'blogDetail'
  | 'policies'
  | 'contact'
  | 'settings';

function AppContent() {
  const { darkMode, colors } = useTheme();
  const [showSplash, setShowSplash] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [selectedDataSojoArticle, setSelectedDataSojoArticle] = useState<any>(null);
  const [selectedBlogPost, setSelectedBlogPost] = useState<any>(null);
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
      case 'documents':
        setCurrentScreen('documents');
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
  };

  const handleArticlePress = (articleId: string) => {
    setSelectedArticleId(articleId);
    setCurrentScreen('factCheckDetail');
  };

  const handleBackToFactChecks = () => {
    setSelectedArticleId(null);
    setCurrentScreen('factChecks');
  };

  const handleBackToHome = () => {
    setSelectedArticleId(null);
    setCurrentScreen('home');
  };

  const handleViewAllDataSojo = () => {
    setCurrentScreen('dataSojo');
  };

  const handleDataSojoPress = (article: any) => {
    setSelectedDataSojoArticle(article);
    setCurrentScreen('dataSojoDetail');
  };

  const handleBackToDataSojo = () => {
    setSelectedDataSojoArticle(null);
    setCurrentScreen('dataSojo');
  };

  const handleBlogPostPress = (post: any) => {
    setSelectedBlogPost(post);
    setCurrentScreen('blogDetail');
  };

  const handleBackToBlog = () => {
    setSelectedBlogPost(null);
    setCurrentScreen('blog');
  };

  const handleDocumentPreview = (document: any) => {
    setSelectedDocument(document);
    setCurrentScreen('documentDetail');
  };

  const handleBackToDocuments = () => {
    setSelectedDocument(null);
    setCurrentScreen('documents');
  };

  const handleTabPress = (tab: TabName) => {
    setActiveTab(tab);
    if (tab === 'home') {
      setCurrentScreen('home');
    } else if (tab === 'documents') {
      setCurrentScreen('documents');
    } else if (tab === 'elections') {
      setCurrentScreen('elections');
    } else if (tab === 'settings') {
      setCurrentScreen('settings');
    } else {
      Alert.alert('Navigation', `Navigating to ${tab}`);
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'factCheckDetail':
        return selectedArticleId ? (
          <FactCheckDetailView
            articleId={selectedArticleId}
            onBack={handleBackToFactChecks}
          />
        ) : (
          <FactChecksView onBack={handleBackToHome} />
        );
      case 'factChecks':
        return <FactChecksView onBack={handleBackToHome} onArticlePress={handleArticlePress} />;
      case 'about':
        return <AboutView onBack={handleBackToHome} />;
      case 'explainers':
        return <ExplainersView onBack={handleBackToHome} />;
      case 'fcPolitics':
        return <FCPoiliticsView onBack={handleBackToHome} />;
      case 'dataSojoDetail':
        return selectedDataSojoArticle ? (
          <DataSojoDetailView article={selectedDataSojoArticle} onBack={handleBackToDataSojo} />
        ) : (
          <DataSojoView onBack={handleBackToHome} />
        );
      case 'dataSojo':
        return <DataSojoView onBack={handleBackToHome} onArticlePress={handleDataSojoPress} />;
      case 'documentDetail':
        return selectedDocument ? (
          <DocumentDetailView document={selectedDocument} onBack={handleBackToDocuments} />
        ) : (
          <DocumentsView onBack={handleBackToHome} onDocumentPress={handleDocumentPreview} />
        );
      case 'documents':
        return <DocumentsView onBack={handleBackToHome} onDocumentPress={handleDocumentPreview} />;
      case 'elections':
        return <ElectionsView onBack={handleBackToHome} />;
      case 'blogDetail':
        return selectedBlogPost ? (
          <BlogDetailView post={selectedBlogPost} onBack={handleBackToBlog} />
        ) : (
          <BlogView onBack={handleBackToHome} onPostPress={handleBlogPostPress} />
        );
      case 'blog':
        return <BlogView onBack={handleBackToHome} onPostPress={handleBlogPostPress} />;
      case 'policies':
        return <PoliciesView onBack={handleBackToHome} />;
      case 'contact':
        return <ContactView onBack={handleBackToHome} />;
      case 'settings':
        return <SettingsView onNavigate={(screen) => {
          if (screen === 'contact') { setCurrentScreen('contact'); }
          else if (screen === 'about') { setCurrentScreen('about'); }
          else if (screen === 'policies') { setCurrentScreen('policies'); }
          else { Alert.alert('Navigation', `Navigating to ${screen}`); }
        }} />;
      default:
        return <HomeView 
          onViewAll={handleViewAllFactChecks} 
          onArticlePress={handleArticlePress}
          onViewDataSojo={handleViewAllDataSojo}
          onDataSojoPress={handleDataSojoPress}
        />;
    }
  };

  return (
    <>
      <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} />
      {showSplash ? (
        <SplashScreen onGetStarted={handleGetStarted} />
      ) : (
        <SafeAreaView
          style={[styles.container, { backgroundColor: colors.background.primary }]}
          edges={['top', 'bottom']}
        >
          <TopNavbar
            onMenuPress={handleMenuPress}
            onNotificationPress={handleNotificationPress}
            notificationCount={3}
          />
          <View style={[styles.content, { backgroundColor: colors.background.primary }]}>
            {renderScreen()}
          </View>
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
    </>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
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
