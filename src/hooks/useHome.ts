/**
 * Home Hook
 * Manages article data and search state
 * Returns { data, actions } structure following add-property pattern
 */

import { useCallback, useState, useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import { HomeData, HomeActions, Article } from '../types/home.types';
import { HomeService } from '../services/HomeService';
import { CACHE_KEYS, peekFromCache } from '../services/CacheService';

export function useHome(): { data: HomeData; actions: HomeActions } {
  const initialArticles = peekFromCache<Article[]>(CACHE_KEYS.ARTICLES) ?? [];
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(initialArticles.length === 0);
  const [refreshing, setRefreshing] = useState(false); // Separate state for pull-to-refresh

  const homeServiceRef = useRef(new HomeService());

  const loadArticles = async (isRefresh: boolean = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else if (articles.length === 0) {
      setLoading(true);
    }

    await homeServiceRef.current.fetchArticlesStream((data, isFresh) => {
      const sample = data[0];
      console.log('[useHome] articles received, isFresh:', isFresh, 'count:', data.length);
      console.log('[useHome] sample article[0] authors:', JSON.stringify(sample?.authors));
      console.log('[useHome] sample article[0] authorAvatarUrl:', sample?.authorAvatarUrl);
      console.log('[useHome] sample article[0] source:', sample?.source);
      setArticles(data);
      // On initial load: stop the spinner as soon as cached data arrives so
      // the screen is visible instantly. Fresh data will silently update it.
      if (!isFresh && !isRefresh) {
        setLoading(false);
      }
    });

    // Always clear spinners once the full stream resolves
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const handleRefresh = useCallback(async () => {
    await loadArticles(true);
  }, []);

  const featuredArticle = articles.length > 0 ? articles[0] : null;

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleViewAll = useCallback(() => {
    Alert.alert('View All', 'Navigate to all fact-checks');
  }, []);

  const handleArticlePress = useCallback((articleId: string) => {
    Alert.alert('Article', `Opening article ${articleId}`);
  }, []);

  const data: HomeData = {
    articles,
    featuredArticle,
    searchQuery,
    loading,
    refreshing,
  };

  const actions: HomeActions = {
    handleSearch,
    handleViewAll,
    handleArticlePress,
    handleRefresh,
  };

  return { data, actions };
}
