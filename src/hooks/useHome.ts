/**
 * Home Hook
 * Manages article data and search state
 * Returns { data, actions } structure following add-property pattern
 */

import { useCallback, useState, useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import { HomeData, HomeActions, Article } from '../types/home.types';
import { HomeService } from '../services/HomeService';

export function useHome(): { data: HomeData; actions: HomeActions } {
  const [articles, setArticles] = useState<Article[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true); // True for initial load
  const [refreshing, setRefreshing] = useState(false); // Separate state for pull-to-refresh

  const homeServiceRef = useRef(new HomeService());

  const loadArticles = async (isRefresh: boolean = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    
    try {
      // Use cached version to support offline viewing
      // This returns cached data immediately if available
      const result = await homeServiceRef.current.fetchArticlesWithCache(true);
      setArticles(result);
    } catch (error) {
      console.error('Failed to load articles:', error);
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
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
