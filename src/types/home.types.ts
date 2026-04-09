/**
 * Home Feature Types
 * Following the add-property architecture pattern
 */

export interface Article {
  id: string;
  uri?: string;
  title: string;
  category: string;
  verdict?: 'False' | 'Misleading' | 'True' | 'Unverified';
  date: string;
  readTime: string;
  source?: string;
  authorAvatarUrl?: string;
  authors?: Array<{ name: string; avatarUrl?: string }>;
  imageColor?: string;
  imageUrl?: string;
  excerpt?: string;
}

export interface HomeData {
  articles: Article[];
  featuredArticle: Article | null;
  searchQuery: string;
  loading: boolean;
  refreshing: boolean;
}

export interface HomeActions {
  handleSearch: (query: string) => void;
  handleViewAll: () => void;
  handleArticlePress: (articleId: string) => void;
  handleRefresh: () => Promise<void>;
}
