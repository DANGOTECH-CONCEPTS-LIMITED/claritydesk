/**
 * Tip of the Day Hook
 * Fetches and manages the daily tip from the backend
 */

import { useState, useEffect } from 'react';
import { fetchTipOfTheDay } from '../services/GraphQLService';
import type { DailyTip, DailyTipsResponse } from '../types';

interface UseTipOfTheDayResult {
  tip: DailyTip | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const DEFAULT_TIPS = [
  'Look for multiple credible sources to confirm important information.',
  'Check the date of an article before sharing — old news can be misleading.',
  'Be cautious of headlines that seem too shocking or sensational.',
  'Verify images by doing a reverse image search before believing them.',
  'Look for the original source of a claim, not just who shared it.',
  'Be skeptical of information that confirms your existing beliefs.',
  'Check if other reputable news outlets are reporting the same story.',
];

/**
 * Hook to fetch and manage the tip of the day
 * Falls back to default tips if API fails
 */
export function useTipOfTheDay(): UseTipOfTheDayResult {
  const [tip, setTip] = useState<DailyTip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTip = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetchTipOfTheDay();
      const data = response as DailyTipsResponse;
      
      if (data.dailyTips?.nodes && data.dailyTips.nodes.length > 0) {
        setTip(data.dailyTips.nodes[0]);
      } else {
        // Fallback to default tips if no tip returned
        const dayIndex = new Date().getDate() % DEFAULT_TIPS.length;
        setTip({
          id: 'default',
          title: 'Tip of the Day',
          date: new Date().toISOString(),
          content: DEFAULT_TIPS[dayIndex],
          uri: '',
          slug: '',
        });
      }
    } catch (err) {
      console.error('Failed to fetch tip of the day:', err);
      setError('Failed to load tip');
      
      // Fallback to default tips on error
      const dayIndex = new Date().getDate() % DEFAULT_TIPS.length;
      setTip({
        id: 'default',
        title: 'Tip of the Day',
        date: new Date().toISOString(),
        content: DEFAULT_TIPS[dayIndex],
        uri: '',
        slug: '',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTip();
  }, []);

  return {
    tip,
    loading,
    error,
    refetch: fetchTip,
  };
}
