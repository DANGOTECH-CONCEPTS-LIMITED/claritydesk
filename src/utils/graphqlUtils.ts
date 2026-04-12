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
 * Format an authors array into a readable string: "A", "A & B", "A, B & C"
 */
export const formatAuthors = (authors: Array<{ name: string }>): string => {
  if (authors.length === 0) return 'ClarityDesk';
  if (authors.length === 1) return authors[0].name;
  if (authors.length === 2) return `${authors[0].name} & ${authors[1].name}`;
  const allButLast = authors.slice(0, -1).map(a => a.name).join(', ');
  return `${allButLast} & ${authors[authors.length - 1].name}`;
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
    ...(() => {
      // Merge coAuthors + author.node, deduplicate by name
      const seen = new Set<string>();
      const merged: Array<{ name?: string; avatar?: { url?: string } }> = [];
      for (const a of (post.coAuthors ?? [])) {
        const key = (a.name || '').toLowerCase();
        if (!seen.has(key)) { seen.add(key); merged.push(a); }
      }
      if (post.author?.node) {
        const key = (post.author.node.name || '').toLowerCase();
        if (!seen.has(key)) { seen.add(key); merged.push(post.author.node); }
      }
      const rawAuthors = merged.length > 0 ? merged : [];
      const authors = rawAuthors.map(a => ({
        name: a.name || 'ClarityDesk',
        avatarUrl: a.avatar?.url,
      }));
      return {
        authors,
        source: formatAuthors(authors),
        authorAvatarUrl: authors[0]?.avatarUrl,
      };
    })(),
  };
};

/**
 * Transform array of GraphQL posts to Articles
 */
export const transformGraphQLPostsToArticles = (posts: GraphQLPost[]): Article[] => {
  return posts.map(transformGraphQLPostToArticle);
};
