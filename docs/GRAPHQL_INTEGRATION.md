# GraphQL Backend Integration

## Overview
The app now integrates with the WordPress GraphQL backend at `https://claritydesk.dangotechconcepts.com/graphql` to fetch real content instead of using mock data.

## What Was Implemented

### 1. **GraphQL Service** (`src/services/GraphQLService.ts`)
- Uses native `fetch` API for React Native compatibility
- Query definitions for fetching posts
- Functions to interact with the GraphQL API:
  - `fetchGraphQLPosts(after)` - Fetch posts with pagination
  - `fetchGraphQLPostByUri(uri)` - Fetch a single post by URI
  - `fetchAllGraphQLPosts()` - Fetch all posts (handles pagination automatically)
  - `executeCustomQuery(query, variables)` - Execute custom GraphQL queries

### 2. **GraphQL Utilities** (`src/utils/graphqlUtils.ts`)
- Transform GraphQL posts to Article format used by the app
- Extract categories, verdicts, and metadata from posts
- Format dates and calculate read times
- Strip HTML from excerpts

### 3. **Updated Home Service** (`src/services/HomeService.ts`)
- Now fetches real data from GraphQL API
- Falls back to mock data if API fails
- Maintains backward compatibility

### 4. **Test Utilities** (`src/utils/testGraphQL.ts`)
- Helper functions to test GraphQL connection
- Useful for debugging and verification

## GraphQL Queries

### Get Posts Query
```graphql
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
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

### Get Post by URI Query
```graphql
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
```

## Data Transformation

GraphQL posts are automatically transformed to match the app's Article type:

```typescript
{
  id: string;           // Generated from URI
  title: string;        // From GraphQL post.title
  category: string;     // From post.categories
  verdict: 'False' | 'Misleading' | 'True' | 'Unverified';  // Extracted from title
  date: string;         // Formatted from post.date
  readTime: string;     // Calculated from content/excerpt
  excerpt: string;      // Stripped HTML from post.excerpt
  imageUrl: string;     // From post.featuredImage
  source: string;       // From post.author
}
```

## How It Works

1. **Automatic Fetching**: When the app loads, `HomeService.fetchArticles()` is called
2. **GraphQL Query**: The service queries the GraphQL backend for posts
3. **Transformation**: Posts are transformed into Article objects
4. **Fallback**: If the API fails, mock data is used automatically
5. **Display**: Articles are displayed in the app as before

## Testing the Integration

You can test the GraphQL connection by importing the test utility:

```typescript
import { testGraphQLConnection } from './src/utils/testGraphQL';

// Test connection
testGraphQLConnection();
```

## Customizing Queries

To add custom queries, use the executeCustomQuery function:

```typescript
import { executeCustomQuery } from './src/services/GraphQLService';

const customQuery = `
  query CustomQuery {
    // Your query here
  }
`;

const data = await executeCustomQuery(customQuery, { /* variables */ });
```

## Error Handling

The service includes robust error handling:
- Network errors fall back to mock data
- Console logs help with debugging
- Empty results trigger fallback behavior

## Future Enhancements

Possible improvements:
- Add caching for better performance
- Implement real-time updates
- Add search functionality via GraphQL
- Filter posts by category in the query
- Add mutation support for user interactions

## Files Modified/Created

**Created:**
- `src/services/GraphQLService.ts` - GraphQL service layer
- `src/utils/graphqlUtils.ts` - Transformation utilities
- `src/utils/testGraphQL.ts` - Testing utilities
- `docs/GRAPHQL_INTEGRATION.md` - This documentation

**Modified:**
- `src/services/HomeService.ts` - Updated to use GraphQL
- `src/services/index.ts` - Added GraphQL exports
- `package.json` - Added graphql and graphql-request dependencies

## Dependencies Added

- `graphql` - GraphQL core library (for type definitions)

**Note:** We use React Native's native `fetch` API instead of external GraphQL clients for better compatibility with Metro bundler.

## Next Steps

1. Connect an Android device or start an emulator
2. Run `npm run android` to build and test
3. Check console logs for GraphQL data fetching
4. Verify that real posts from the backend are displayed
