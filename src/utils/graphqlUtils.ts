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
 * Extract verdict from post title or category
 */
const extractVerdict = (title: string, category: string): Article['verdict'] => {
  const lowerTitle = title.toLowerCase();
  const lowerCategory = category.toLowerCase();
  
  if (lowerTitle.includes('false') || lowerTitle.includes('not') || lowerTitle.includes('hasn\'t')) {
    return 'False';
  }
  if (lowerTitle.includes('misleading') || lowerTitle.includes('altered')) {
    return 'Misleading';
  }
  if (lowerTitle.includes('true') || lowerTitle.includes('verified') || lowerTitle.includes('validated')) {
    return 'True';
  }
  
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
  const verdict = extractVerdict(post.title, category);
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
