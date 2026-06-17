/**
 * Common types and interfaces for the application
 */

export interface BaseState {
  loading: boolean;
  error: string | null;
}

export interface ControllerState extends BaseState {
  [key: string]: any;
}

export type ControllerCallback<T = void> = (data?: T) => void;

/**
 * Daily Tip types
 */
export interface DailyTip {
  id: string;
  title: string;
  date: string;
  content: string;
  uri: string;
  slug: string;
}

export interface DailyTipsResponse {
  dailyTips: {
    nodes: DailyTip[];
  };
}

/**
 * Menu types
 */
export interface GraphQLMenuItem {
  id: string;
  label: string;
  url: string;
  path: string;
  parentId: string | null;
  order: number;
}

export interface MenuItemsResponse {
  menuItems: {
    nodes: GraphQLMenuItem[];
  };
}

export interface MenuItem {
  id: string;
  label: string;
  path?: string;
  children?: MenuItem[];
}

/**
 * Team Member types
 */
export interface TeamMember {
  id: string;
  title: string;
  excerpt?: string;
  content?: string;
  featuredImage?: {
    node: {
      sourceUrl: string;
      altText?: string;
    };
  };
  customFields?: {
    position?: string;
    email?: string;
    phone?: string;
    twitter?: string;
    linkedin?: string;
    facebook?: string;
  };
}

export interface TeamMembersResponse {
  teamMembers: {
    nodes: TeamMember[];
  };
}

/**
 * Social Link types
 */
export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon?: string;
  color?: string;
}

export interface SocialLinksResponse {
  socialLinks: {
    nodes: Array<{
      id: string;
      title: string;
      customFields: {
        platform: string;
        url: string;
        icon?: string;
        color?: string;
      };
    }>;
  };
}

/**
 * About Page types
 */
export interface AboutPageData {
  id: string;
  title: string;
  content: string;
  customFields?: {
    mission?: string;
    vision?: string;
    description?: string;
    foundedYear?: string;
    teamSize?: string;
  };
}

export interface AboutPageResponse {
  pageBy: AboutPageData;
}

/**
 * Contact Page types
 */
export interface ContactPageData {
  id: string;
  title: string;
  content: string;
  customFields?: {
    email?: string;
    phone?: string;
    address?: string;
    whatsappNumber?: string;
    socialLinks?: SocialLink[];
  };
}

export interface ContactPageResponse {
  pageBy: ContactPageData;
}

/**
 * Policy types
 */
export interface Policy {
  id: string;
  title: string;
  excerpt?: string;
  content?: string;
  date: string;
  customFields?: {
    status?: 'In Force' | 'Bill' | 'Passed' | 'Draft';
    category?: string;
    policyType?: string;
    effectiveDate?: string;
  };
}

export interface PoliciesResponse {
  policies: {
    nodes: Policy[];
  };
}
