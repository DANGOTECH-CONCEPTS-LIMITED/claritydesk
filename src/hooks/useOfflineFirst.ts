/**
 * Offline-First Hook
 * Manages data fetching with automatic caching and offline support
 */

import { useState, useEffect, useCallback } from 'react';
import { useNetworkStatus } from './useNetworkStatus';
import { saveToCache, getFromCache } from '../services/CacheService';

export interface OfflineFirstOptions<T> {
  cacheKey: string;
  fetchFn: () => Promise<T>;
  cacheDuration?: number; // in milliseconds
  onError?: (error: Error) => void;
}

export interface OfflineFirstResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  isFromCache: boolean;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
}

/**
 * Hook for offline-first data fetching
 * Automatically caches data and serves cached data when offline
 */
export const useOfflineFirst = <T>({
  cacheKey,
  fetchFn,
  cacheDuration,
  onError,
}: OfflineFirstOptions<T>): OfflineFirstResult<T> => {
  const { isOffline } = useNetworkStatus();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [isFromCache, setIsFromCache] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  /**
   * Fetch data from API and cache it
   */
  const fetchAndCache = useCallback(async () => {
    try {
      console.log(`🌐 Fetching fresh data for: ${cacheKey}`);
      setLoading(true);
      setError(null);

      const freshData = await fetchFn();
      
      // Save to cache
      await saveToCache(cacheKey, freshData);
      
      setData(freshData);
      setIsFromCache(false);
      setLastUpdated(new Date());
      
      console.log(`✅ Fresh data fetched and cached for: ${cacheKey}`);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      console.error(`❌ Error fetching data for ${cacheKey}:`, error);
      setError(error);
      
      if (onError) {
        onError(error);
      }
    } finally {
      setLoading(false);
    }
  }, [cacheKey, fetchFn, onError]);

  /**
   * Load data from cache
   */
  const loadFromCache = useCallback(async () => {
    try {
      console.log(`📦 Loading cached data for: ${cacheKey}`);
      const cachedData = await getFromCache<T>(cacheKey);
      
      if (cachedData) {
        setData(cachedData);
        setIsFromCache(true);
        console.log(`✅ Loaded cached data for: ${cacheKey}`);
      } else {
        console.log(`📭 No cached data found for: ${cacheKey}`);
      }
    } catch (err) {
      console.error(`Error loading cache for ${cacheKey}:`, err);
    }
  }, [cacheKey]);

  /**
   * Refresh data (manual refresh)
   */
  const refresh = useCallback(async () => {
    if (isOffline) {
      console.log('⚠️ Cannot refresh while offline');
      return;
    }
    await fetchAndCache();
  }, [isOffline, fetchAndCache]);

  /**
   * Initial data load
   */
  useEffect(() => {
    const initialize = async () => {
      // First, try to load from cache immediately
      await loadFromCache();

      // Then, if online, fetch fresh data
      if (!isOffline) {
        await fetchAndCache();
      } else {
        console.log(`⚡ Offline: Using cached data for ${cacheKey}`);
        setLoading(false);
      }
    };

    initialize();
  }, [cacheKey]); // Only run on mount or when cacheKey changes

  /**
   * Handle network status changes
   */
  useEffect(() => {
    // When coming back online, refresh data
    if (!isOffline && data !== null && isFromCache) {
      console.log(`🔄 Back online: Refreshing data for ${cacheKey}`);
      fetchAndCache();
    }
  }, [isOffline]); // Run when network status changes

  return {
    data,
    loading,
    error,
    isFromCache,
    lastUpdated,
    refresh,
  };
};
