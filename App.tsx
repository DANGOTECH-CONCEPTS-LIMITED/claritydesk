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
  BackHandler,
  Linking,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/utils/ThemeContext';
import { HomeView } from './src/views/HomeView';
import { FactChecksView } from './src/views/FactChecksView';
import { FactCheckDetailView } from './src/views/FactCheckDetailView';
import { SplashScreen } from './src/views/SplashScreen';
import { ExplainersView } from './src/views/ExplainersView';
import { ExplainerDetailView } from './src/views/ExplainerDetailView';
import { FCPoiliticsView } from './src/views/FCPoliticsView';
import { DataSojoView } from './src/views/DataSojoView';
import { ElectionsView } from './src/views/ElectionsView';
import { BlogView } from './src/views/BlogView';
import { BlogDetailView } from './src/views/BlogDetailView';
import { SettingsView } from './src/views/SettingsView';
import { AboutViewNew } from './src/views/AboutViewNew';
import { TeamView } from './src/views/TeamView';
import { ContactViewNew } from './src/views/ContactViewNew';
import { PoliciesViewNew } from './src/views/PoliciesViewNew';
import { EditorialPolicyView } from './src/views';
import { StaffNonPartisanshipPolicyView } from './src/views';
import { CorrectionsPolicyView } from './src/views';
import { PrivacyPolicyView } from './src/views';
import { OwnershipFundingView } from './src/views';
import { DocumentsView } from './src/views/DocumentsView';
import { DocumentDetailView } from './src/views/DocumentDetailView';
import { DataSojoDetailView } from './src/views/DataSojoDetailView';
import { WordPressPageView } from './src/views/WordPressPageView';
import { SavedForOfflineView } from './src/views/SavedForOfflineView';
import { MethodologyView } from './src/views/MethodologyView';
import { ProcessView } from './src/views/ProcessView';
import { BottomNavbar, TabName } from './src/components/BottomNavbar';
import { NotificationDrawer } from './src/components/NotificationDrawer';
import { MenuDrawer } from './src/components/MenuDrawer';
import { TopNavbar } from './src/components/TopNavbar';
import { TipOfTheDayModal } from './src/components/TipOfTheDayModal';
import { OfflineModal } from './src/components/OfflineModal';
import { useNetworkStatus } from './src/hooks/useNetworkStatus';
import { useTipOfTheDay } from './src/hooks/useTipOfTheDay';
import { useMenu } from './src/hooks/useMenu';
import { useNotifications } from './src/hooks/useNotifications';
import { fetchRepositoryDocumentById } from './src/services';
import analytics from '@react-native-firebase/analytics';
import type { MenuItem } from './src/types';

const GLOBAL_FONT_FAMILY = 'Inter';

const TextConstructor = Text as unknown as { defaultProps?: { style?: any } };
const TextInputConstructor = TextInput as unknown as {
  defaultProps?: { style?: any };
};

if (TextConstructor.defaultProps == null) {
  TextConstructor.defaultProps = {};
}

TextConstructor.defaultProps.style = [
  TextConstructor.defaultProps.style,
  { fontFamily: GLOBAL_FONT_FAMILY },
];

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
  | 'team'
  | 'contact'
  | 'policies'
  | 'explainers'
  | 'explainerDetail'
  | 'fcPolitics'
  | 'dataSojo'
  | 'dataSojoDetail'
  | 'documents'
  | 'documentDetail'
  | 'elections'
  | 'electionDetail'
  | 'blog'
  | 'blogDetail'
  | 'settings'
  | 'wordpressPage'
  | 'savedForOffline'
  | 'methodology'
  | 'process'
  | 'editorialPolicy'
  | 'staffNonPartisanshipPolicy'
  | 'correctionsPolicy'
  | 'privacyPolicy'
  | 'ownershipFunding';

type DocumentFilterKey =
  | 'all'
  | 'Press Releases'
  | 'Circulars'
  | 'Legislations'
  | 'Reports'
  | 'Academics'
  | 'Other Publications';

function AppContent() {
  const { darkMode, colors } = useTheme();
  const { isOffline } = useNetworkStatus();
  const { tip, loading: tipLoading } = useTipOfTheDay();
  const { menuItems } = useMenu();

  const handleNotificationTapped = React.useCallback(
    ({
      type,
      postId,
      url,
    }: {
      type: string;
      postId?: string;
      url?: string;
    }) => {
      setShowSplash(false);

      if (type === 'post' && postId) {
        // Extract the WordPress URI path from the full URL (e.g. /fact-checks/some-slug/)
        const uri = url ? url.replace(/^https?:\/\/[^/]+/, '') : undefined;
        setPreviousScreen('home');
        setArticleHistory([]);
        setSelectedArticleId(postId);
        if (uri) {
          setSelectedArticleInitialUri(uri);
        }
        setActiveMenuItemId('home');
        setActiveMenuPath('/');
        setActiveTab('home');
        setCurrentScreen('factCheckDetail');
      } else if (type === 'repository' && postId) {
        // Navigate to documents immediately, then deep-link to the exact document
        setDocumentFilter('all');
        setActiveMenuItemId('documents');
        setActiveMenuPath('/documents/');
        setActiveTab('documents');
        setCurrentScreen('documents');
        // Async: fetch the document and open its detail view
        (async () => {
          try {
            const item = await fetchRepositoryDocumentById(postId);
            if (!item) {
              return;
            }
            // Map REST item → DocumentData (mirrors mapRestDocToDocument in DocumentsView)
            const stripHtmlInline = (html: string) =>
              (html || '').replace(/<[^>]*>/g, '').trim();
            const rawTitle =
              typeof item.title === 'string'
                ? item.title
                : item.title?.rendered ?? '';
            const title =
              stripHtmlInline(rawTitle)
                .replace(/&#\d+;|&[a-z]+;/gi, c => {
                  const map: Record<string, string> = {
                    '&#8211;': '–',
                    '&#8212;': '—',
                    '&amp;': '&',
                    '&lt;': '<',
                    '&gt;': '>',
                    '&quot;': '"',
                  };
                  return map[c] ?? c;
                })
                .trim() ||
              item.slug ||
              'Document';
            const classList: string[] = item.class_list || [];
            const pubClass = classList.find((c: string) =>
              c.startsWith('publication_type-'),
            );
            const rawCat = pubClass
              ? pubClass.replace('publication_type-', '').replace(/-/g, ' ')
              : '';
            const mapCat = (raw: string) => {
              const l = raw.toLowerCase();
              if (l.includes('press')) {
                return 'Press Releases' as const;
              }
              if (l.includes('circular')) {
                return 'Circulars' as const;
              }
              if (l.includes('legisl')) {
                return 'Legislations' as const;
              }
              if (l.includes('report')) {
                return 'Reports' as const;
              }
              if (l.includes('academic')) {
                return 'Academics' as const;
              }
              return 'Other Publications' as const;
            };
            const attachments: any[] =
              item._embedded?.['wp:attachment']?.[0] || [];
            const pdfAttach = Array.isArray(attachments)
              ? attachments.find(
                  (a: any) =>
                    a.mime_type === 'application/pdf' ||
                    (typeof a.source_url === 'string' &&
                      a.source_url.endsWith('.pdf')),
                )
              : null;
            const doc = {
              id: String(item.id),
              title,
              description:
                stripHtmlInline(item.excerpt?.rendered) ||
                stripHtmlInline(
                  (item.content?.rendered || '').substring(0, 300),
                ) ||
                '',
              content: stripHtmlInline(item.content?.rendered) || '',
              category: mapCat(rawCat),
              source: item._embedded?.author?.[0]?.name || 'ClarityDesk',
              size: 'N/A',
              pages: 0,
              date: item.date
                ? new Date(item.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recent',
              verified: true,
              previewUrl: pdfAttach?.source_url || item.link || '',
            };
            setSelectedDocument(doc);
            setCurrentScreen('documentDetail');
          } catch (e) {
            console.log('[Notification] Failed to load document:', e);
          }
        })();
      } else if (type === 'repository') {
        setDocumentFilter('all');
        setActiveMenuItemId('documents');
        setActiveMenuPath('/documents/');
        setActiveTab('documents');
        setCurrentScreen('documents');
      } else {
        setActiveMenuItemId('home');
        setActiveMenuPath('/');
        setActiveTab('home');
        setCurrentScreen('home');
      }
    },
    [],
  );

  const { notifications, markAllRead, unreadCount } = useNotifications(
    handleNotificationTapped,
  );

  // Log menu items to see their structure
  React.useEffect(() => {
    if (menuItems && menuItems.length > 0) {
      console.log('>>> MENU ITEMS LOADED:', JSON.stringify(menuItems, null, 2));
    }
  }, [menuItems]);

  const [showSplash, setShowSplash] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [previousScreen, setPreviousScreen] = useState<Screen>('home'); // Track previous screen for back navigation
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(
    null,
  );
  const [articleHistory, setArticleHistory] = useState<string[]>([]); // Track article navigation history
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [activeMenuItemId, setActiveMenuItemId] = useState<string>('home');
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [selectedArticleInitialUri, setSelectedArticleInitialUri] = useState<
    string | undefined
  >(undefined);
  const [selectedDataSojoArticle, setSelectedDataSojoArticle] =
    useState<any>(null);
  const [selectedBlogPost, setSelectedBlogPost] = useState<any>(null);
  const [selectedElectionPost, setSelectedElectionPost] = useState<any>(null);
  const [selectedExplainerArticle, setSelectedExplainerArticle] =
    useState<any>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showTip, setShowTip] = useState(true);
  const [factCheckFilter, setFactCheckFilter] = useState<string | undefined>(
    undefined,
  );
  const [explainerFilter, setExplainerFilter] = useState<string | undefined>(
    undefined,
  );
  const [dataSojoFilter, setDataSojoFilter] = useState<
    'data-stories' | 'solution-stories' | 'all'
  >('all');
  const [documentFilter, setDocumentFilter] =
    useState<DocumentFilterKey>('all');
  const [selectedWordPressPageId, setSelectedWordPressPageId] = useState<
    number | undefined
  >(undefined);
  const [selectedWordPressPagePath, setSelectedWordPressPagePath] = useState<
    string | undefined
  >(undefined);
  const [activeMenuPath, setActiveMenuPath] = useState<string>('/');

  const normalizeTaxonomyValue = (value?: string) =>
    (value || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();

  const isElectionFactCheckPost = (post: any) => {
    const tagValues = (post?.tags?.nodes || []).flatMap((tag: any) => [
      normalizeTaxonomyValue(tag.slug),
      normalizeTaxonomyValue(tag.name),
    ]);
    const categoryValues = (post?.categories?.nodes || []).flatMap(
      (category: any) => [
        normalizeTaxonomyValue(category.slug),
        normalizeTaxonomyValue(category.name),
      ],
    );

    return [...tagValues, ...categoryValues].some(
      value =>
        value.includes('fact check') ||
        value.includes('factcheck') ||
        value.startsWith('fc '),
    );
  };

  const getDocumentFilterFromMenuItem = (
    itemId?: string,
    path?: string,
    label?: string,
  ): DocumentFilterKey | null => {
    const haystack = [itemId, path, label]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    if (haystack.includes('press')) return 'Press Releases';
    if (haystack.includes('circular')) return 'Circulars';
    if (haystack.includes('legisl')) return 'Legislations';
    if (haystack.includes('report')) return 'Reports';
    if (haystack.includes('academic')) return 'Academics';
    if (haystack.includes('publication') || haystack.includes('other')) {
      return 'Other Publications';
    }

    const isRepositoryMenuItem =
      haystack.includes('repository') ||
      haystack.includes('/repository') ||
      haystack.includes('document');

    if (!isRepositoryMenuItem) {
      return null;
    }

    return 'all';
  };

  const handleGetStarted = () => {
    setShowSplash(false);
  };

  const handleMenuPress = () => {
    setShowMenu(true);
  };

  const handleNotificationPress = () => {
    setShowNotifications(true);
  };

  const handleMenuItemPress = (
    itemId: string,
    path?: string,
    label?: string,
  ) => {
    setShowMenu(false);
    setActiveMenuItemId(itemId);

    console.log('>>> MENU ITEM PRESSED:', { itemId, path, label });

    const labelLower = label?.toLowerCase() ?? '';
    const repositoryFilter = getDocumentFilterFromMenuItem(itemId, path, label);

    if (repositoryFilter) {
      setDocumentFilter(repositoryFilter);
      setActiveMenuPath(path ?? '/documents/');
      setCurrentScreen('documents');
      return;
    }

    // Intercept by label first — this works regardless of the WordPress slug
    if (labelLower === 'methodology') {
      setActiveMenuPath(path ?? '/methodology/');
      setCurrentScreen('methodology');
      return;
    }
    if (labelLower === 'process') {
      setActiveMenuPath(path ?? '/about/process/');
      setCurrentScreen('process');
      return;
    }
    if (labelLower === 'team') {
      setActiveMenuPath(path ?? '/about/team/');
      setCurrentScreen('team');
      return;
    }
    if (labelLower === 'editorial policy') {
      setActiveMenuPath(path ?? '/policies/editorial-policy/');
      setCurrentScreen('editorialPolicy');
      return;
    }
    if (
      labelLower === 'staff non-partisanship policy' ||
      labelLower === 'staff non-partnership policy' ||
      labelLower.includes('non-partisanship') ||
      labelLower.includes('non-partnership')
    ) {
      setActiveMenuPath(path ?? '/policies/staff-non-partisanship-policy/');
      setCurrentScreen('staffNonPartisanshipPolicy');
      return;
    }
    if (
      labelLower === 'corrections policy' ||
      labelLower.includes('correction')
    ) {
      setActiveMenuPath(path ?? '/policies/corrections-policy/');
      setCurrentScreen('correctionsPolicy');
      return;
    }
    if (labelLower === 'privacy policy' || labelLower.includes('privacy')) {
      setActiveMenuPath(path ?? '/policies/privacy-policy/');
      setCurrentScreen('privacyPolicy');
      return;
    }
    if (
      labelLower === 'ownership & funding information' ||
      (labelLower.includes('ownership') && labelLower.includes('funding'))
    ) {
      setActiveMenuPath(path ?? '/ownership-funding-information/');
      setCurrentScreen('ownershipFunding');
      return;
    }

    // Map paths to internal screens
    const pathToScreenMap: Record<string, Screen> = {
      '/': 'home',
      '/about/about-us/': 'about',
      '/about/team/': 'team',
      '/about/process/': 'process',
      '/contact/': 'contact',
      '/policies/': 'policies',
      '/methodology/': 'methodology',
      '/fact-checks/': 'factChecks',
      '/politics/': 'factChecks',
      '/health/': 'factChecks',
      '/education/': 'factChecks',
      '/explainers/': 'explainers',
      '/data-sojo/': 'dataSojo',
      '/data-stories/': 'dataSojo',
      '/solution-stories/': 'dataSojo',
      '/documents/': 'documents',
      '/elections/': 'elections',
      '/blog/': 'blog',
    };

    // Check if path maps to an internal screen
    if (path && pathToScreenMap[path]) {
      const targetScreen = pathToScreenMap[path];
      setActiveMenuPath(path);

      // Handle fact-check categories
      if (path === '/politics/') {
        setFactCheckFilter('Politics');
        setCurrentScreen('factChecks');
      } else if (path === '/health/') {
        setFactCheckFilter('Health');
        setCurrentScreen('factChecks');
      } else if (path === '/education/') {
        setFactCheckFilter('Education');
        setCurrentScreen('factChecks');
      } else if (path === '/data-stories/') {
        setDataSojoFilter('data-stories');
        setCurrentScreen('dataSojo');
      } else if (path === '/solution-stories/') {
        setDataSojoFilter('solution-stories');
        setCurrentScreen('dataSojo');
      } else if (path === '/data-sojo/') {
        setDataSojoFilter('all');
        setCurrentScreen('dataSojo');
      } else if (path === '/documents/') {
        setDocumentFilter('all');
        setCurrentScreen('documents');
      } else if (targetScreen === 'home') {
        setCurrentScreen('home');
        setActiveTab('home');
      } else if (targetScreen === 'factChecks') {
        setFactCheckFilter(undefined);
        setCurrentScreen('factChecks');
      } else if (targetScreen === 'explainers') {
        setExplainerFilter(undefined);
        setCurrentScreen('explainers');
      } else {
        setCurrentScreen(targetScreen);
      }
      return;
    }

    // All other paths navigate to WordPress page
    if (path && path !== '#') {
      // Intercept methodology paths regardless of what WordPress returns for the slug
      if (path.toLowerCase().includes('methodology')) {
        setActiveMenuPath(path);
        setCurrentScreen('methodology');
        return;
      }
      if (path.toLowerCase().includes('process')) {
        setActiveMenuPath(path);
        setCurrentScreen('process');
        return;
      }
      if (path.toLowerCase().includes('staff-non-partisanship')) {
        setActiveMenuPath(path);
        setCurrentScreen('staffNonPartisanshipPolicy');
        return;
      }
      if (
        path.toLowerCase().includes('corrections-policy') ||
        path.toLowerCase().includes('correction')
      ) {
        setActiveMenuPath(path);
        setCurrentScreen('correctionsPolicy');
        return;
      }
      if (path.toLowerCase().includes('privacy')) {
        setActiveMenuPath(path);
        setCurrentScreen('privacyPolicy');
        return;
      }
      if (
        path.toLowerCase().includes('ownership') &&
        path.toLowerCase().includes('funding')
      ) {
        setActiveMenuPath(path);
        setCurrentScreen('ownershipFunding');
        return;
      }
      if (path.toLowerCase().includes('editorial-policy')) {
        setActiveMenuPath(path);
        setCurrentScreen('editorialPolicy');
        return;
      }
      setActiveMenuPath(path);
      setCurrentScreen('wordpressPage');
      setSelectedWordPressPagePath(path);
      setSelectedWordPressPageId(undefined);
      return;
    }

    // Legacy handling for old-style IDs without paths
    // Handle fact-check sub-items
    if (itemId.startsWith('fc-')) {
      const filterMap: Record<string, string> = {
        'fc-all': 'All',
        'fc-politics': 'Politics',
        'fc-health': 'Health',
        'fc-education': 'Education',
        'fc-other': 'Other',
      };
      setFactCheckFilter(filterMap[itemId] || 'All');
      setCurrentScreen('factChecks');
      return;
    }

    // Handle explainer sub-items
    if (itemId.startsWith('ex-')) {
      const filterMap: Record<string, string> = {
        'ex-all': 'All',
        'ex-politics': 'Politics',
        'ex-health': 'Health',
        'ex-education': 'Education',
      };
      setExplainerFilter(filterMap[itemId] || 'All');
      setCurrentScreen('explainers');
      return;
    }

    // Legacy switch for old-style IDs
    switch (itemId) {
      case 'home':
        setActiveMenuPath('/');
        setCurrentScreen('home');
        setActiveTab('home');
        break;
      case 'fact-checks':
        setFactCheckFilter(undefined);
        setActiveMenuPath('/fact-checks/');
        setCurrentScreen('factChecks');
        break;
      case 'explainers':
        setExplainerFilter(undefined);
        setActiveMenuPath('/explainers/');
        setCurrentScreen('explainers');
        break;
      case 'data-sojo':
        setActiveMenuPath('/data-sojo/');
        setDataSojoFilter('all');
        setCurrentScreen('dataSojo');
        break;
      case 'data-stories':
        setActiveMenuPath('/data-stories/');
        setDataSojoFilter('data-stories');
        setCurrentScreen('dataSojo');
        break;
      case 'solution-stories':
        setActiveMenuPath('/solution-stories/');
        setDataSojoFilter('solution-stories');
        setCurrentScreen('dataSojo');
        break;
      case 'documents':
        setActiveMenuPath('/documents/');
        setDocumentFilter('all');
        setCurrentScreen('documents');
        break;
      case 'elections':
        setActiveMenuPath('/elections/');
        setCurrentScreen('elections');
        break;
      case 'blog':
        setActiveMenuPath('/blog/');
        setCurrentScreen('blog');
        break;
      case 'contact':
        setActiveMenuPath('/contact/');
        setCurrentScreen('contact');
        break;
      case 'policies':
        setActiveMenuPath('/policies/');
        setCurrentScreen('policies');
        break;
      case 'methodology':
        setActiveMenuPath('/methodology/');
        setCurrentScreen('methodology');
        break;
      case 'about-process':
        setActiveMenuPath('/about/process/');
        setCurrentScreen('process');
        break;
      case 'about-team':
        setActiveMenuPath('/about/team/');
        setCurrentScreen('team');
        break;
      case 'about':
        setActiveMenuPath('/about/about-us/');
        setCurrentScreen('about');
        break;
      default:
        // No action for items without paths
        break;
    }
  };

  const handleViewAllFactChecks = () => {
    setActiveMenuPath('/fact-checks/');
    setCurrentScreen('factChecks');
  };

  const handleArticlePress = (articleId: string) => {
    // Only update previousScreen if we're not already on detail view
    if (currentScreen !== 'factCheckDetail') {
      setPreviousScreen(currentScreen);
      setArticleHistory([]); // Reset article history when coming from a list view
    } else {
      // Add current article to history when navigating from one article to another
      if (selectedArticleId) {
        setArticleHistory(prev => [...prev, selectedArticleId]);
      }
    }
    setSelectedArticleId(articleId);
    setCurrentScreen('factCheckDetail');
  };

  const handleBackToFactChecks = () => {
    // If there's article history, go back to previous article
    if (articleHistory.length > 0) {
      const previousArticleId = articleHistory[articleHistory.length - 1];
      setArticleHistory(prev => prev.slice(0, -1)); // Remove last article from history
      setSelectedArticleId(previousArticleId);
      // Stay on factCheckDetail screen
    } else {
      // No article history, go back to list view
      setSelectedArticleId(null);
      setSelectedArticleInitialUri(undefined);
      setCurrentScreen(previousScreen); // Go back to previous screen
    }
  };

  const handleBackToHome = () => {
    setSelectedArticleId(null);
    setSelectedArticleInitialUri(undefined);
    setActiveMenuPath('/');
    setActiveMenuItemId('home');
    setCurrentScreen('home');
  };

  const handleViewAllDataSojo = () => {
    setDataSojoFilter('all');
    setActiveMenuPath('/data-sojo/');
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

  const handleElectionPostPress = (post: any) => {
    setSelectedElectionPost(post);
    setCurrentScreen('electionDetail');
  };

  const handleBackToElections = () => {
    setSelectedElectionPost(null);
    setCurrentScreen('elections');
  };

  const handleExplainerPress = (article: any) => {
    setSelectedExplainerArticle(article);
    setCurrentScreen('explainerDetail');
  };

  const handleBackToExplainers = () => {
    setSelectedExplainerArticle(null);
    setCurrentScreen('explainers');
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
      setActiveMenuPath('/');
      setActiveMenuItemId('home');
      setCurrentScreen('home');
    } else if (tab === 'documents') {
      setActiveMenuPath('/documents/');
      setActiveMenuItemId('documents');
      setDocumentFilter('all');
      setCurrentScreen('documents');
    } else if (tab === 'elections') {
      setActiveMenuPath('/elections/');
      setActiveMenuItemId('elections');
      setCurrentScreen('elections');
    } else if (tab === 'settings') {
      setCurrentScreen('settings');
    } else {
      Alert.alert('Navigation', `Navigating to ${tab}`);
    }
  };

  React.useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (showMenu) {
          setShowMenu(false);
          return true;
        }

        if (showNotifications) {
          setShowNotifications(false);
          return true;
        }

        if (showTip) {
          setShowTip(false);
          return true;
        }

        if (showSplash) {
          handleGetStarted();
          return true;
        }

        switch (currentScreen) {
          case 'factCheckDetail':
            handleBackToFactChecks();
            return true;
          case 'explainerDetail':
            handleBackToExplainers();
            return true;
          case 'dataSojoDetail':
            handleBackToDataSojo();
            return true;
          case 'documentDetail':
            handleBackToDocuments();
            return true;
          case 'electionDetail':
            handleBackToElections();
            return true;
          case 'blogDetail':
            handleBackToBlog();
            return true;
          case 'savedForOffline':
            setCurrentScreen('settings');
            return true;
          case 'settings':
          case 'factChecks':
          case 'explainers':
          case 'fcPolitics':
          case 'dataSojo':
          case 'documents':
          case 'elections':
          case 'blog':
          case 'about':
          case 'team':
          case 'contact':
          case 'policies':
          case 'methodology':
          case 'process':
          case 'editorialPolicy':
          case 'staffNonPartisanshipPolicy':
          case 'correctionsPolicy':
          case 'privacyPolicy':
          case 'ownershipFunding':
          case 'wordpressPage':
            handleBackToHome();
            return true;
          case 'home':
            return false;
          default:
            handleBackToHome();
            return true;
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [
    currentScreen,
    handleBackToBlog,
    handleBackToDataSojo,
    handleBackToDocuments,
    handleBackToElections,
    handleBackToExplainers,
    handleBackToFactChecks,
    handleBackToHome,
    handleGetStarted,
    showMenu,
    showNotifications,
    showSplash,
    showTip,
  ]);

  const handleDeepLink = React.useCallback(
    (url: string) => {
      let path: string;
      try {
        path = url.replace(/^https?:\/\/[^/]+/, '') || '/';
      } catch {
        return;
      }
      if (!path.startsWith('/')) {
        path = '/' + path;
      }
      // Normalize: ensure trailing slash
      if (!path.endsWith('/')) {
        path = path + '/';
      }

      // Log every deep link open to Google Analytics
      analytics().logEvent('deep_link_opened', { path });

      setShowSplash(false);

      // ── List screens ──────────────────────────────────────────────────────
      const listRoutes: Record<string, () => void> = {
        '/': () => {
          setActiveMenuPath('/');
          setActiveMenuItemId('home');
          setActiveTab('home');
          setCurrentScreen('home');
        },
        '/fact-checks/': () => {
          setFactCheckFilter(undefined);
          setActiveMenuPath('/fact-checks/');
          setCurrentScreen('factChecks');
        },
        '/explainers/': () => {
          setExplainerFilter(undefined);
          setActiveMenuPath('/explainers/');
          setCurrentScreen('explainers');
        },
        '/data-sojo/': () => {
          setDataSojoFilter('all');
          setActiveMenuPath('/data-sojo/');
          setCurrentScreen('dataSojo');
        },
        '/data-stories/': () => {
          setDataSojoFilter('data-stories');
          setActiveMenuPath('/data-stories/');
          setCurrentScreen('dataSojo');
        },
        '/solution-stories/': () => {
          setDataSojoFilter('solution-stories');
          setActiveMenuPath('/solution-stories/');
          setCurrentScreen('dataSojo');
        },
        '/blog/': () => {
          setActiveMenuPath('/blog/');
          setCurrentScreen('blog');
        },
        '/elections/': () => {
          setActiveMenuPath('/elections/');
          setCurrentScreen('elections');
        },
        '/documents/': () => {
          setDocumentFilter('all');
          setActiveMenuPath('/documents/');
          setCurrentScreen('documents');
        },
        '/about/': () => {
          setActiveMenuPath('/about/about-us/');
          setCurrentScreen('about');
        },
        '/about/about-us/': () => {
          setActiveMenuPath('/about/about-us/');
          setCurrentScreen('about');
        },
        '/about/team/': () => {
          setActiveMenuPath('/about/team/');
          setCurrentScreen('team');
        },
        '/about/process/': () => {
          setActiveMenuPath('/about/process/');
          setCurrentScreen('process');
        },
        '/contact/': () => {
          setActiveMenuPath('/contact/');
          setCurrentScreen('contact');
        },
        '/methodology/': () => {
          setActiveMenuPath('/methodology/');
          setCurrentScreen('methodology');
        },
        '/policies/editorial-policy/': () => {
          setActiveMenuPath('/policies/editorial-policy/');
          setCurrentScreen('editorialPolicy');
        },
        '/policies/corrections-policy/': () => {
          setActiveMenuPath('/policies/corrections-policy/');
          setCurrentScreen('correctionsPolicy');
        },
        '/policies/staff-non-partisanship-policy/': () => {
          setActiveMenuPath('/policies/staff-non-partisanship-policy/');
          setCurrentScreen('staffNonPartisanshipPolicy');
        },
        '/policies/privacy-policy/': () => {
          setActiveMenuPath('/policies/privacy-policy/');
          setCurrentScreen('privacyPolicy');
        },
        '/ownership-funding-information/': () => {
          setActiveMenuPath('/ownership-funding-information/');
          setCurrentScreen('ownershipFunding');
        },
      };

      if (listRoutes[path]) {
        listRoutes[path]();
        return;
      }

      // ── Fact-check article detail ─────────────────────────────────────────
      if (/^\/fact-checks\/.+/.test(path)) {
        const slug = path.split('/').filter(Boolean).pop() ?? '';
        setPreviousScreen('factChecks');
        setArticleHistory([]);
        setSelectedArticleId(slug);
        setSelectedArticleInitialUri(path);
        setActiveMenuPath('/fact-checks/');
        setActiveTab('home');
        setCurrentScreen('factCheckDetail');
        return;
      }

      // ── Fallback: open any other path in the WordPress page view ──────────
      setActiveMenuPath(path);
      setSelectedWordPressPagePath(path);
      setSelectedWordPressPageId(undefined);
      setCurrentScreen('wordpressPage');
    },
    [
      setShowSplash,
      setActiveMenuPath,
      setActiveMenuItemId,
      setActiveTab,
      setCurrentScreen,
      setFactCheckFilter,
      setExplainerFilter,
      setDataSojoFilter,
      setDocumentFilter,
      setPreviousScreen,
      setArticleHistory,
      setSelectedArticleId,
      setSelectedArticleInitialUri,
      setSelectedWordPressPagePath,
      setSelectedWordPressPageId,
    ],
  );

  // Handle deep links (Google App Indexing / Universal Links / App Links)
  React.useEffect(() => {
    Linking.getInitialURL().then(url => {
      if (url) {
        handleDeepLink(url);
      }
    });
    const linkingSub = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });
    return () => linkingSub.remove();
  }, [handleDeepLink]);

  // Track screen views for Google Analytics / Search Console
  React.useEffect(() => {
    analytics().logScreenView({
      screen_name: currentScreen,
      screen_class: currentScreen,
    });
  }, [currentScreen]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'factCheckDetail':
        return selectedArticleId ? (
          <FactCheckDetailView
            articleId={selectedArticleId}
            initialPost={
              selectedArticleInitialUri
                ? { uri: selectedArticleInitialUri }
                : undefined
            }
            onBack={handleBackToFactChecks}
            onArticlePress={handleArticlePress}
          />
        ) : (
          <FactChecksView
            onBack={handleBackToHome}
            initialFilter={factCheckFilter}
          />
        );
      case 'factChecks':
        return (
          <FactChecksView
            onBack={handleBackToHome}
            onArticlePress={handleArticlePress}
            initialFilter={factCheckFilter}
          />
        );
      case 'explainerDetail':
        return selectedExplainerArticle ? (
          <ExplainerDetailView
            article={selectedExplainerArticle}
            onBack={handleBackToExplainers}
          />
        ) : (
          <ExplainersView
            onBack={handleBackToHome}
            onArticlePress={handleExplainerPress}
            initialFilter={explainerFilter}
          />
        );
      case 'explainers':
        return (
          <ExplainersView
            onBack={handleBackToHome}
            onArticlePress={handleExplainerPress}
            initialFilter={explainerFilter}
          />
        );
      case 'fcPolitics':
        return <FCPoiliticsView onBack={handleBackToHome} />;
      case 'dataSojoDetail':
        return selectedDataSojoArticle ? (
          <DataSojoDetailView
            article={selectedDataSojoArticle}
            onBack={handleBackToDataSojo}
          />
        ) : (
          <DataSojoView onBack={handleBackToHome} filterType={dataSojoFilter} />
        );
      case 'dataSojo':
        return (
          <DataSojoView
            onBack={handleBackToHome}
            onArticlePress={handleDataSojoPress}
            filterType={dataSojoFilter}
          />
        );
      case 'documentDetail':
        return selectedDocument ? (
          <DocumentDetailView
            document={selectedDocument}
            onBack={handleBackToDocuments}
          />
        ) : (
          <DocumentsView
            onBack={handleBackToHome}
            onDocumentPress={handleDocumentPreview}
            initialFilter={documentFilter}
          />
        );
      case 'documents':
        return (
          <DocumentsView
            onBack={handleBackToHome}
            onDocumentPress={handleDocumentPreview}
            initialFilter={documentFilter}
          />
        );
      case 'elections':
        return (
          <ElectionsView
            onBack={handleBackToHome}
            onPostSelect={handleElectionPostPress}
          />
        );
      case 'electionDetail':
        return selectedElectionPost ? (
          isElectionFactCheckPost(selectedElectionPost) ? (
            <FactCheckDetailView
              initialPost={selectedElectionPost}
              onBack={handleBackToElections}
              onArticlePress={handleArticlePress}
            />
          ) : (
            <BlogDetailView
              post={selectedElectionPost}
              onBack={handleBackToElections}
            />
          )
        ) : (
          <ElectionsView
            onBack={handleBackToHome}
            onPostSelect={handleElectionPostPress}
          />
        );
      case 'blogDetail':
        return selectedBlogPost ? (
          <BlogDetailView post={selectedBlogPost} onBack={handleBackToBlog} />
        ) : (
          <BlogView
            onBack={handleBackToHome}
            onPostPress={handleBlogPostPress}
          />
        );
      case 'blog':
        return (
          <BlogView
            onBack={handleBackToHome}
            onPostPress={handleBlogPostPress}
          />
        );
      case 'about':
        return (
          <AboutViewNew
            onBack={handleBackToHome}
            onNavigateToContact={() => setCurrentScreen('contact')}
          />
        );
      case 'team':
        return <TeamView onBack={handleBackToHome} />;
      case 'contact':
        return <ContactViewNew onBack={handleBackToHome} />;
      case 'editorialPolicy':
        return (
          <EditorialPolicyView
            onBack={handleBackToHome}
            onNavigateToContact={() => setCurrentScreen('contact')}
          />
        );
      case 'staffNonPartisanshipPolicy':
        return (
          <StaffNonPartisanshipPolicyView
            onBack={handleBackToHome}
            onNavigateToContact={() => setCurrentScreen('contact')}
          />
        );
      case 'correctionsPolicy':
        return (
          <CorrectionsPolicyView
            onBack={handleBackToHome}
            onNavigateToContact={() => setCurrentScreen('contact')}
          />
        );
      case 'privacyPolicy':
        return (
          <PrivacyPolicyView
            onBack={handleBackToHome}
            onNavigateToContact={() => setCurrentScreen('contact')}
          />
        );
      case 'ownershipFunding':
        return (
          <OwnershipFundingView
            onBack={handleBackToHome}
            onNavigateToContact={() => setCurrentScreen('contact')}
          />
        );
      case 'policies':
        return <PoliciesViewNew onBack={handleBackToHome} />;
      case 'methodology':
        return (
          <MethodologyView
            onBack={handleBackToHome}
            onNavigateToContact={() => setCurrentScreen('contact')}
          />
        );
      case 'process':
        return (
          <ProcessView
            onBack={handleBackToHome}
            onNavigateToContact={() => setCurrentScreen('contact')}
          />
        );
      case 'settings':
        return (
          <SettingsView
            onNavigate={screen => {
              if (screen === 'contact') {
                setCurrentScreen('contact');
                setActiveMenuPath('/contact/');
              } else if (screen === 'about') {
                setCurrentScreen('about');
                setActiveMenuPath('/about/about-us/');
              } else if (screen === 'policies') {
                setCurrentScreen('policies');
                setActiveMenuPath('/policies/');
              } else if (screen === 'privacyPolicy') {
                setCurrentScreen('privacyPolicy');
                setActiveMenuPath('/policies/privacy-policy/');
              } else if (screen === 'editorialPolicy') {
                setCurrentScreen('editorialPolicy');
                setActiveMenuPath('/policies/editorial-policy/');
              } else if (screen === 'staffNonPartisanshipPolicy') {
                setCurrentScreen('staffNonPartisanshipPolicy');
                setActiveMenuPath('/policies/staff-non-partisanship-policy/');
              } else if (screen === 'correctionsPolicy') {
                setCurrentScreen('correctionsPolicy');
                setActiveMenuPath('/policies/corrections-policy/');
              } else if (screen === 'savedForOffline') {
                setCurrentScreen('savedForOffline');
              } else {
                Alert.alert('Navigation', `Navigating to ${screen}`);
              }
            }}
          />
        );
      case 'savedForOffline':
        return (
          <SavedForOfflineView
            onBack={() => setCurrentScreen('settings')}
            onArticlePress={item => {
              setPreviousScreen('savedForOffline');
              switch (item.type) {
                case 'fact-check':
                  setSelectedArticleId(item.id);
                  setCurrentScreen('factCheckDetail');
                  break;
                case 'blog':
                  setSelectedBlogPost({
                    id: item.id,
                    title: item.title,
                    excerpt: item.excerpt || '',
                    date: item.date,
                    imageUrl: item.imageUrl || '',
                    uri: item.uri,
                    categories: item.category
                      ? { nodes: [{ name: item.category }] }
                      : undefined,
                  });
                  setCurrentScreen('blogDetail');
                  break;
                case 'explainer':
                  setSelectedExplainerArticle({
                    id: item.id,
                    title: item.title,
                    excerpt: item.excerpt || '',
                    date: item.date,
                    imageUrl: item.imageUrl || '',
                    category: item.category || '',
                  });
                  setCurrentScreen('explainerDetail');
                  break;
                case 'data-sojo':
                  setSelectedDataSojoArticle({
                    id: item.id,
                    title: item.title,
                    excerpt: item.excerpt || '',
                    date: item.date,
                    imageUrl: item.imageUrl || '',
                  });
                  setCurrentScreen('dataSojoDetail');
                  break;
                case 'document':
                  setSelectedDocument({
                    id: item.id,
                    title: item.title,
                    date: item.date,
                  });
                  setCurrentScreen('documentDetail');
                  break;
              }
            }}
          />
        );
      case 'wordpressPage':
        return (
          <WordPressPageView
            pageId={selectedWordPressPageId}
            pagePath={selectedWordPressPagePath}
            onBack={() => {
              setActiveMenuPath('/');
              setCurrentScreen('home');
            }}
          />
        );
      default:
        return (
          <HomeView
            onViewAll={handleViewAllFactChecks}
            onArticlePress={handleArticlePress}
          />
        );
    }
  };

  return (
    <>
      <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} />
      {showSplash ? (
        <SplashScreen onGetStarted={handleGetStarted} />
      ) : (
        <SafeAreaView
          style={[
            styles.container,
            { backgroundColor: colors.background.primary },
          ]}
          edges={['top', 'bottom']}
        >
          <TopNavbar
            onMenuPress={handleMenuPress}
            onNotificationPress={handleNotificationPress}
            notificationCount={unreadCount}
          />
          <View
            style={[
              styles.content,
              { backgroundColor: colors.background.primary },
            ]}
          >
            {renderScreen()}
          </View>
          <BottomNavbar activeTab={activeTab} onTabPress={handleTabPress} />

          {/* Drawers */}
          <NotificationDrawer
            visible={showNotifications}
            onClose={() => setShowNotifications(false)}
            notifications={notifications}
            onMarkAllRead={markAllRead}
          />
          <MenuDrawer
            visible={showMenu}
            onClose={() => setShowMenu(false)}
            activePath={activeMenuPath}
            activeItemId={activeMenuItemId}
            onItemPress={handleMenuItemPress}
            menuItems={menuItems} // Pass dynamic menu items including WordPress pages
          />

          {/* Offline Indicator */}
          <OfflineModal visible={isOffline} />

          {/* Tip of the Day - Rendered last to ensure it's on top */}
          <TipOfTheDayModal
            visible={showTip}
            onClose={() => setShowTip(false)}
            tip={tip}
            loading={tipLoading}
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
