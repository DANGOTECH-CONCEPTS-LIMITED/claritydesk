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
  console.log('🧪 Testing GraphQL Connection...');
  
  try {
    // Test basic query
    console.log('📡 Fetching first 50 posts...');
    const response = await fetchGraphQLPosts(null);
    
    console.log('✅ GraphQL Connection Successful!');
    console.log(`📊 Retrieved ${response.posts.nodes.length} posts`);
    console.log(`📄 Has more pages: ${response.posts.pageInfo.hasNextPage}`);
    
    if (response.posts.nodes.length > 0) {
      const firstPost = response.posts.nodes[0];
      console.log('\n📰 First Post Sample:');
      console.log(`   Title: ${firstPost.title}`);
      console.log(`   URI: ${firstPost.uri}`);
      console.log(`   Date: ${firstPost.date || 'N/A'}`);
      
      // Test transformation
      const articles = transformGraphQLPostsToArticles([firstPost]);
      console.log('\n🔄 Transformed Article:');
      console.log(`   ID: ${articles[0].id}`);
      console.log(`   Category: ${articles[0].category}`);
      console.log(`   Verdict: ${articles[0].verdict}`);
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
  console.log('\n🧪 Testing Fetch All Posts...');
  
  try {
    const posts = await fetchAllGraphQLPosts();
    console.log(`✅ Successfully fetched ${posts.length} total posts`);
    return posts;
  } catch (error) {
    console.error('❌ Failed to fetch all posts:', error);
    return [];
  }
};
