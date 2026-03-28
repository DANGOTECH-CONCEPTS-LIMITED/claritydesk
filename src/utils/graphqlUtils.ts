/**
 * GraphQL Utils
 * Helper functions for transforming GraphQL data
 */

import { Article } from '../types/home.types';
import { GraphQLPost } from '../services/GraphQLService';

/**
 * Extract category from GraphQL post
 */
const extractCategory = (post: GraphQLPost): string => {
  if (post.categories && post.categories.nodes && post.categories.nodes.length > 0) {
    return post.categories.nodes[0].name;
  }
  return 'FC Other';
};

/**
 * Extract verdict from post tags, then category, then title as last resort.
 * Tags set in the CMS (e.g. "True", "False", "Misleading") are the authoritative source.
 */
const extractVerdict = (title: string, category: string, tags?: Array<{ name: string }>): Article['verdict'] => {
  // 1. Check tags first — most reliable source
  if (tags && tags.length > 0) {
    for (const tag of tags) {
      const t = tag.name.toLowerCase().trim();
      if (t === 'true' || t === 'verified') { return 'True'; }
      if (t === 'false') { return 'False'; }
      if (t === 'misleading') { return 'Misleading'; }
      if (t === 'unverified') { return 'Unverified'; }
    }
  }

  // 2. Fall back to exact-word title matching (more conservative than before)
  const lowerTitle = title.toLowerCase();
  if (/\bfalse\b/.test(lowerTitle) || /\bunverified\b/.test(lowerTitle)) { return 'False'; }
  if (/\bmisleading\b/.test(lowerTitle) || /\baltered\b/.test(lowerTitle)) { return 'Misleading'; }
  if (/\btrue\b/.test(lowerTitle) || /\bverified\b/.test(lowerTitle)) { return 'True'; }

  return 'Unverified';
};

/**
 * Format date string
 */
const formatDate = (dateString: string | undefined): string => {
  if (!dateString) return 'Recent';
  
  try {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
  } catch {
    return 'Recent';
  }
};

/**
 * Extract read time from content
 */
const calculateReadTime = (content: string | undefined, excerpt: string | undefined): string => {
  const text = content || excerpt || '';
  const words = text.split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200)); // Average reading speed: 200 words/min
  return `${minutes} min`;
};

/**
 * Strip HTML tags from string
 */
const stripHtml = (html: string | undefined): string => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').trim();
};

/**
 * Generate ID from URI
 */
const generateIdFromUri = (uri: string): string => {
  // Extract meaningful part from URI
  const parts = uri.split('/').filter(part => part);
  return parts[parts.length - 1] || uri;
};

/**
 * Transform GraphQL post to Article
 */
export const transformGraphQLPostToArticle = (post: GraphQLPost): Article => {
  const category = extractCategory(post);
  const tags = post.tags?.nodes ?? [];
  const verdict = extractVerdict(post.title, category, tags);
  const id = generateIdFromUri(post.uri);

  return {
    id,
    uri: post.uri,
    title: post.title,
    category,
    verdict,
    date: formatDate(post.date),
    readTime: calculateReadTime(post.content, post.excerpt),
    excerpt: stripHtml(post.excerpt),
    imageUrl: post.featuredImage?.node?.sourceUrl,
    imageColor: '#5A7D9A', // Default color
    source: post.author?.node?.name || 'ClarityDesk',
  };
};

/**
 * Transform array of GraphQL posts to Articles
 */
export const transformGraphQLPostsToArticles = (posts: GraphQLPost[]): Article[] => {
  return posts.map(transformGraphQLPostToArticle);
};
