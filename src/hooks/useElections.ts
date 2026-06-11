/**
 * Elections Hook
 * Manages state and actions for election data (announcements and results)
 */

import { useState, useEffect } from 'react';
import {
  fetchAllElectionAnnouncements,
  fetchElectionPage,
  type GraphQLPost,
  type ElectionPageCandidate,
  type ElectionPageAnnouncement,
} from '../services';
import { getFromCache, saveToCache, CACHE_KEYS } from '../services/CacheService';

interface ElectionsData {
  electionAnnouncements: GraphQLPost[];
  announcements: ElectionPageAnnouncement[];
  candidates: ElectionPageCandidate[];
  electionPageData: any;
  loading: boolean;
  error: string | null;
}

interface ElectionsActions {
  loadAnnouncements: () => Promise<void>;
  loadCandidates: () => Promise<void>;
  refresh: () => Promise<void>;
  clearError: () => void;
}

export const useElections = () => {
  const [electionAnnouncements, setElectionAnnouncements] = useState<GraphQLPost[]>([]);
  const [announcements, setAnnouncements] = useState<ElectionPageAnnouncement[]>([]);
  const [candidates, setCandidates] = useState<ElectionPageCandidate[]>([]);
  const [electionPageData, setElectionPageData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAnnouncements = async () => {
    setLoading(true);
    setError(null);
    try {
      const pageData = await fetchElectionPage();
      setAnnouncements(pageData.announcements);
      setCandidates(pageData.candidates);
      setElectionPageData(pageData.pageData);
    } catch (err) {
      console.error('Failed to load election page data:', err);
      setError('Failed to load election data');
    } finally {
      setLoading(false);
    }
  };

  const loadCandidates = async () => {
    setLoading(true);
    setError(null);
    try {
      const pageData = await fetchElectionPage();
      setCandidates(pageData.candidates);
      setAnnouncements(pageData.announcements);
      setElectionPageData(pageData.pageData);
    } catch (err) {
      console.error('Failed to load election candidates:', err);
      setError('Failed to load election candidates');
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const [electionAnnouncementsPosts, pageData] = await Promise.all([
        fetchAllElectionAnnouncements(),
        fetchElectionPage(),
      ]);
      setElectionAnnouncements(electionAnnouncementsPosts);
      setAnnouncements(pageData.announcements);
      setCandidates(pageData.candidates);
      setElectionPageData(pageData.pageData);
    } catch (err) {
      console.error('Failed to refresh election data:', err);
      setError('Failed to refresh election data');
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  // Auto-load on mount — serve cache immediately then refresh in background
  useEffect(() => {
    const loadFromCacheThenRefresh = async () => {
      // 1. Serve whatever's already cached so screens are instant
      const [cachedElectionAnnouncements, cachedPageData] = await Promise.all([
        getFromCache<GraphQLPost[]>(CACHE_KEYS.ELECTION_ANNOUNCEMENTS),
        getFromCache<{ candidates: ElectionPageCandidate[]; announcements: ElectionPageAnnouncement[] }>(CACHE_KEYS.ELECTION_PAGE),
      ]);

      if (cachedElectionAnnouncements && cachedElectionAnnouncements.length > 0) {
        setElectionAnnouncements(cachedElectionAnnouncements);
      }
      if (cachedPageData) {
        if (cachedPageData.candidates.length > 0) setCandidates(cachedPageData.candidates);
        if (cachedPageData.announcements.length > 0) setAnnouncements(cachedPageData.announcements);
        setLoading(false); // stop spinner as soon as cache lands
      }

      // 2. Background network refresh — updates cache and state silently
      try {
        const [electionAnnouncementsPosts, pageData] = await Promise.all([
          fetchAllElectionAnnouncements(),
          fetchElectionPage(),
        ]);
        setElectionAnnouncements(electionAnnouncementsPosts);
        setAnnouncements(pageData.announcements);
        setCandidates(pageData.candidates);
        setElectionPageData(pageData.pageData);

        // Update cache with fresh data
        await Promise.all([
          saveToCache(CACHE_KEYS.ELECTION_ANNOUNCEMENTS, electionAnnouncementsPosts),
          saveToCache(CACHE_KEYS.ELECTION_PAGE, pageData),
        ]);
      } catch (err) {
        console.warn('[useElections] background refresh failed:', err);
        if (!cachedPageData && !cachedElectionAnnouncements) {
          setError('Failed to load election data');
        }
      } finally {
        setLoading(false);
      }
    };

    loadFromCacheThenRefresh();
  }, []);

  const data: ElectionsData = {
    electionAnnouncements,
    announcements,
    candidates,
    electionPageData,
    loading,
    error,
  };

  const actions: ElectionsActions = {
    loadAnnouncements,
    loadCandidates,
    refresh,
    clearError,
  };

  return { data, actions };
};
