import "server-only";

import { getSessionToken } from "@/lib/session";
import type {
  AuthTokenResponse,
  Category,
  ListingDetail,
  ListingFilters,
  ListingImage,
  PaginatedListings,
  UserPublic,
} from "@/lib/types";

const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** If true, attach the current session's Bearer token when present. */
  auth?: boolean;
  /** If true, treat a missing/invalid token as an error. */
  requireAuth?: boolean;
  /** Caching hint for `fetch`; defaults to "no-store" for mutations, "no-cache" for reads. */
  cache?: RequestCache;
  /** Extra query params appended to the URL. */
  query?: Record<string, string | number | boolean | undefined>;
  /** Multipart form body; when provided, `body` is ignored. */
  form?: FormData;
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const url = new URL(path.startsWith("/") ? path : `/${path}`, API_URL);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === "" || value === false) continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  let body: BodyInit | undefined;

  if (opts.form) {
    body = opts.form;
  } else if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }

  if (opts.auth || opts.requireAuth) {
    const token = await getSessionToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    else if (opts.requireAuth) throw new ApiError(401, "Not authenticated");
  }

  const res = await fetch(buildUrl(path, opts.query), {
    method: opts.method ?? "GET",
    headers,
    body,
    cache: opts.cache ?? (opts.method && opts.method !== "GET" ? "no-store" : "no-cache"),
  });

  if (res.status === 204) return undefined as T;

  const text = await res.text();
  const data = text ? JSON.parse(text) : undefined;
  if (!res.ok) {
    const detail =
      typeof data?.detail === "string"
        ? data.detail
        : Array.isArray(data?.detail)
          ? data.detail.map((d: { msg?: string }) => d.msg ?? "Invalid input").join(", ")
          : "Request failed";
    throw new ApiError(res.status, detail);
  }
  return data as T;
}

export async function fetchCategories(): Promise<Category[]> {
  return request<Category[]>("/categories", { cache: "force-cache" });
}

export async function fetchListings(filters: ListingFilters = {}): Promise<PaginatedListings> {
  return request<PaginatedListings>("/listings", {
    auth: filters.mine === true,
    requireAuth: filters.mine === true,
    query: {
      q: filters.q,
      category: filters.category,
      zip: filters.zip,
      city: filters.city,
      page: filters.page,
      page_size: filters.pageSize,
      mine: filters.mine,
    },
  });
}

export async function fetchListing(id: number): Promise<ListingDetail> {
  return request<ListingDetail>(`/listings/${id}`, { auth: true });
}

export async function createListingApi(payload: {
  title: string;
  description: string;
  price_cents: number;
  category_id: number;
  zip: string;
  city: string;
}): Promise<ListingDetail> {
  return request<ListingDetail>("/listings", {
    method: "POST",
    body: payload,
    requireAuth: true,
  });
}

export async function updateListingApi(
  id: number,
  payload: Record<string, unknown>,
): Promise<ListingDetail> {
  return request<ListingDetail>(`/listings/${id}`, {
    method: "PATCH",
    body: payload,
    requireAuth: true,
  });
}

export async function deleteListingApi(id: number): Promise<void> {
  await request<void>(`/listings/${id}`, { method: "DELETE", requireAuth: true });
}

export async function uploadListingImageApi(
  listingId: number,
  file: File,
): Promise<ListingImage> {
  const form = new FormData();
  form.set("file", file);
  return request<ListingImage>(`/listings/${listingId}/images`, {
    method: "POST",
    form,
    requireAuth: true,
  });
}

export async function deleteListingImageApi(
  listingId: number,
  imageId: number,
): Promise<void> {
  await request<void>(`/listings/${listingId}/images/${imageId}`, {
    method: "DELETE",
    requireAuth: true,
  });
}

export async function registerApi(payload: {
  email: string;
  password: string;
  display_name: string;
  phone?: string;
}): Promise<AuthTokenResponse> {
  return request<AuthTokenResponse>("/auth/register", {
    method: "POST",
    body: payload,
  });
}

export async function loginApi(payload: {
  email: string;
  password: string;
}): Promise<AuthTokenResponse> {
  return request<AuthTokenResponse>("/auth/login", {
    method: "POST",
    body: payload,
  });
}

export async function meApi(): Promise<UserPublic | null> {
  try {
    return await request<UserPublic>("/auth/me", { requireAuth: true });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null;
    throw err;
  }
}
