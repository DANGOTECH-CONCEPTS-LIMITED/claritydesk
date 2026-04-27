/**
 * WordPress Page Hook
 * Manages state and actions for WordPress page display
 */

import { useState } from 'react';
import { WordPressPage, fetchWordPressPage } from '../services';
import { fetchPageByUri } from '../services/GraphQLService';
import { saveToCache, getFromCache } from '../services/CacheService';
import { useNetworkStatus } from './useNetworkStatus';

interface WordPressPageData {
  page: WordPressPage | null;
  loading: boolean;
  error: string | null;
  isFromCache: boolean;
}

interface WordPressPageActions {
  loadPage: (apiUrl: string, pageId: number) => Promise<void>;
  loadPageByPath: (path: string) => Promise<void>;
  clearError: () => void;
  onBack: () => void;
  refresh: () => Promise<void>;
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
    author: graphqlPage.author,
    coAuthors: graphqlPage.coAuthors,
  };
};

/** Derive a stable cache key from a page path or ID */
const pageCacheKey = (identifier: string | number) =>
  `cache_wp_page_${String(identifier).replace(/[^a-zA-Z0-9_-]/g, '_')}`;

export const useWordPressPage = ({ onBack }: UseWordPressPageProps) => {
  const { isOffline } = useNetworkStatus();
  const [page, setPage] = useState<WordPressPage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFromCache, setIsFromCache] = useState(false);
  const [currentPath, setCurrentPath] = useState<string | null>(null);
  const [currentPageId, setCurrentPageId] = useState<{ apiUrl: string; id: number } | null>(null);

  const loadPage = async (apiUrl: string, pageId: number) => {
    setCurrentPageId({ apiUrl, id: pageId });
    setCurrentPath(null);
    setLoading(true);
    setError(null);
    const cacheKey = pageCacheKey(pageId);

    // Always try cache first for a fast initial render
    const cached = await getFromCache<WordPressPage>(cacheKey);
    if (cached) {
      console.warn('[useWordPressPage] Serving FROM CACHE for pageId:', pageId, '| content length:', cached.content?.rendered?.length);
      setPage(cached);
      setIsFromCache(true);
    }

    if (isOffline) {
      if (!cached) setError('No cached content available for this page.');
      setLoading(false);
      return;
    }

    try {
      const fetchedPage = await fetchWordPressPage(apiUrl, pageId);
      console.warn('[useWordPressPage] REST API response for pageId:', pageId, {
        title: (fetchedPage as any)?.title?.rendered,
        contentLength: (fetchedPage as any)?.content?.rendered?.length,
        contentSnippet: (fetchedPage as any)?.content?.rendered?.substring(0, 800),
      });
      if (fetchedPage) {
        setPage(fetchedPage);
        setIsFromCache(false);
        await saveToCache(cacheKey, fetchedPage);
      } else {
        if (!cached) setError('Page not found');
      }
    } catch (err) {
      if (!cached) setError('Failed to load page');
    } finally {
      setLoading(false);
    }
  };

  const loadPageByPath = async (path: string) => {
    setCurrentPath(path);
    setCurrentPageId(null);
    setLoading(true);
    setError(null);
    const cacheKey = pageCacheKey(path);

    // Always try cache first
    const cached = await getFromCache<WordPressPage>(cacheKey);
    if (cached) {
      console.warn('[useWordPressPage] Serving FROM CACHE for path:', path, '| content length:', cached.content?.rendered?.length);
      setPage(cached);
      setIsFromCache(true);
    }

    if (isOffline) {
      if (!cached) setError('No cached content available for this page.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetchPageByUri(path);
      console.warn('[useWordPressPage] RAW GraphQL response for path:', path, JSON.stringify(response).substring(0, 2000));
      
      if (response && response.pageBy) {
        const transformedPage = transformGraphQLPage(response.pageBy);
        console.warn('[useWordPressPage] Transformed page:', {
          id: transformedPage?.id,
          slug: transformedPage?.slug,
          title: transformedPage?.title?.rendered,
          contentLength: transformedPage?.content?.rendered?.length,
          contentSnippet: transformedPage?.content?.rendered?.substring(0, 800),
        });
        if (transformedPage) {
          setPage(transformedPage);
          setIsFromCache(false);
          await saveToCache(cacheKey, transformedPage);
        } else if (!cached) {
          setError('Page not found');
        }
      } else if (!cached) {
        setError('Page not found');
        setPage(null);
      }
    } catch (err) {
      console.error('Failed to load page by path:', err);
      if (!cached) {
        setError('Failed to load page');
        setPage(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    if (currentPath) {
      await loadPageByPath(currentPath);
    } else if (currentPageId) {
      await loadPage(currentPageId.apiUrl, currentPageId.id);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const data: WordPressPageData = {
    page,
    loading,
    error,
    isFromCache,
  };

  const actions: WordPressPageActions = {
    loadPage,
    loadPageByPath,
    clearError,
    onBack,
    refresh,
  };

  return { data, actions, isOffline };
};