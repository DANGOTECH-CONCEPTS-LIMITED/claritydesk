/**
 * Elections Hook
 * Manages state and actions for election data (announcements and results)
 */

import { useState, useEffect } from 'react';
import { 
  fetchAllElectionAnnouncements, 
  fetchAllElectionCandidates,
  type GraphQLPost 
} from '../services';

interface ElectionsData {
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
  const [announcements, setAnnouncements] = useState<GraphQLPost[]>([]);
  const [candidates, setCandidates] = useState<GraphQLPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAnnouncements = async () => {
    setLoading(true);
    setError(null);
    try {
      const posts = await fetchAllElectionAnnouncements();
      setAnnouncements(posts);
    } catch (err) {
      console.error('Failed to load election announcements:', err);
      setError('Failed to load election announcements');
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
      const [announcementsPosts, candidatesPosts] = await Promise.all([
        fetchAllElectionAnnouncements(),
        fetchAllElectionCandidates(),
      ]);
      setAnnouncements(announcementsPosts);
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

  // Auto-load on mount
  useEffect(() => {
    refresh();
  }, []);

  const data: ElectionsData = {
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
