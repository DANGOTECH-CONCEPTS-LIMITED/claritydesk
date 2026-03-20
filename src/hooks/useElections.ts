/**
 * Elections Hook
 * Manages state and actions for election data (announcements and results)
 */

import { useState, useEffect } from 'react';
import { 
  fetchAnnouncements,
  fetchAllElectionAnnouncements, 
  fetchAllElectionCandidates,
  type GraphQLPost 
} from '../services';
import { getFromCache, saveToCache, CACHE_KEYS } from '../services/CacheService';

interface ElectionsData {
  electionAnnouncements: GraphQLPost[];
  announcements: GraphQLPost[];
  candidates: GraphQLPost[];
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
  const [announcements, setAnnouncements] = useState<GraphQLPost[]>([]);
  const [candidates, setCandidates] = useState<GraphQLPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAnnouncements = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchAnnouncements();
      setAnnouncements(response?.announcements?.nodes || []);
    } catch (err) {
      console.error('Failed to load announcements:', err);
      setError('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const loadCandidates = async () => {
    setLoading(true);
    setError(null);
    try {
      const posts = await fetchAllElectionCandidates();
      setCandidates(posts);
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
      const [announcementsResponse, electionAnnouncementsPosts, candidatesPosts] = await Promise.all([
        fetchAnnouncements(),
        fetchAllElectionAnnouncements(),
        fetchAllElectionCandidates(),
      ]);
      setAnnouncements(announcementsResponse?.announcements?.nodes || []);
      setElectionAnnouncements(electionAnnouncementsPosts);
      setCandidates(candidatesPosts);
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
      const [cachedElectionAnnouncements, cachedAnnouncements, cachedCandidates] = await Promise.all([
        getFromCache<GraphQLPost[]>(CACHE_KEYS.ELECTION_ANNOUNCEMENTS),
        getFromCache<GraphQLPost[]>(CACHE_KEYS.ELECTION_GENERAL_ANNOUNCEMENTS),
        getFromCache<GraphQLPost[]>(CACHE_KEYS.ELECTION_CANDIDATES),
      ]);

      if (cachedElectionAnnouncements && cachedElectionAnnouncements.length > 0) {
        setElectionAnnouncements(cachedElectionAnnouncements);
      }
      if (cachedAnnouncements && cachedAnnouncements.length > 0) {
        setAnnouncements(cachedAnnouncements);
      }
      if (cachedCandidates && cachedCandidates.length > 0) {
        setCandidates(cachedCandidates);
        setLoading(false); // stop spinner as soon as cache lands
      }

      // 2. Background network refresh — updates cache and state silently
      try {
        const [announcementsResponse, electionAnnouncementsPosts, candidatesPosts] = await Promise.all([
          fetchAnnouncements(),
          fetchAllElectionAnnouncements(),
          fetchAllElectionCandidates(),
        ]);
        const freshAnnouncements = announcementsResponse?.announcements?.nodes || [];
        setAnnouncements(freshAnnouncements);
        setElectionAnnouncements(electionAnnouncementsPosts);
        setCandidates(candidatesPosts);

        // Update cache with fresh data
        await Promise.all([
          saveToCache(CACHE_KEYS.ELECTION_ANNOUNCEMENTS, electionAnnouncementsPosts),
          saveToCache(CACHE_KEYS.ELECTION_GENERAL_ANNOUNCEMENTS, freshAnnouncements),
          saveToCache(CACHE_KEYS.ELECTION_CANDIDATES, candidatesPosts),
        ]);
      } catch (err) {
        console.warn('[useElections] background refresh failed:', err);
        if (!cachedCandidates && !cachedAnnouncements && !cachedElectionAnnouncements) {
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
