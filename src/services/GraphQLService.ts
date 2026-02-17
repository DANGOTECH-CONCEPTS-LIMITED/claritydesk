/**
 * GraphQL Service
 * Handles GraphQL API calls to WordPress backend
 */

// GraphQL Endpoint
const GRAPHQL_ENDPOINT = 'https://claritydesk.dangotechconcepts.com/graphql';

/**
 * Execute a GraphQL query using fetch
 */
const executeGraphQL = async <T>(query: string, variables?: any): Promise<T> => {
  try {
    console.log('📡 Sending GraphQL request to:', GRAPHQL_ENDPOINT);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables: variables || {},
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ GraphQL response received');

    if (result.errors) {
      throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
    }

    return result.data as T;
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      console.log('⏱️ GraphQL request timed out (device may be offline)');
    } else {
      console.log('❌ GraphQL request failed:', error?.message || error);
    }
    throw error;
  }
};

// GraphQL Types
export interface GraphQLPost {
  title: string;
  uri: string;
  excerpt?: string;
  date?: string;
  content?: string;
  categories?: {
    nodes: Array<{
      name: string;
    }>;
  };
  featuredImage?: {
    node: {
      sourceUrl: string;
    };
  };
  author?: {
    node: {
      name: string;
    };
  };
}

export interface GraphQLPostsResponse {
  posts: {
    nodes: GraphQLPost[];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
}

export interface GraphQLPageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

// GraphQL Queries
const GET_POSTS_QUERY = `
  query GetPosts($after: String) {
    posts(first: 50, after: $after) {
      nodes {
        title
        uri
        excerpt
        date
        categories {
          nodes {
            name
          }
        }
        featuredImage {
          node {
            sourceUrl
          }
        }
        author {
        node {
          name
        }
      }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

const GET_POST_BY_URI_QUERY = `
  query GetPostByUri($uri: String!) {
    postBy(uri: $uri) {
      title
      content
      excerpt
      date
      uri
      categories {
        nodes {
          name
        }
      }
      featuredImage {
        node {
          sourceUrl
        }
      }
      author {
        node {
          name
        }
      }
    }
  }
`;

/**
 * Fetch posts from GraphQL API
 * @param after - Cursor for pagination
 * @returns Promise with posts data
 */
export const fetchGraphQLPosts = async (after: string | null = null): Promise<GraphQLPostsResponse> => {
  try {
    const variables = { after };
    const data = await executeGraphQL<GraphQLPostsResponse>(GET_POSTS_QUERY, variables);
    return data;
  } catch (error) {
    console.log('Error fetching GraphQL posts:', error);
    throw error;
  }
};

/**
 * Fetch a single post by URI
 * @param uri - Post URI (e.g., "/2026/02/13/post-title/")
 * @returns Promise with post data
 */
export const fetchGraphQLPostByUri = async (uri: string): Promise<any> => {
  try {
    const variables = { uri };
    const data = await executeGraphQL(GET_POST_BY_URI_QUERY, variables);
    return data;
  } catch (error) {
    console.log('Error fetching GraphQL post:', error);
    throw error;
  }
};

/**
 * Fetch all posts with pagination
 * @returns Promise with all posts
 */
export const fetchAllGraphQLPosts = async (): Promise<GraphQLPost[]> => {
  let allPosts: GraphQLPost[] = [];
  let hasNextPage = true;
  let endCursor: string | null = null;

  try {
    while (hasNextPage) {
      const response = await fetchGraphQLPosts(endCursor);
      allPosts = [...allPosts, ...response.posts.nodes];
      hasNextPage = response.posts.pageInfo.hasNextPage;
      endCursor = response.posts.pageInfo.endCursor;
    }

    return allPosts;
  } catch (error) {
    console.log('Error fetching all GraphQL posts:', error);
    throw error;
  }
};

/**
 * Execute custom GraphQL query
 * Useful for custom queries not covered by predefined functions
 * @param query - GraphQL query string
 * @param variables - Query variables
 * @returns Promise with query result
 */
export const executeCustomQuery = async <T = any>(query: string, variables?: any): Promise<T> => {
  return executeGraphQL<T>(query, variables);
};
