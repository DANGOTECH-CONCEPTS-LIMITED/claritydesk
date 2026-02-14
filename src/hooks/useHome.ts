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
  const [loading, setLoading] = useState(false);

  const homeServiceRef = useRef(new HomeService());

  useEffect(() => {
    const loadArticles = async () => {
      setLoading(true);
      try {
        // Use cached version to support offline viewing
        const result = await homeServiceRef.current.fetchArticlesWithCache(true);
        setArticles(result);
      } finally {
        setLoading(false);
      }
    };
    loadArticles();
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
  };

  const actions: HomeActions = {
    handleSearch,
    handleViewAll,
    handleArticlePress,
  };

  return { data, actions };
}
