/**
 * WordPress Page Hook
 * Manages state and actions for WordPress page display
 */

import { useState } from 'react';
import { WordPressPage, fetchWordPressPage } from '../services';
import { fetchPageByUri } from '../services/GraphQLService';

interface WordPressPageData {
  page: WordPressPage | null;
  loading: boolean;
  error: string | null;
}

interface WordPressPageActions {
  loadPage: (apiUrl: string, pageId: number) => Promise<void>;
  loadPageByPath: (path: string) => Promise<void>;
  clearError: () => void;
  onBack: () => void;
}

interface UseWordPressPageProps {
  onBack: () => void;
}

/**
 * Transform GraphQL page to WordPressPage format
 */
const transformGraphQLPage = (graphqlPage: any): WordPressPage | null => {
  if (!graphqlPage) return null;
  
  return {
    id: parseInt(graphqlPage.id.replace('cG9zdDo', ''), 10) || 0,
    title: {
      rendered: graphqlPage.title || 'Untitled',
    },
    content: {
      rendered: graphqlPage.content || '',
    },
    slug: graphqlPage.slug || '',
  };
};

export const useWordPressPage = ({ onBack }: UseWordPressPageProps) => {
  const [page, setPage] = useState<WordPressPage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPage = async (apiUrl: string, pageId: number) => {
    setLoading(true);
    setError(null);
    try {
      const fetchedPage = await fetchWordPressPage(apiUrl, pageId);
      setPage(fetchedPage);
      if (!fetchedPage) {
        setError('Page not found');
      }
    } catch (err) {
      setError('Failed to load page');
    } finally {
      setLoading(false);
    }
  };

  const loadPageByPath = async (path: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchPageByUri(path);
      
      if (response && response.pageBy) {
        const transformedPage = transformGraphQLPage(response.pageBy);
        setPage(transformedPage);
        
        if (!transformedPage) {
          setError('Page not found');
        }
      } else {
        setError('Page not found');
        setPage(null);
      }
    } catch (err) {
      console.error('Failed to load page by path:', err);
      setError('Failed to load page');
      setPage(null);
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const data: WordPressPageData = {
    page,
    loading,
    error,
  };

  const actions: WordPressPageActions = {
    loadPage,
    loadPageByPath,
    clearError,
    onBack,
  };

  return { data, actions };
};