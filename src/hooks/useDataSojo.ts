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

    const applyFilter = (allArticles: Article[]) => {
      if (filterType === 'data-stories') {
        return allArticles.filter(a => (a.category?.toLowerCase() || '') === 'data stories');
      } else if (filterType === 'solution-stories') {
        return allArticles.filter(a => (a.category?.toLowerCase() || '').includes('data'));
      }
      return allArticles.filter(a => {
        const cat = a.category?.toLowerCase() || '';
        return cat.includes('data') || cat.includes('solution');
      });
    };

    try {
      await homeServiceRef.current.fetchArticlesStream((allArticles, isFresh) => {
        setArticles(applyFilter(allArticles));
        if (!isFresh && !isRefresh) {
          setLoading(false);
        }
      });
    } catch (err) {
      console.error('Failed to fetch Data/Sojo stories:', err);
      setError('Failed to load articles');
    } finally {
      setLoading(false);
      setRefreshing(false);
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
