/** Shared TypeScript types that mirror the FastAPI response shapes. */

export type ListingStatus = "active" | "sold" | "hidden";

export interface Category {
  id: number;
  slug: string;
  name: string;
}

export interface SellerPublic {
  id: number;
  display_name: string;
}

export interface SellerContact {
  email: string;
  phone: string | null;
}

export interface ListingImage {
  id: number;
  url: string;
  sort_order: number;
}

export interface ListingSummary {
  id: number;
  title: string;
  price_cents: number;
  zip: string;
  city: string;
  status: ListingStatus;
  created_at: string;
  category: Category;
  thumbnail_url: string | null;
}

export interface ListingDetail {
  id: number;
  title: string;
  description: string;
  price_cents: number;
  zip: string;
  city: string;
  status: ListingStatus;
  created_at: string;
  updated_at: string;
  category: Category;
  seller: SellerPublic;
  images: ListingImage[];
  contact: SellerContact | null;
}

export interface PaginatedListings {
  items: ListingSummary[];
  total: number;
  page: number;
  page_size: number;
}

export interface UserPublic {
  id: number;
  email: string;
  display_name: string;
}

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  user: UserPublic;
}

export interface ListingFilters {
  q?: string;
  category?: string;
  zip?: string;
  city?: string;
  page?: number;
  pageSize?: number;
  mine?: boolean;
}
