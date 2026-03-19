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
      setAnnouncements(response?.posts?.nodes || []);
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
      setAnnouncements(announcementsResponse?.posts?.nodes || []);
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

  // Auto-load on mount
  useEffect(() => {
    refresh();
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
