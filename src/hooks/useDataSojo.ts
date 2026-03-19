/**
 * Data Sojo Hook
 * Fetches and manages Data | Sojo articles from the backend
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { HomeService } from '../services/HomeService';
import { Article } from '../types/home.types';

interface UseDataSojoResult {
  articles: Article[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

type FilterType = 'data-stories' | 'solution-stories' | 'all';

export function useDataSojo(filterType: FilterType = 'all'): UseDataSojoResult {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const homeServiceRef = useRef(new HomeService());

  const fetchArticles = async (isRefresh: boolean = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
  
      // Fetch ALL articles (same as FactChecksView does)
      const allArticles = await homeServiceRef.current.fetchArticlesWithCache(true);
      
      
      // Apply filter based on filterType
      let filteredArticles: Article[];
      
      if (filterType === 'data-stories') {
        // Data Stories: only category === 'data stories'
        filteredArticles = allArticles.filter(article => {
          const category = article.category?.toLowerCase() || '';
          return category === 'data stories';
        });
   
      } else if (filterType === 'solution-stories') {
        // Solution Stories: category === 'data stories' OR category === 'data | sojo'
        filteredArticles = allArticles.filter(article => {
          const category = article.category?.toLowerCase() || '';
          return category.includes('data');
        });

      } else {
        // All: both categories
        filteredArticles = allArticles.filter(article => {
          const category = article.category?.toLowerCase() || '';
          return category.includes('data') || category.includes('solution');
        });

      }
      
     
      
      setArticles(filteredArticles);
    } catch (err) {
      console.error('Failed to fetch Data/Sojo stories:', err);
      setError('Failed to load articles');
      setArticles([]);
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [filterType]);

  const refetch = useCallback(async () => {
    await fetchArticles(true);
  }, [filterType]);

  return {
    articles,
    loading,
    refreshing,
    error,
    refetch,
  };
}
