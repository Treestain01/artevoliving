import type {
  CategoryDTO,
  FurnitureDetailDTO,
  FurnitureImage,
  FurnitureQuery,
  FurnitureSummaryDTO,
  ImageDTO,
} from '@artevo/types';
import { loadData } from './data-source.js';

/**
 * Repository layer: turns the normalized rows into the API's DTO shapes (the joins
 * a SQL view would otherwise do). Pure functions over the loaded data — no Express here.
 */

function toImageDTO(img: FurnitureImage): ImageDTO {
  return { url: img.url, alt: img.alt, is_primary: img.is_primary, sort_order: img.sort_order };
}

function imagesFor(furnitureId: number): ImageDTO[] {
  return loadData()
    .images.filter((i) => i.furniture_id === furnitureId)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(toImageDTO);
}

function primaryImageFor(furnitureId: number): ImageDTO | null {
  const imgs = imagesFor(furnitureId);
  return imgs.find((i) => i.is_primary) ?? imgs[0] ?? null;
}

export function listCategories(): CategoryDTO[] {
  return [...loadData().categories].sort((a, b) => a.sort_order - b.sort_order);
}

export function getCategoryBySlug(slug: string): CategoryDTO | null {
  return loadData().categories.find((c) => c.slug === slug) ?? null;
}

function toSummary(furnitureId: number): FurnitureSummaryDTO {
  const { furniture, categories } = loadData();
  const f = furniture.find((x) => x.id === furnitureId)!;
  const category = categories.find((c) => c.id === f.category_id);
  return {
    id: f.id,
    slug: f.slug,
    name: f.name,
    category: { slug: category?.slug ?? 'uncategorized', name: category?.name ?? 'Uncategorized' },
    designer: f.designer,
    collection: f.collection,
    price_cents: f.price_cents,
    currency: f.currency,
    material: f.material,
    color: f.color,
    color_hex: f.color_hex,
    model_type: f.model_type,
    availability: f.availability,
    featured: f.featured,
    is_new: f.is_new,
    dimensions: { width_cm: f.width_cm, height_cm: f.height_cm, depth_cm: f.depth_cm },
    primary_image: primaryImageFor(f.id),
    created_at: f.created_at,
  };
}

export function listFurniture(query: FurnitureQuery = {}): FurnitureSummaryDTO[] {
  const { furniture, categories } = loadData();
  let rows = furniture;

  if (query.category) {
    const cat = categories.find((c) => c.slug === query.category);
    rows = cat ? rows.filter((f) => f.category_id === cat.id) : [];
  }
  if (query.featured === true) rows = rows.filter((f) => f.featured);
  if (query.is_new === true) rows = rows.filter((f) => f.is_new);

  return rows.map((f) => toSummary(f.id));
}

export function getFurnitureBySlug(slug: string): FurnitureDetailDTO | null {
  const f = loadData().furniture.find((x) => x.slug === slug);
  if (!f) return null;
  return {
    ...toSummary(f.id),
    description: f.description,
    weight_kg: f.weight_kg,
    updated_at: f.updated_at,
    images: imagesFor(f.id),
  };
}

/** Items sharing a category, excluding the given slug — for "You may also like". */
export function getRelatedFurniture(slug: string, limit = 4): FurnitureSummaryDTO[] {
  const f = loadData().furniture.find((x) => x.slug === slug);
  if (!f) return [];
  return loadData()
    .furniture.filter((x) => x.category_id === f.category_id && x.slug !== slug)
    .slice(0, limit)
    .map((x) => toSummary(x.id));
}
