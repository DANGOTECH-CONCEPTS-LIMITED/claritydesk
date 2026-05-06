/**
 * Cache Service
 * Handles data caching for offline-first functionality
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Hot in-memory cache to avoid AsyncStorage read/JSON parse latency on tab switches
// and immediately after prefetch writes within the same app session.
const memoryCache = new Map<string, CacheData<any>>();

const CACHE_KEYS = {
  ARTICLES: 'cache_articles',
  EXPLAINERS: 'cache_explainers',
  DATA_SOJO: 'cache_data_sojo',
  SOCIAL_LINKS: 'cache_social_links',
  CONTACT_DATA: 'cache_contact_data',
  MENU_ITEMS: 'cache_menu_items',
  TEAM_MEMBERS: 'cache_team_members',
  LAST_SYNC: 'cache_last_sync',
  ELECTION_ANNOUNCEMENTS: 'cache_election_announcements',
  ELECTION_GENERAL_ANNOUNCEMENTS: 'cache_election_general_announcements',
  ELECTION_CANDIDATES: 'cache_election_candidates',
  ELECTION_PAGE: 'cache_election_page',
  DOCUMENTS: 'cache_documents',
} as const;

const CACHE_DURATION = 1000 * 60 * 60 * 24; // 24 hours (default)
export const DOCUMENTS_CACHE_TTL = 1000 * 60 * 60 * 4; // 4 hours — documents change URLs frequently

export interface CacheData<T> {
  data: T;
  timestamp: number;
}

/**
 * Save data to cache
 */
export const saveToCache = async <T>(key: string, data: T): Promise<void> => {
  try {
    const cacheData: CacheData<T> = {
      data,
      timestamp: Date.now(),
    };
    memoryCache.set(key, cacheData);
    await AsyncStorage.setItem(key, JSON.stringify(cacheData));
   
  } catch (error) {
    console.error('Error saving to cache:', error);
  }
};

/**
 * Get data from cache
 */
export const getFromCache = async <T>(key: string, maxAge: number = CACHE_DURATION): Promise<T | null> => {
  try {
    const inMemory = memoryCache.get(key) as CacheData<T> | undefined;
    if (inMemory) {
      const inMemoryAge = Date.now() - inMemory.timestamp;
      if (inMemoryAge > maxAge) {
        memoryCache.delete(key);
        return null;
      }
      return inMemory.data;
    }

    const cached = await AsyncStorage.getItem(key);
    if (!cached) {
   
      return null;
    }

    const cacheData: CacheData<T> = JSON.parse(cached);
    const age = Date.now() - cacheData.timestamp;
    if (age > maxAge) {
      return null;
    }
    memoryCache.set(key, cacheData);
    return cacheData.data;
  } catch (error) {
    console.error('Error reading from cache:', error);
    return null;
  }
};

/**
 * Check if cache is still valid
 */
export const isCacheValid = async (key: string, maxAge: number = CACHE_DURATION): Promise<boolean> => {
  try {
    const cached = await AsyncStorage.getItem(key);
    if (!cached) return false;

    const cacheData: CacheData<any> = JSON.parse(cached);
    const age = Date.now() - cacheData.timestamp;
    
    return age < maxAge;
  } catch (error) {
    return false;
  }
};

/**
 * Clear specific cache
 */
export const clearCache = async (key: string): Promise<void> => {
  try {
    memoryCache.delete(key);
    await AsyncStorage.removeItem(key);
   
  } catch (error) {
    console.error('Error clearing cache:', error);
  }
};

/**
 * Clear all caches
 */
export const clearAllCaches = async (): Promise<void> => {
  try {
    const keys = Object.values(CACHE_KEYS);
    memoryCache.clear();
    await AsyncStorage.multiRemove(keys);

  } catch (error) {
    console.error('Error clearing all caches:', error);
  }
};

/**
 * Get cache age in minutes
 */
export const getCacheAge = async (key: string): Promise<number | null> => {
  try {
    const cached = await AsyncStorage.getItem(key);
    if (!cached) return null;

    const cacheData: CacheData<any> = JSON.parse(cached);
    const ageInMinutes = Math.round((Date.now() - cacheData.timestamp) / 1000 / 60);
    
    return ageInMinutes;
  } catch (error) {
    return null;
  }
};

/**
 * Update last sync timestamp
 */
export const updateLastSync = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(CACHE_KEYS.LAST_SYNC, Date.now().toString());
  
  } catch (error) {
    console.error('Error updating last sync:', error);
  }
};

/**
 * Get last sync timestamp
 */
export const getLastSync = async (): Promise<Date | null> => {
  try {
    const timestamp = await AsyncStorage.getItem(CACHE_KEYS.LAST_SYNC);
    return timestamp ? new Date(parseInt(timestamp)) : null;
  } catch (error) {
    return null;
  }
};

/**
 * Read cached data synchronously from memory only (no AsyncStorage I/O).
 */
export const peekFromCache = <T>(key: string): T | null => {
  const cached = memoryCache.get(key) as CacheData<T> | undefined;
  return cached?.data ?? null;
};

// Export cache keys
export { CACHE_KEYS };
