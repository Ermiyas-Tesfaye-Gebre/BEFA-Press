// News Article type
export interface NewsArticle {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  imageUrl?: string;
  coverImage?: string; // Matches backend Java DTO
  coverImageUrl?: string;
  cover_image_url?: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  category?: Category;
  author?: Author;
}

// Opinion type
export interface Opinion {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  imageUrl?: string;
  coverImage?: string; // Matches backend Java DTO
  coverImageUrl?: string;
  cover_image_url?: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  author: Author;
}

// Category type
export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
}

// Author type
export interface Author {
  id: number;
  fullName: string;
  email?: string;
  avatarUrl?: string;
  bio?: string;
}

// Pagination response
export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}
