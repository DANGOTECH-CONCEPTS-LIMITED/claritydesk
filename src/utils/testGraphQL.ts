/**
 * GraphQL Test Utility
 * Use this to test GraphQL connection and queries
 */

import { fetchGraphQLPosts, fetchAllGraphQLPosts } from '../services/GraphQLService';
import { transformGraphQLPostsToArticles } from '../utils/graphqlUtils';

/**
 * Test GraphQL connection
 */
export const testGraphQLConnection = async () => {
 
  
  try {
    // Test basic query

    const response = await fetchGraphQLPosts(null);
    
   
    if (response.posts.nodes.length > 0) {
      const firstPost = response.posts.nodes[0];
     
      // Test transformation
      const articles = transformGraphQLPostsToArticles([firstPost]);
      
    }
    
    return true;
  } catch (error) {
    console.error('❌ GraphQL Connection Failed:', error);
    return false;
  }
};

/**
 * Test fetching all posts
 */
export const testFetchAllPosts = async () => {

  
  try {
    const posts = await fetchAllGraphQLPosts();
    
    return posts;
  } catch (error) {
    console.error('❌ Failed to fetch all posts:', error);
    return [];
  }
};
