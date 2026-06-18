import type {
  CategoryDTO,
  FurnitureDetailDTO,
  FurnitureSummaryDTO,
} from '@artevo/types';

/**
 * Typed client for the Artevo API. The frontend talks ONLY to these functions — never
 * to the JSON files directly — so the JSON→SQL migration is invisible here (ADR-003).
 */

const BASE = '/api';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new ApiError(res.status, `Request to ${path} failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export interface FurnitureFilters {
  category?: string;
  featured?: boolean;
  is_new?: boolean;
}

function toQuery(filters: FurnitureFilters): string {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.featured) params.set('featured', 'true');
  if (filters.is_new) params.set('is_new', 'true');
  const q = params.toString();
  return q ? `?${q}` : '';
}

export function fetchCategories(signal?: AbortSignal): Promise<CategoryDTO[]> {
  return getJson<CategoryDTO[]>('/categories', signal);
}

export function fetchFurniture(
  filters: FurnitureFilters = {},
  signal?: AbortSignal,
): Promise<FurnitureSummaryDTO[]> {
  return getJson<FurnitureSummaryDTO[]>(`/furniture${toQuery(filters)}`, signal);
}

export function fetchFurnitureBySlug(
  slug: string,
  signal?: AbortSignal,
): Promise<FurnitureDetailDTO> {
  return getJson<FurnitureDetailDTO>(`/furniture/${encodeURIComponent(slug)}`, signal);
}

export function fetchRelated(
  slug: string,
  signal?: AbortSignal,
): Promise<FurnitureSummaryDTO[]> {
  return getJson<FurnitureSummaryDTO[]>(`/furniture/${encodeURIComponent(slug)}/related`, signal);
}
