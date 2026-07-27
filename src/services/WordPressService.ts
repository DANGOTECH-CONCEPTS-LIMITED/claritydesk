/**
 * WordPress Service
 * Handles API calls to WordPress REST API
 */

export interface WordPressMenuItem {
  ID: number;
  title: string;
  url: string;
  slug: string;
  object: string;
  object_id: number;
  menu_item_parent: string;
  type: string;
  children?: WordPressMenuItem[];
}

export interface WordPressMenu {
  term_id: number;
  name: string;
  slug: string;
  term_group: number;
  term_taxonomy_id: number;
  taxonomy: string;
  description: string;
  parent: number;
  count: number;
  filter: string;
  items: WordPressMenuItem[];
}

export interface WordPressPage {
  id: number;
  title: {
    rendered: string;
  };
  content: {
    rendered: string;
  };
  slug: string;
  author?: {
    node?: {
      name: string;
      slug?: string;
      uri?: string;
      avatar?: {
        url?: string;
      };
    };
  };
  coAuthors?: Array<{
    name: string;
    avatar?: {
      url?: string;
    };
  }>;
}

export const fetchWordPressPages = async (apiUrl: string): Promise<WordPressPage[]> => {
  try {
    const response = await fetch(`${apiUrl}/wp-json/wp/v2/pages`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
        'Referer': 'https://claritydesk.org/',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Response is not JSON');
    }
    const pages: WordPressPage[] = await response.json();
    if (!Array.isArray(pages)) {
      throw new Error('Response is not an array');
    }
    return pages;
  } catch (error) {
    console.error('Error fetching WordPress pages:', error);
    return [];
  }
};

export const fetchWordPressPage = async (apiUrl: string, pageId: number): Promise<WordPressPage | null> => {
  try {
    const response = await fetch(`${apiUrl}/wp-json/wp/v2/pages/${pageId}`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
        'Referer': 'https://claritydesk.org/',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Response is not JSON');
    }
    const page: WordPressPage = await response.json();
    return page;
  } catch (error) {
    console.error('Error fetching WordPress page:', error);
    return null;
  }
};

export const fetchWordPressMenus = async (apiUrl: string): Promise<WordPressMenu[]> => {
  try {
    // Try different menu endpoints
    const endpoints = [
      `${apiUrl}/wp-json/wp-api-menus/v2/menus`,
      `${apiUrl}/wp-json/wp/v2/menus`,
      `${apiUrl}/wp-json/menus/v1/menus`,
    ];

    for (const endpoint of endpoints) {
      try {
       
        const response = await fetch(endpoint, {
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
            'Referer': 'https://claritydesk.org/',
            'Accept-Language': 'en-US,en;q=0.9',
          },
        });

        if (response.ok) {
          const contentType = response.headers.get('content-type');
          if (!contentType || !contentType.includes('application/json')) {
            continue; // Try next endpoint
          }

          const menus: WordPressMenu[] = await response.json();
          if (!Array.isArray(menus)) {
            continue; // Try next endpoint
          }

       
          return menus;
        }
      } catch (endpointError) {

        continue; // Try next endpoint
      }
    }

    // If all endpoints fail, throw error
    throw new Error('All menu API endpoints failed. Please install a WordPress menus REST API plugin.');
  } catch (error) {
    console.error('Error fetching WordPress menus:', error);
    return [];
  }
};

export const fetchWordPressMenu = async (apiUrl: string, menuSlug: string): Promise<WordPressMenu | null> => {
  try {
    const headers = {
      'Accept': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
      'Referer': 'https://claritydesk.org/',
      'Accept-Language': 'en-US,en;q=0.9',
    };
    // Try the WP-REST-API V2 Menus plugin endpoint first
    let response = await fetch(`${apiUrl}/wp-json/wp-api-menus/v2/menus/${menuSlug}`, { headers });
    
    // If that fails, try the alternative endpoint
    if (!response.ok) {
      response = await fetch(`${apiUrl}/wp-json/wp/v2/menus/${menuSlug}`, { headers });
    }
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Response is not JSON');
    }
    
    const menu: WordPressMenu = await response.json();
    return menu;
  } catch (error) {
    console.error('Error fetching WordPress menu:', error);
    return null;
  }
};