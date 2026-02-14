/**
 * Cache Service
 * Handles data caching for offline-first functionality
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEYS = {
  ARTICLES: 'cache_articles',
  EXPLAINERS: 'cache_explainers',
  DATA_SOJO: 'cache_data_sojo',
  LAST_SYNC: 'cache_last_sync',
} as const;

const CACHE_DURATION = 1000 * 60 * 60 * 24; // 24 hours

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
    await AsyncStorage.setItem(key, JSON.stringify(cacheData));
    console.log(`💾 Cached data for key: ${key}`);
  } catch (error) {
    console.error('Error saving to cache:', error);
  }
};

/**
 * Get data from cache
 */
export const getFromCache = async <T>(key: string): Promise<T | null> => {
  try {
    const cached = await AsyncStorage.getItem(key);
    if (!cached) {
      console.log(`📭 No cache found for key: ${key}`);
      return null;
    }

    const cacheData: CacheData<T> = JSON.parse(cached);
    const age = Date.now() - cacheData.timestamp;
    
    console.log(`📦 Cache found for key: ${key} (age: ${Math.round(age / 1000 / 60)} minutes)`);
    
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
    await AsyncStorage.removeItem(key);
    console.log(`🗑️ Cleared cache for key: ${key}`);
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
    await AsyncStorage.multiRemove(keys);
    console.log('🗑️ Cleared all caches');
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
    console.log('🔄 Updated last sync timestamp');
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

// Export cache keys
export { CACHE_KEYS };
