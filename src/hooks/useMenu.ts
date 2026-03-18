/**
 * Menu Hook
 * Fetches and transforms the GraphQL menu into the app's menu structure
 */

import { useState, useEffect } from 'react';
import { fetchAllMenuItems } from '../services/GraphQLService';
import { saveToCache, getFromCache, CACHE_KEYS } from '../services/CacheService';
import type { GraphQLMenuItem, MenuItem } from '../types';

interface UseMenuResult {
  menuItems: MenuItem[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Transform GraphQL menu items to app menu structure
 */
const transformMenuItems = (graphqlItems: GraphQLMenuItem[]): MenuItem[] => {
  // Sort by order
  const sortedItems = [...graphqlItems].sort((a, b) => a.order - b.order);

  // Build parent-child hierarchy
  const itemMap = new Map<string, MenuItem>();
  const rootItems: MenuItem[] = [];

  // First pass: create all items
  sortedItems.forEach((item) => {
    // Always use unique GraphQL ID to prevent duplicates
    const uniqueId = item.id.replace(/^cG9zdDo/, '');
    const menuId = `menu-${uniqueId}`;
    
    const menuItem: MenuItem = {
      id: menuId,
      label: item.label,
      path: item.path,
      children: [],
    };

    itemMap.set(item.id, menuItem);

    if (!item.parentId) {
      rootItems.push(menuItem);
    }
  });

  // Second pass: build hierarchy
  sortedItems.forEach((item) => {
    if (item.parentId) {
      const parent = itemMap.get(item.parentId);
      const child = itemMap.get(item.id);
      
      if (parent && child) {
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(child);
      }
    }
  });

  // Remove empty children arrays
  const cleanItems = (items: MenuItem[]): MenuItem[] => {
    return items.map(item => {
      const cleanedItem = { ...item };
      if (cleanedItem.children && cleanedItem.children.length === 0) {
        delete cleanedItem.children;
      } else if (cleanedItem.children) {
        cleanedItem.children = cleanItems(cleanedItem.children);
      }
      return cleanedItem;
    });
  };

  return cleanItems(rootItems);
};

/**
 * Default/fallback menu structure
 */
const DEFAULT_MENU: MenuItem[] = [
  { id: 'home', label: 'Home' },
  {
    id: 'about',
    label: 'About Us',
    children: [
      { id: 'about', label: 'About Us', path: '/about/about-us/' },
      { id: 'about-team', label: 'Team', path: '/about/team/' },
      { id: 'about-process', label: 'Process', path: '/about/process/' },
    ],
  },
  {
    id: 'fact-checks',
    label: 'Fact-checks',
    children: [
      { id: 'fc-all', label: 'All' },
      { id: 'fc-politics', label: 'Politics' },
      { id: 'fc-health', label: 'Health' },
      { id: 'fc-education', label: 'Education' },
      { id: 'fc-other', label: 'Other' },
    ],
  },
  {
    id: 'explainers',
    label: 'Explainers',
    children: [
      { id: 'ex-all', label: 'All' },
      { id: 'ex-politics', label: 'Politics' },
      { id: 'ex-health', label: 'Health' },
      { id: 'ex-education', label: 'Education' },
    ],
  },
  {
    id: 'data-sojo',
    label: 'Data | Sojo',
    children: [
      { id: 'data-stories', label: 'Data Stories', path: '/data-stories/' },
      { id: 'solution-stories', label: 'Solution Stories', path: '/solution-stories/' },
    ],
  },
  { id: 'documents', label: 'Documents' },
  { id: 'elections', label: 'Elections' },
  { id: 'blog', label: 'Blog' },
  { id: 'methodology', label: 'Methodology', path: '/methodology/' },
  {
    id: 'policies',
    label: 'Policies',
    children: [
      { id: 'editorial-policy', label: 'Editorial Policy', path: '/policies/editorial-policy/' },
      { id: 'staff-non-partisanship-policy', label: 'Staff Non-Partisanship Policy', path: '/policies/staff-non-partisanship-policy/' },
      { id: 'corrections-policy', label: 'Corrections Policy', path: '/policies/corrections-policy/' },
      { id: 'privacy-policy', label: 'Privacy Policy', path: '/policies/privacy-policy/' },
    ],
  },
  { id: 'contact', label: 'Contact Us' },
];

/**
 * Hook to fetch and manage the primary menu
 */
export function useMenu(): UseMenuResult {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(DEFAULT_MENU);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMenu = async () => {
    setLoading(true);
    setError(null);

    try {
      // Try to load from cache first (offline-first approach)
      const cachedMenu = await getFromCache<MenuItem[]>(CACHE_KEYS.MENU_ITEMS);
      
      if (cachedMenu) {
        console.log('Loaded menu from cache');
        // Add children to data-sojo menu item if not already present
        const dataSojoItem = cachedMenu.find(item => 
          item.path === '/data-sojo/' || item.label.includes('Data') || item.label.includes('Sojo')
        );
        
        if (dataSojoItem && (!dataSojoItem.children || dataSojoItem.children.length === 0)) {
          dataSojoItem.children = [
            { id: 'data-stories', label: 'Data Stories', path: '/data-stories/' },
            { id: 'solution-stories', label: 'Solution Stories', path: '/solution-stories/' },
          ];
        }
        setMenuItems(cachedMenu);
      }

      // Try to fetch fresh menu data from API
      const menuItemsNodes = await fetchAllMenuItems();

      if (menuItemsNodes && menuItemsNodes.length > 0) {
        const transformedMenu = transformMenuItems(menuItemsNodes);
        
        // Find the data-sojo menu item and add children if it exists
        const dataSojoItem = transformedMenu.find(item => 
          item.path === '/data-sojo/' || item.label.includes('Data') || item.label.includes('Sojo')
        );
        
        if (dataSojoItem) {
          dataSojoItem.children = [
            { id: 'data-stories', label: 'Data Stories', path: '/data-stories/' },
            { id: 'solution-stories', label: 'Solution Stories', path: '/solution-stories/' },
          ];
        }
        
        setMenuItems(transformedMenu);
        // Cache the fresh menu data
        await saveToCache(CACHE_KEYS.MENU_ITEMS, transformedMenu);
        console.log('Cached fresh menu data');
      } else if (!cachedMenu) {
        // Use default menu only if no cache and no API data
        setMenuItems(DEFAULT_MENU);
      }
    } catch (err) {
      console.error('Failed to fetch menu:', err);
      setError('Failed to load menu');
      // Use cached menu if available, otherwise default menu
      const cachedMenu = await getFromCache<MenuItem[]>(CACHE_KEYS.MENU_ITEMS);
      if (cachedMenu) {
        console.log('Using cached menu after error');
        // Add children to data-sojo menu item if not already present
        const dataSojoItem = cachedMenu.find(item => 
          item.path === '/data-sojo/' || item.label.includes('Data') || item.label.includes('Sojo')
        );
        
        if (dataSojoItem && (!dataSojoItem.children || dataSojoItem.children.length === 0)) {
          dataSojoItem.children = [
            { id: 'data-stories', label: 'Data Stories', path: '/data-stories/' },
            { id: 'solution-stories', label: 'Solution Stories', path: '/solution-stories/' },
          ];
        }
        setMenuItems(cachedMenu);
      } else {
        console.log('Using default menu');
        setMenuItems(DEFAULT_MENU);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  return {
    menuItems,
    loading,
    error,
    refetch: fetchMenu,
  };
}
