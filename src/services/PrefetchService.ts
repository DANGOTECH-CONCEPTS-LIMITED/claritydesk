/**
 * PrefetchService
 *
 * Fires all key API endpoints in parallel when the app opens (on the splash
 * screen).  Results are stored in the shared AsyncStorage cache so every other
 * screen finds warm data instantly instead of waiting for a network round-trip.
 *
 * - Uses Promise.allSettled so one slow/failed endpoint never blocks the rest.
 * - Safe to call multiple times; already-cached data is simply overwritten with
 *   fresher data.
 */

import NetInfo from '@react-native-community/netinfo';
import {
  fetchAllGraphQLPosts,
  fetchAllElectionAnnouncements,
  fetchAnnouncements,
  fetchAllElectionCandidates,
  fetchRepositoryDocuments,
  fetchSocialLinks,
  fetchAllMenuItems,
  fetchTeamMembers,
} from './GraphQLService';
import { transformGraphQLPostsToArticles } from '../utils/graphqlUtils';
import { saveToCache, CACHE_KEYS } from './CacheService';

export type PrefetchStatus = 'idle' | 'loading' | 'done' | 'offline';

export type PrefetchProgressCallback = (status: PrefetchStatus) => void;

/**
 * Prefetch all app data in parallel.
 * @param onProgress optional callback fired when status changes
 */
export const prefetchAllData = async (
  onProgress?: PrefetchProgressCallback,
): Promise<void> => {
  const netState = await NetInfo.fetch();
  const isOffline =
    !netState.isConnected || netState.isInternetReachable === false;

  if (isOffline) {
    onProgress?.('offline');
    return;
  }

  onProgress?.('loading');

  // Promise.allSettled polyfill compatible with ES2019 target:
  // wrap each task so one failure never cancels the others.
  const settle = (p: Promise<any>) =>
    p.then(() => ({ ok: true })).catch((err: any) => ({ ok: false, err }));

  const results = await Promise.all([
    // 1. Articles (home + fact-checks + data sojo)
    settle(fetchAllGraphQLPosts().then(posts => {
      const articles = transformGraphQLPostsToArticles(posts);
      if (articles.length > 0) return saveToCache(CACHE_KEYS.ARTICLES, articles);
    })),

    // 2. Election announcements
    settle(fetchAllElectionAnnouncements().then(posts =>
      saveToCache(CACHE_KEYS.ELECTION_ANNOUNCEMENTS, posts),
    )),

    // 3. Election general announcements
    settle(fetchAnnouncements().then(data =>
      saveToCache(
        CACHE_KEYS.ELECTION_GENERAL_ANNOUNCEMENTS,
        data?.announcements?.nodes || [],
      ),
    )),

    // 4. Election candidates
    settle(fetchAllElectionCandidates().then(posts =>
      saveToCache(CACHE_KEYS.ELECTION_CANDIDATES, posts),
    )),

    // 5. Repository documents
    settle(fetchRepositoryDocuments().then(docs =>
      saveToCache(CACHE_KEYS.DOCUMENTS, docs),
    )),

    // 6. Social links
    settle(fetchSocialLinks().then(data => saveToCache(CACHE_KEYS.SOCIAL_LINKS, data))),

    // 7. Navigation menu
    settle(fetchAllMenuItems().then(items =>
      saveToCache(CACHE_KEYS.MENU_ITEMS, items),
    )),

    // 8. Team members
    settle(fetchTeamMembers().then(data => saveToCache(CACHE_KEYS.TEAM_MEMBERS, data))),
  ]);

  const failed = results.filter(r => !r.ok).length;
  if (failed > 0) {
    console.warn(`[Prefetch] ${failed}/${results.length} endpoints failed — cached data will be used for those.`);
  }

  onProgress?.('done');
};
