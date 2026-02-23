/**
 * Menu Hook
 * Fetches and transforms the GraphQL menu into the app's menu structure
 */

import { useState, useEffect } from 'react';
import { fetchAllMenuItems } from '../services/GraphQLService';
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
  { id: 'about', label: 'About Us' },
  {
    id: 'fact-checks',
    label: 'Fact-checks',
    children: [
      { id: 'fc-all', label: 'All' },
      { id: 'fc-politics', label: 'FC Politics' },
      { id: 'fc-health', label: 'FC Health' },
      { id: 'fc-education', label: 'FC Education' },
      { id: 'fc-other', label: 'FC Other' },
    ],
  },
  {
    id: 'explainers',
    label: 'Explainers',
    children: [
      { id: 'ex-all', label: 'All' },
      { id: 'ex-politics', label: 'EX Politics' },
      { id: 'ex-health', label: 'EX Health' },
      { id: 'ex-education', label: 'EX Education' },
    ],
  },
  { id: 'data-sojo', label: 'Data | Sojo' },
  { id: 'documents', label: 'Documents' },
  { id: 'elections', label: 'Elections' },
  { id: 'blog', label: 'Blog' },
  { id: 'policies', label: 'Policies' },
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
      const menuItemsNodes = await fetchAllMenuItems();

      if (menuItemsNodes && menuItemsNodes.length > 0) {
        const transformedMenu = transformMenuItems(menuItemsNodes);
        setMenuItems(transformedMenu);
      } else {
        // Use default menu if no items returned
        setMenuItems(DEFAULT_MENU);
      }
    } catch (err) {
      console.error('Failed to fetch menu:', err);
      setError('Failed to load menu');
      // Keep default menu on error
      setMenuItems(DEFAULT_MENU);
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
