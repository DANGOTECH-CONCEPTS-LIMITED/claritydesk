/**
 * GraphQL Service
 * Handles GraphQL API calls to WordPress backend
 */

// GraphQL Endpoint
const GRAPHQL_ENDPOINT = 'https://claritydesk.org/graphql';

/**
 * Execute a GraphQL query using fetch
 */
const executeGraphQL = async <T>(
  query: string,
  variables?: any,
): Promise<T> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
        'Referer': 'https://claritydesk.org/',
        'Accept-Language': 'en-US,en;q=0.9',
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
    
    if (result.message && result.message.includes('Access denied')) {
      throw new Error(`Access denied by bot protection: ${result.message}`);
    }

    if (result.errors) {
      throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
    }

    return result.data as T;
  } catch (error: any) {
    throw error;
  }
};

// GraphQL Types
export interface GraphQLPost {
  __typename?: string;
  id?: string;
  databaseId?: number;
  title: string;
  uri: string;
  excerpt?: string;
  date?: string;
  content?: string;
  categories?: {
    nodes: Array<{
      name: string;
      slug?: string;
    }>;
  };
  tags?: {
    nodes: Array<{
      name: string;
      slug?: string;
    }>;
  };
  featuredImage?: {
    node: {
      sourceUrl: string;
      altText?: string;
    };
  };
  author?: {
    node: {
      name: string;
      avatar?: {
        url?: string;
      };
    };
  };
  // Populated by the Co-Authors custom plugin
  coAuthors?: Array<{
    name?: string;
    avatar?: {
      url?: string;
    };
  }>;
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

export interface GraphQLAnnouncementsResponse {
  announcements: {
    nodes: GraphQLPost[];
  };
}

export interface ElectionPageCandidate {
  id: string;
  candidate: string;
  party: string;
  votes: number;
  percentage: number;
  imageUrl: string | null;
  color: string;
}

export interface ElectionPageAnnouncement {
  id: string;
  title: string;
  uri: string;
  date: string;
  badges: string[];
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
        tags {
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
            avatar {
              url
            }
          }
        }
        coAuthors {
          name
          avatar {
            url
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
      tags {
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
          avatar {
            url
          }
        }
      }
    }
  }
`;

const GET_POST_BY_NODE_URI_QUERY = `
  query PostByUri($uri: String!) {
    nodeByUri(uri: $uri) {
      __typename
      ... on Post {
        id
        databaseId
        title
        slug
        uri
        date
        modified
        content
        excerpt
        link
        author {
          node {
            name
            avatar {
              url
            }
          }
        }
        coAuthors {
          name
          avatar {
            url
          }
        }
        categories {
          nodes {
            name
            slug
          }
        }
        tags {
          nodes {
            name
            slug
          }
        }
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
      }
      ... on Announcement {
        databaseId
        title
        uri
        date
        content
      }
    }
  }
`;

const GET_POSTS_BY_CATEGORY_QUERY = `
  query GetPostsByCategory($categoryName: String!, $after: String) {
    posts(first: 50, after: $after, where: { categoryName: $categoryName }) {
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
            avatar {
              url
            }
          }
        }
        coAuthors {
          name
          avatar {
            url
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

// Query to get election announcements and fact-checks
const GET_ELECTION_ANNOUNCEMENTS_QUERY = `
  query GetElectionAnnouncements($after: String) {
    posts(first: 50, after: $after, where: { categoryName: "elections" }) {
      nodes {
        id
        title
        uri
        excerpt
        date
        content
        categories {
          nodes {
            name
            slug
          }
        }
        tags {
          nodes {
            name
            slug
          }
        }
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
        author {
          node {
            name
            avatar {
              url
            }
          }
        }
        coAuthors {
          name
          avatar {
            url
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

// Query to get latest announcements category posts
const GET_ANNOUNCEMENTS_QUERY = `
  query AnnouncementList {
    announcements(first: 10) {
      nodes {
        databaseId
        title
        uri
        date
      }
    }
  }
`;

// Query to get election results (can be filtered by tags)
const GET_ELECTION_RESULTS_QUERY = `
  query GetElectionResults($after: String, $tag: String) {
    posts(
      first: 50, 
      after: $after, 
      where: { 
        categoryName: "elections", 
        tag: $tag
      }
    ) {
      nodes {
        id
        title
        uri
        excerpt
        date
        content
        categories {
          nodes {
            name
            slug
          }
        }
        tags {
          nodes {
            name
            slug
          }
        }
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
        author {
          node {
            name
            avatar {
              url
            }
          }
        }
        coAuthors {
          nodes {
            name
            avatar {
              url
            }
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

// Query to get election candidate results
const GET_ELECTION_CANDIDATES_QUERY = `
  query ElectionResults($after: String) {
    electionCandidates(first: 20, after: $after) {
      nodes {
        databaseId
        title
        uri
        date
        content
        featuredImage {
          node {
            sourceUrl
            altText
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

const GET_ELECTION_PAGE_QUERY = `
  query GetElectionPage {
    page(id: "/elections/", idType: URI) {
      id
      title
      uri
      content
    }
  }
`;

const GET_TIP_OF_THE_DAY_QUERY = `
  query TipOfTheDay {
    dailyTips(
      first: 1
      where: {
        orderby: {
          field: DATE
          order: DESC
        }
      }
    ) {
      nodes {
        id
        title
        date
        content
        uri
        slug
      }
    }
  }
`;

const GET_PRIMARY_MENU_QUERY = `
  query GetPrimaryMenu($first: Int!, $after: String) {
    menuItems(
      first: $first
      after: $after
      where: { location: PRIMARY }
    ) {
      nodes {
        id
        label
        url
        path
        parentId
        order
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

const GET_PAGE_BY_URI_QUERY = `
  query GetPageByUri($uri: String!) {
    pageBy(uri: $uri) {
      id
      title
      content
      slug
      uri
      author {
        node {
          name
          avatar {
            url
          }
        }
      }
      coAuthors {
        name
        avatar {
          url
        }
      }
    }
  }
`;

// Query to get team members (custom post type)
const GET_TEAM_MEMBERS_QUERY = `
  query GetTeamMembers {
    teamMembers(first: 100, where: { orderby: { field: MENU_ORDER, order: ASC } }) {
      nodes {
        id
        title
        excerpt
        content
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
        customFields {
          position
          email
          phone
          twitter
          linkedin
          facebook
        }
      }
    }
  }
`;

// Query to get social media links
const GET_SOCIAL_LINKS_QUERY = `
  query GetSocialLinks {
    socialLinks(first: 100) {
      nodes {
        id
        title
        customFields {
          platform
          url
          icon
          color
        }
      }
    }
  }
`;

// Query to get About page with sections
const GET_ABOUT_PAGE_QUERY = `
  query GetAboutPage {
    pageBy(uri: "/about/about-us/") {
      id
      title
      content
    }
  }
`;

// Query to get Contact page with form fields
const GET_CONTACT_PAGE_QUERY = `
  query GetContactPage {
    pageBy(uri: "/contact/") {
      id
      title
      content
      customFields {
        email
        phone
        address
        whatsappNumber
        socialLinks {
          platform
          url
          icon
          color
        }
      }
    }
  }
`;

// Query to get Policies
const GET_POLICIES_QUERY = `
  query GetPolicies {
    policies(first: 100) {
      nodes {
        id
        title
        excerpt
        content
        date
        customFields {
          status
          category
          policyType
          effectiveDate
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
export const fetchGraphQLPosts = async (
  after: string | null = null,
): Promise<GraphQLPostsResponse> => {
  try {
    const variables = { after };
    const data = await executeGraphQL<GraphQLPostsResponse>(
      GET_POSTS_QUERY,
      variables,
    );
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch a single post by URI (legacy postBy query)
 * @param uri - Post URI (e.g., "/2026/02/13/post-title/")
 * @returns Promise with post data
 */
export const fetchGraphQLPostByUri = async (uri: string): Promise<any> => {
  try {
    const variables = { uri };
    const data = await executeGraphQL(GET_POST_BY_URI_QUERY, variables);
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch full content details by URI using nodeByUri query.
 * Supports both Post and Announcement nodes.
 * @param uri - Content URI slug (e.g., "/post-title/" or "/announcements/example/")
 * @returns Promise with nodeByUri data ({ nodeByUri: { __typename, ...node } })
 */
export const fetchPostByNodeUri = async (uri: string): Promise<any> => {
  try {
    const variables = { uri };
    console.warn('[fetchPostByNodeUri] Fetching URI:', uri);
    const data = await executeGraphQL(GET_POST_BY_NODE_URI_QUERY, variables);
    const node = (data as any)?.nodeByUri;
    console.warn('[fetchPostByNodeUri] Response for:', uri, {
      __typename: node?.__typename,
      title: node?.title,
      contentLength: node?.content?.length,
      contentSnippet: node?.content?.substring(0, 800),
      hasContent: !!node?.content,
    });
    return data;
  } catch (error) {
    console.warn('[fetchPostByNodeUri] ERROR for URI:', uri, error);
    throw error;
  }
};

/**
 * Fetch posts by category name
 * @param categoryName - Category name (e.g., "Data stories")
 * @param after - Cursor for pagination
 * @returns Promise with posts data
 */
export const fetchGraphQLPostsByCategory = async (
  categoryName: string,
  after: string | null = null,
): Promise<GraphQLPostsResponse> => {
  try {
    const variables = { categoryName, after };
    const data = await executeGraphQL<GraphQLPostsResponse>(
      GET_POSTS_BY_CATEGORY_QUERY,
      variables,
    );
    return data;
  } catch (error) {
    console.error('Error fetching posts by category:', error);
    throw error;
  }
};

/**
 * Fetch all posts for a specific category (with pagination)
 * @param categoryName - Category name (e.g., "Data stories")
 * @returns Promise with all posts in that category
 */
export const fetchAllPostsByCategory = async (
  categoryName: string,
): Promise<GraphQLPost[]> => {
  let allPosts: GraphQLPost[] = [];
  let hasNextPage = true;
  let endCursor: string | null = null;

  try {
    while (hasNextPage) {
      const response = await fetchGraphQLPostsByCategory(
        categoryName,
        endCursor,
      );
      allPosts = [...allPosts, ...response.posts.nodes];
      hasNextPage = response.posts.pageInfo.hasNextPage;
      endCursor = response.posts.pageInfo.endCursor;
    }

    return allPosts;
  } catch (error) {
    console.error(
      `Error fetching all posts for category "${categoryName}":`,
      error,
    );
    throw error;
  }
};

/**
 * Fetch election announcements and fact-checks
 * @param after - Cursor for pagination
 * @returns Promise with election posts data
 */
export const fetchElectionAnnouncements = async (
  after: string | null = null,
): Promise<any> => {
  try {
    const variables = { after };
    const data = await executeGraphQL(
      GET_ELECTION_ANNOUNCEMENTS_QUERY,
      variables,
    );
    return data;
  } catch (error) {
    console.error('Error fetching election announcements:', error);
    throw error;
  }
};

/**
 * Fetch all election announcements (with pagination)
 * @returns Promise with all election announcements
 */
export const fetchAllElectionAnnouncements = async (): Promise<
  GraphQLPost[]
> => {
  let allPosts: GraphQLPost[] = [];
  let hasNextPage = true;
  let endCursor: string | null = null;

  try {
    while (hasNextPage) {
      const response = await fetchElectionAnnouncements(endCursor);
      if (response?.posts?.nodes) {
        allPosts = [...allPosts, ...response.posts.nodes];
        hasNextPage = response.posts.pageInfo?.hasNextPage || false;
        endCursor = response.posts.pageInfo?.endCursor || null;
      } else {
        hasNextPage = false;
      }
    }

    return allPosts;
  } catch (error) {
    console.error('Error fetching all election announcements:', error);
    throw error;
  }
};

/**
 * Fetch latest announcements posts from announcements category
 * @returns Promise with announcements posts data
 */
export const fetchAnnouncements =
  async (): Promise<GraphQLAnnouncementsResponse> => {
    try {
      const data = await executeGraphQL<GraphQLAnnouncementsResponse>(
        GET_ANNOUNCEMENTS_QUERY,
      );
      return data;
    } catch (error) {
      console.error('Error fetching announcements:', error);
      throw error;
    }
  };

/**
 * Fetch election results
 * @param after - Cursor for pagination
 * @param tag - Optional tag filter (e.g., "results", "preliminary", "final")
 * @returns Promise with election results data
 */
export const fetchElectionResults = async (
  after: string | null = null,
  tag: string | null = null,
): Promise<any> => {
  try {
    const variables = { after, tag };
    const data = await executeGraphQL(GET_ELECTION_RESULTS_QUERY, variables);
    return data;
  } catch (error) {
    console.error('Error fetching election results:', error);
    throw error;
  }
};

/**
 * Fetch all election results (with pagination)
 * @param tag - Optional tag filter
 * @returns Promise with all election results
 */
export const fetchAllElectionResults = async (
  tag: string | null = null,
): Promise<GraphQLPost[]> => {
  let allPosts: GraphQLPost[] = [];
  let hasNextPage = true;
  let endCursor: string | null = null;

  try {
    while (hasNextPage) {
      const response = await fetchElectionResults(endCursor, tag);
      if (response?.posts?.nodes) {
        allPosts = [...allPosts, ...response.posts.nodes];
        hasNextPage = response.posts.pageInfo?.hasNextPage || false;
        endCursor = response.posts.pageInfo?.endCursor || null;
      } else {
        hasNextPage = false;
      }
    }

    return allPosts;
  } catch (error) {
    console.error('Error fetching all election results:', error);
    throw error;
  }
};

/**
 * Fetch election candidates (for results display)
 * @param after - Cursor for pagination
 * @returns Promise with election candidates data
 */
export const fetchElectionCandidates = async (
  after: string | null = null,
): Promise<any> => {
  try {
    const variables = { after };
    const data = await executeGraphQL(GET_ELECTION_CANDIDATES_QUERY, variables);
    return data;
  } catch (error) {
    console.error('Error fetching election candidates:', error);
    throw error;
  }
};

/**
 * Fetch all election candidates (with pagination)
 * @returns Promise with all election candidates
 */
export const fetchAllElectionCandidates = async (): Promise<GraphQLPost[]> => {
  let allPosts: GraphQLPost[] = [];
  let hasNextPage = true;
  let endCursor: string | null = null;

  try {
    while (hasNextPage) {
      const response = await fetchElectionCandidates(endCursor);
      if (response?.electionCandidates?.nodes) {
        allPosts = [...allPosts, ...response.electionCandidates.nodes];
        hasNextPage =
          response.electionCandidates.pageInfo?.hasNextPage || false;
        endCursor = response.electionCandidates.pageInfo?.endCursor || null;
      } else {
        hasNextPage = false;
      }
    }

    return allPosts;
  } catch (error) {
    console.error('Error fetching all election candidates:', error);
    throw error;
  }
};

// --- Election page HTML parsers ---

const parseElectionResultsFromHtml = (
  html: string,
): ElectionPageCandidate[] => {
  const results: ElectionPageCandidate[] = [];
  const rowParts = html.split('<div class="result-row"');
  rowParts.slice(1).forEach((part, index) => {
    const colorMatch = part.match(/style="[^"]*--party-color:([^;"]+)/);
    const color = colorMatch ? colorMatch[1].trim() : '#007AFF';
    const imgMatch = part.match(
      /\bsrc="(https?:\/\/[^"]+\.(?:jpg|jpeg|png|webp|gif)[^"]*)"/,
    );
    const imageUrl = imgMatch ? imgMatch[1] : null;
    const nameMatch = part.match(/<h4 class="result-name">([^<]+)<\/h4>/);
    if (!nameMatch) return;
    const partyMatch = part.match(/<span class="result-party">([^<]+)<\/span>/);
    const votesMatch = part.match(/<span>(\d+)\s*votes?<\/span>/i);
    const percentMatch = part.match(
      /class="result-bar-fill"\s+style="width:([\d.]+)%"/,
    );
    results.push({
      id: String(index),
      candidate: nameMatch[1].trim(),
      party: partyMatch?.[1]?.trim() || 'Party not listed',
      votes: votesMatch ? parseInt(votesMatch[1], 10) : 0,
      percentage: percentMatch ? parseFloat(percentMatch[1]) : 0,
      imageUrl,
      color,
    });
  });
  return results;
};

const parseElectionAnnouncementsFromHtml = (
  html: string,
): ElectionPageAnnouncement[] => {
  const announcementsIdx = html.indexOf('<div class="announcements">');
  if (announcementsIdx === -1) return [];
  const section = html.slice(announcementsIdx);
  // Split by href="url" class="announcement-card" — capturing group captures the URI
  const parts = section.split(/href="([^"]+)"[^>]*class="announcement-card"/);
  const announcements: ElectionPageAnnouncement[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const uri = parts[i];
    const content = parts[i + 1] || '';
    const titleMatch = content.match(/<h4>([^<]+)<\/h4>/);
    if (!titleMatch) continue;
    const dateMatch = content.match(/<small>([^<]+)<\/small>/);
    const badgeRegex = /<span class="badge">([^<]+)<\/span>/g;
    const badgeMatches: string[] = [];
    let badgeMatch: RegExpExecArray | null;
    // eslint-disable-next-line no-cond-assign
    while ((badgeMatch = badgeRegex.exec(content)) !== null) {
      badgeMatches.push(badgeMatch[1].trim());
    }
    announcements.push({
      id: String(Math.floor(i / 2)),
      title: titleMatch[1].trim(),
      uri,
      date: dateMatch?.[1]?.trim() || '',
      badges: badgeMatches,
    });
  }
  return announcements;
};

/**
 * Fetch elections page and parse structured results and announcements from HTML
 */
export const fetchElectionPage = async (): Promise<{
  candidates: ElectionPageCandidate[];
  announcements: ElectionPageAnnouncement[];
  pageData: any;
}> => {
  try {
    const data = await executeGraphQL<{ page: { content: string } | null }>(
      GET_ELECTION_PAGE_QUERY,
    );
    const html = data?.page?.content || '';
    return {
      candidates: parseElectionResultsFromHtml(html),
      announcements: parseElectionAnnouncementsFromHtml(html),
      pageData: data,
    };
  } catch (error) {
    console.error('Error fetching election page:', error);
    return { candidates: [], announcements: [], pageData: null };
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
export const executeCustomQuery = async <T = any>(
  query: string,
  variables?: any,
): Promise<T> => {
  return executeGraphQL<T>(query, variables);
};

/**
 * Fetch a single repository document detail via GraphQL nodeByUri.
 * Returns the databaseId, title, and metaDebug (which contains the direct file URL).
 * @param uri - relative URI, e.g. "/repository/jsmc-2026-suspension-letter/"
 */
export const fetchRepositoryDetail = async (uri: string): Promise<any> => {
  const query = `
    query RepositoryDetail($uri: String!) {
      nodeByUri(uri: $uri) {
        ... on Repository {
          databaseId
          title
          metaDebug
        }
      }
    }
  `;
  try {
    const data = await executeGraphQL<any>(query, { uri });
    return data?.nodeByUri ?? null;
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      console.warn('[fetchRepositoryDetail] request timed out');
    } else {
      console.warn('[fetchRepositoryDetail] failed:', error);
    }
    return null;
  }
};

const REST_ENDPOINT = 'https://claritydesk.org/wp-json/wp/v2';

/**
 * Fetch repository documents via the WordPress REST API.
 * The "repository" custom post type is not registered with WPGraphQL
 * (nodeByUri returns null), so we use the REST API instead.
 * Requires the post type to have show_in_rest: true on the WordPress side.
 * @returns Array of raw REST post objects
 */
export const fetchRepositoryDocuments = async (): Promise<any[]> => {
  try {
    const response = await fetch(
      `${REST_ENDPOINT}/repository?per_page=100&_embed=1`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
          'Referer': 'https://claritydesk.org/',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
    );

    if (!response.ok) {
      console.error(
        '[fetchRepositoryDocuments] HTTP error:',
        response.status,
        response.statusText,
      );
      return [];
    }

    const items = await response.json();
    if (items.message && items.message.includes('Access denied')) {
      console.error('[fetchRepositoryDocuments] Access denied by bot protection:', items.message);
      return [];
    }
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error('[fetchRepositoryDocuments] fetch failed:', error);
    return [];
  }
};

/**
 * Fetch a single repository document by its numeric post ID via REST API.
 * Returns the direct PDF/file URL from embedded attachments or post meta.
 */
export const fetchDocumentFileUrl = async (
  postId: string | number,
): Promise<string | null> => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    const response = await fetch(
      `${REST_ENDPOINT}/repository/${postId}?_embed=1`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
          'Referer': 'https://claritydesk.org/',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: controller.signal,
      },
    );
    clearTimeout(timeout);
    if (!response.ok) return null;
    const item = await response.json();
    if (item.message && item.message.includes('Access denied')) {
      console.error('[fetchDocumentFileUrl] Access denied by bot protection:', item.message);
      return null;
    }

    // 1. Check embedded attachments for a PDF
    const attachments: any[] = item._embedded?.['wp:attachment']?.[0] || [];
    if (Array.isArray(attachments)) {
      const pdfAttach = attachments.find(
        (a: any) =>
          a.mime_type === 'application/pdf' ||
          (typeof a.source_url === 'string' &&
            /\.(pdf|docx?|xlsx?|pptx?)$/i.test(a.source_url)),
      );
      if (pdfAttach?.source_url) return pdfAttach.source_url;
    }

    // 2. Check common ACF / post-meta fields in the REST response
    const meta: Record<string, any> = item.meta || item.acf || {};
    const priorityKeys = [
      '_repo_pdf',
      '_pdf',
      'pdf_url',
      'file_url',
      'download_url',
      'attachment_url',
    ];
    for (const k of priorityKeys) {
      if (typeof meta[k] === 'string' && meta[k].startsWith('http'))
        return meta[k];
    }

    // 3. Scan the entire item for a URL ending in a file extension
    const scanForUrl = (obj: any): string | null => {
      if (!obj || typeof obj !== 'object') return null;
      for (const val of Object.values(obj)) {
        if (typeof val === 'string') {
          const m = /https?:\/\/[^\s"']*\.(pdf|docx?|xlsx?|pptx?)/i.exec(val);
          if (m) return m[0];
        }
        const nested = scanForUrl(val);
        if (nested) return nested;
      }
      return null;
    };
    return scanForUrl(item);
  } catch {
    return null;
  }
};

/**
 * Fetch a single repository document by its numeric post ID via REST API.
 * Returns the raw REST item (with _embed) so the caller can map it to DocumentData.
 */
export const fetchRepositoryDocumentById = async (
  postId: string | number,
): Promise<any | null> => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const response = await fetch(
      `${REST_ENDPOINT}/repository/${postId}?_embed=1`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
          'Referer': 'https://claritydesk.org/',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: controller.signal,
      },
    );
    clearTimeout(timeout);
    if (!response.ok) return null;
    const data = await response.json();
    if (data.message && data.message.includes('Access denied')) {
      console.error('[fetchRepositoryDocumentById] Access denied by bot protection:', data.message);
      return null;
    }
    return data;
  } catch {
    return null;
  }
};

/**
 * Fetch the tip of the day
 * @returns Promise with the latest daily tip
 */
export const fetchTipOfTheDay = async (): Promise<any> => {
  return executeGraphQL(GET_TIP_OF_THE_DAY_QUERY);
};

/**
 * Fetch the primary menu with pagination
 * @param after - Cursor for pagination
 * @returns Promise with the menu items
 */
export const fetchPrimaryMenu = async (
  after: string | null = null,
): Promise<any> => {
  try {
    const variables = { first: 100, after };
    const data = await executeGraphQL(GET_PRIMARY_MENU_QUERY, variables);
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch all menu items with pagination
 * @returns Promise with all menu items
 */
export const fetchAllMenuItems = async (): Promise<any[]> => {
  let allItems: any[] = [];
  let hasNextPage = true;
  let endCursor: string | null = null;

  try {
    while (hasNextPage) {
      const response = await fetchPrimaryMenu(endCursor);

      if (response.menuItems?.nodes) {
        allItems = [...allItems, ...response.menuItems.nodes];
        hasNextPage = response.menuItems.pageInfo?.hasNextPage || false;
        endCursor = response.menuItems.pageInfo?.endCursor || null;
      } else {
        hasNextPage = false;
      }
    }

    return allItems;
  } catch (error) {
    console.error('Failed to fetch all menu items:', error);
    throw error;
  }
};

/**
 * Fetch a page by URI/path
 * @param uri - Page URI (e.g., "/about/about-us/")
 * @returns Promise with page data
 */
export const fetchPageByUri = async (uri: string): Promise<any> => {
  try {
    const variables = { uri };
    const data = await executeGraphQL(GET_PAGE_BY_URI_QUERY, variables);
    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch team members via REST API
 * (teamMembers custom post type is not registered with WPGraphQL)
 * @returns Promise with team members data shaped as { teamMembers: { nodes: [...] } }
 */
export const fetchTeamMembers = async (): Promise<any> => {
  try {
    const response = await fetch(
      `${REST_ENDPOINT}/team-members?per_page=100&orderby=menu_order&order=asc&_embed=1`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
          'Referer': 'https://claritydesk.org/',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
    );
    if (!response.ok) return { teamMembers: { nodes: [] } };
    const items = await response.json();
    if (items.message && items.message.includes('Access denied')) {
      console.error('[fetchTeamMembers] Access denied by bot protection:', items.message);
      return { teamMembers: { nodes: [] } };
    }
    if (!Array.isArray(items)) return { teamMembers: { nodes: [] } };
    return {
      teamMembers: {
        nodes: items.map((item: any) => ({
          id: String(item.id),
          title: item.title?.rendered || '',
          excerpt: item.excerpt?.rendered || '',
          content: item.content?.rendered || '',
          featuredImage: item._embedded?.['wp:featuredmedia']?.[0]?.source_url
            ? {
                node: {
                  sourceUrl: item._embedded['wp:featuredmedia'][0].source_url,
                  altText: item._embedded['wp:featuredmedia'][0].alt_text || '',
                },
              }
            : undefined,
          customFields: item.acf || {},
        })),
      },
    };
  } catch (error) {
    console.error('Failed to fetch team members:', error);
    return { teamMembers: { nodes: [] } };
  }
};

/**
 * Fetch social media links via REST API (contact page ACF fields)
 * (customFields is not exposed on the Page type in WPGraphQL)
 * @returns Promise with social links data shaped as { socialLinks: { nodes: [...] } }
 */
export const fetchSocialLinks = async (): Promise<any> => {
  try {
    const response = await fetch(
      `${REST_ENDPOINT}/pages?slug=contact&_embed=1`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
          'Referer': 'https://claritydesk.org/',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
    );
    if (!response.ok) return { socialLinks: { nodes: [] } };
    const items = await response.json();
    if (items.message && items.message.includes('Access denied')) {
      console.error('[fetchSocialLinks] Access denied by bot protection:', items.message);
      return { socialLinks: { nodes: [] } };
    }
    const page = Array.isArray(items) ? items[0] : null;
    const acf = page?.acf || {};
    const rawLinks: any[] =
      acf.social_links || acf.socialLinks || acf.social_media || [];
    return {
      socialLinks: {
        nodes: rawLinks.map((link: any) => ({
          id: link.platform || link.name || link.url,
          title: link.platform || link.name || '',
          customFields: {
            platform: link.platform || link.name || '',
            url: link.url || link.link || '',
            icon: link.icon || undefined,
            color: link.color || undefined,
          },
        })),
      },
    };
  } catch (error) {
    console.error('Failed to fetch social links:', error);
    return { socialLinks: { nodes: [] } };
  }
};

/**
 * Fetch About page with custom fields
 * @returns Promise with about page data
 */
export const fetchAboutPage = async (): Promise<any> => {
  try {
    const data = await executeGraphQL(GET_ABOUT_PAGE_QUERY);
    return data;
  } catch (error) {
    console.error('Failed to fetch about page:', error);
    throw error;
  }
};

/**
 * Fetch Contact page with custom fields
 * @returns Promise with contact page data
 */
export const fetchContactPage = async (): Promise<any> => {
  try {
    const data = await executeGraphQL(GET_CONTACT_PAGE_QUERY);
    return data;
  } catch (error) {
    console.error('Failed to fetch contact page:', error);
    throw error;
  }
};

/**
 * Fetch policies
 * @returns Promise with policies data
 */
export const fetchPolicies = async (): Promise<any> => {
  try {
    const data = await executeGraphQL(GET_POLICIES_QUERY);
    return data;
  } catch (error) {
    console.error('Failed to fetch policies:', error);
    throw error;
  }
};
