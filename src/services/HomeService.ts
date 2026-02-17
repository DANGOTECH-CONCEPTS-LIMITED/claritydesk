/**
 * Home Service
 * Handles API calls and external data operations
 */

import { BaseService } from './BaseService';
import { Article } from '../types/home.types';
import { fetchAllGraphQLPosts } from './GraphQLService';
import { transformGraphQLPostsToArticles } from '../utils/graphqlUtils';
import { saveToCache, getFromCache, CACHE_KEYS } from './CacheService';
import NetInfo from '@react-native-community/netinfo';

export class HomeService extends BaseService {
  /**
   * Fetch fact-check articles with offline-first support
   * @param useCache - Whether to try cache first when offline
   */
  async fetchArticlesWithCache(useCache: boolean = true): Promise<Article[]> {
    // When offline and cache is available, use cache immediately
    if (useCache) {
      const netState = await NetInfo.fetch();
      const isOffline = !netState.isConnected || netState.isInternetReachable === false;

      if (isOffline) {
        console.log('📴 Device is offline, loading from cache...');
        const cached = await getFromCache<Article[]>(CACHE_KEYS.ARTICLES);
        if (cached && cached.length > 0) {
          console.log(`✅ Using CACHED data offline (${cached.length} articles)`);
          return cached;
        }
        console.log('⚠️ No cached data available while offline');
        return [];
      }
    }

    try {
      console.log('🔄 Fetching articles from GraphQL API...');

      // Fetch from GraphQL API
      const posts = await fetchAllGraphQLPosts();
      const articles = transformGraphQLPostsToArticles(posts);

      if (articles.length > 0) {
        console.log('✅ SUCCESS: Using REAL API data');
        console.log(`📊 Fetched ${articles.length} articles from GraphQL`);
        console.log('📰 Articles:', articles);

        // Cache the fresh data
        if (useCache) {
          await saveToCache(CACHE_KEYS.ARTICLES, articles);
        }

        return articles;
      }

      // Fallback to cache or mock data if no posts returned
      console.log('⚠️ WARNING: No posts returned from API');
      return await this.getFallbackArticles(useCache);
    } catch (error) {
      console.log('❌ GraphQL API failed:', error);

      // Try to load from cache when API fails
      return await this.getFallbackArticles(useCache);
    }
  }

  /**
   * Get fallback articles (from cache only, no dummy data)
   */
  private async getFallbackArticles(useCache: boolean): Promise<Article[]> {
    if (useCache) {
      console.log('📦 Attempting to load from cache...');
      const cached = await getFromCache<Article[]>(CACHE_KEYS.ARTICLES);
      
      if (cached && cached.length > 0) {
        console.log(`✅ Using CACHED data (${cached.length} articles)`);
        return cached;
      }
    }
    
    console.log('⚠️ No data available (API failed, no cache found)');
    return [];
  }

  /**
   * Fetch fact-check articles from GraphQL API
   * Falls back to cache if API fails, returns empty array if no cache
   * @deprecated Use fetchArticlesWithCache for offline-first support
   */
  async fetchArticles(): Promise<Article[]> {
    return this.fetchArticlesWithCache(false); // Backward compatibility - no caching
  }

  /**
   * Fetch explainer articles
   * Currently returns mock data
   */
  async fetchExplainerArticles(): Promise<Article[]> {
    await new Promise<void>(resolve => setTimeout(resolve, 300));

    return [
      {
        id: 'ex-1',
        title: 'Understanding Inflation: How It Impacts Everyday Life',
        category: 'EX Politics',
        date: 'Feb 4, 2026',
        readTime: '8 min read',
        excerpt: 'A comprehensive guide to understanding how inflation affects daily expenses...',
        imageUrl:
          'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ex-2',
        title: 'How to Verify Information During Election Season',
        category: 'EX Politics',
        date: 'Jan 31, 2026',
        readTime: '7 min read',
        excerpt: 'Essential tips for spotting misinformation during election periods...',
        imageUrl:
          'https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ex-3',
        title: 'Why Civic Engagement Matters for Communities',
        category: 'EX Education',
        date: 'Jan 12, 2026',
        readTime: '6 min read',
        excerpt: 'How active participation strengthens communities and democracy...',
        imageUrl:
          'https://images.unsplash.com/photo-1573497491765-dccce02c3021?auto=format&fit=crop&w=800&q=80',
      },
    ];
  }

  /**
   * Fetch Data | Sojo articles
   * Currently returns mock data
   */
  async fetchDataSojoArticles(): Promise<Article[]> {
    await new Promise<void>(resolve => setTimeout(resolve, 300));

    return [
      {
        id: 'ds-1',
        title: 'Analyzing Government Budget Allocation Trends Over 6 Years',
        category: 'Data | Sojo',
        date: 'Feb 1, 2026',
        readTime: '10 min read',
        excerpt: 'Data-driven analysis of how government spending priorities have shifted...',
        imageUrl:
          'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ds-2',
        title: 'Education Spending by Region: Interactive Data Breakdown',
        category: 'Data | Sojo',
        date: 'Jan 28, 2026',
        readTime: '6 min read',
        excerpt: 'Explore regional differences in education funding allocation...',
        imageUrl:
          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ds-3',
        title: 'Healthcare Infrastructure Analysis: A Regional Study',
        category: 'Data | Sojo',
        date: 'Jan 25, 2026',
        readTime: '8 min read',
        excerpt: 'Examining the state of healthcare infrastructure across regions...',
        imageUrl:
          'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ds-4',
        title: 'Urban Development Solutions: Community-Led Initiatives',
        category: 'Data | Sojo',
        date: 'Jan 20, 2026',
        readTime: '12 min read',
        excerpt: 'How communities are driving urban development through local solutions...',
        imageUrl:
          'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=800&q=80',
      },
    ];
  }
}
