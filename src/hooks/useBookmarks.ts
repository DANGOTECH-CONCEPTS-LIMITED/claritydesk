/**
 * Bookmarks Hook
 * Manages saving posts for offline reading using AsyncStorage
 */

import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BOOKMARKS_KEY = 'saved_bookmarks';

export type BookmarkType = 'fact-check' | 'blog' | 'explainer' | 'data-sojo' | 'document';

export interface BookmarkedItem {
  id: string;
  uri?: string;
  type: BookmarkType;
  title: string;
  category?: string;
  date: string;
  imageUrl?: string;
  excerpt?: string;
  savedAt: number;
  source?: string;
}

let listeners: Array<() => void> = [];

const notifyListeners = () => {
  listeners.forEach(fn => fn());
};

export const useBookmarks = () => {
  const [bookmarks, setBookmarks] = useState<BookmarkedItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookmarks = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(BOOKMARKS_KEY);
      if (stored) {
        setBookmarks(JSON.parse(stored));
      } else {
        setBookmarks([]);
      }
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookmarks();
    listeners.push(loadBookmarks);
    return () => {
      listeners = listeners.filter(fn => fn !== loadBookmarks);
    };
  }, [loadBookmarks]);

  const isBookmarked = useCallback(
    (id: string, type: BookmarkType): boolean => {
      return bookmarks.some(b => b.id === id && b.type === type);
    },
    [bookmarks],
  );

  const toggleBookmark = useCallback(
    async (item: Omit<BookmarkedItem, 'savedAt'>) => {
      try {
        const stored = await AsyncStorage.getItem(BOOKMARKS_KEY);
        const current: BookmarkedItem[] = stored ? JSON.parse(stored) : [];
        const exists = current.findIndex(b => b.id === item.id && b.type === item.type);

        let updated: BookmarkedItem[];
        if (exists >= 0) {
          updated = current.filter((_, i) => i !== exists);
        } else {
          updated = [{ ...item, savedAt: Date.now() }, ...current];
        }

        await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
        setBookmarks(updated);
        notifyListeners();
        return exists < 0; // true if saved, false if removed
      } catch (error) {
        console.error('Error toggling bookmark:', error);
        return false;
      }
    },
    [],
  );

  const removeBookmark = useCallback(
    async (id: string, type: BookmarkType) => {
      try {
        const stored = await AsyncStorage.getItem(BOOKMARKS_KEY);
        const current: BookmarkedItem[] = stored ? JSON.parse(stored) : [];
        const updated = current.filter(b => !(b.id === id && b.type === type));
        await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
        setBookmarks(updated);
        notifyListeners();
      } catch (error) {
        console.error('Error removing bookmark:', error);
      }
    },
    [],
  );

  const clearAllBookmarks = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(BOOKMARKS_KEY);
      setBookmarks([]);
      notifyListeners();
    } catch (error) {
      console.error('Error clearing bookmarks:', error);
    }
  }, []);

  return {
    bookmarks,
    loading,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    clearAllBookmarks,
    count: bookmarks.length,
  };
};
