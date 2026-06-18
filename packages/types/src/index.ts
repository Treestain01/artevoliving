/**
 * @artevo/types — the shared contract between the API and the web app.
 *
 * Entity interfaces mirror the future SQL tables 1:1 (column names == field names).
 * DTO interfaces are the wire shapes returned by the REST API. The frontend depends
 * ONLY on the DTOs, so swapping the JSON store for a real database (see ADR-005) is a
 * backend-only change.
 */

// ----------------------------------------------------------------------------
// Enums (fixed; guarded by CHECK constraints in SQL)
// ----------------------------------------------------------------------------

export const MODEL_TYPES = ['chair', 'sofa', 'table', 'lamp', 'shelf', 'bed'] as const;
export type ModelType = (typeof MODEL_TYPES)[number];

export const AVAILABILITY = ['in_stock', 'made_to_order', 'sold_out'] as const;
export type Availability = (typeof AVAILABILITY)[number];

// ----------------------------------------------------------------------------
// Entities — one interface per SQL table
// ----------------------------------------------------------------------------

/** `categories` table. */
export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
}

/** `furniture` table. */
export interface Furniture {
  id: number;
  slug: string;
  name: string;
  category_id: number;
  designer: string;
  collection: string;
  description: string;
  price_cents: number;
  currency: string;
  material: string;
  color: string;
  /** Dominant material color as a hex string — used to tint the procedural 3D model. */
  color_hex: string;
  width_cm: number;
  height_cm: number;
  depth_cm: number;
  weight_kg: number;
  model_type: ModelType;
  availability: Availability;
  featured: boolean;
  is_new: boolean;
  created_at: string;
  updated_at: string;
}

/** `furniture_images` table (many images per furniture row). */
export interface FurnitureImage {
  id: number;
  furniture_id: number;
  url: string;
  alt: string;
  sort_order: number;
  is_primary: boolean;
}

// ----------------------------------------------------------------------------
// DTOs — the API wire shapes
// ----------------------------------------------------------------------------

export interface CategoryDTO {
  id: number;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
}

export interface ImageDTO {
  url: string;
  alt: string;
  is_primary: boolean;
  sort_order: number;
}

export interface Dimensions {
  width_cm: number;
  height_cm: number;
  depth_cm: number;
}

/** Card-level shape returned by `GET /api/furniture`. */
export interface FurnitureSummaryDTO {
  id: number;
  slug: string;
  name: string;
  category: { slug: string; name: string };
  designer: string;
  collection: string;
  price_cents: number;
  currency: string;
  material: string;
  color: string;
  color_hex: string;
  model_type: ModelType;
  availability: Availability;
  featured: boolean;
  is_new: boolean;
  dimensions: Dimensions;
  primary_image: ImageDTO | null;
  created_at: string;
}

/** Full shape returned by `GET /api/furniture/:slug`. */
export interface FurnitureDetailDTO extends FurnitureSummaryDTO {
  description: string;
  weight_kg: number;
  updated_at: string;
  images: ImageDTO[];
}

/** Optional filters accepted by `GET /api/furniture`. */
export interface FurnitureQuery {
  category?: string;
  featured?: boolean;
  is_new?: boolean;
}

/** Uniform error envelope. */
export interface ApiError {
  error: string;
  message: string;
}
