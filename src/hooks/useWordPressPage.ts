/**
 * WordPress Page Hook
 * Manages state and actions for WordPress page display
 */

import { useState } from 'react';
import { WordPressPage, fetchWordPressPage } from '../services';

interface WordPressPageData {
  page: WordPressPage | null;
  loading: boolean;
  error: string | null;
}

interface WordPressPageActions {
  loadPage: (apiUrl: string, pageId: number) => Promise<void>;
  clearError: () => void;
  onBack: () => void;
}

interface UseWordPressPageProps {
  onBack: () => void;
}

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
    clearError,
    onBack,
  };

  return { data, actions };
};