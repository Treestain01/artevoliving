import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Category, Furniture, FurnitureImage } from '@artevo/types';

/**
 * Locates and loads the `dummy_data/` JSON seed.
 *
 * This is the ONLY place that knows the data is stored as JSON files. Replacing it
 * with a SQL-backed implementation (see ADR-005) leaves the repository layer, routes,
 * DTOs, and the entire frontend untouched.
 */

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Resolve the `dummy_data` directory across local dev, compiled output, and Vercel. */
function resolveDataDir(): string {
  const candidates = [
    process.env.DUMMY_DATA_DIR,
    // local dev (tsx): apps/api/src -> repo root
    join(__dirname, '..', '..', '..', 'dummy_data'),
    // compiled (dist): apps/api/dist -> repo root
    join(__dirname, '..', '..', '..', '..', 'dummy_data'),
    // running from repo root
    join(process.cwd(), 'dummy_data'),
    // Vercel function bundle (includeFiles places it alongside)
    join(__dirname, 'dummy_data'),
    join(process.cwd(), 'apps', 'api', 'dummy_data'),
  ].filter((c): c is string => Boolean(c));

  for (const dir of candidates) {
    try {
      readFileSync(join(dir, 'categories.json'));
      return dir;
    } catch {
      // try next candidate
    }
  }
  throw new Error(
    `Could not locate dummy_data/. Set DUMMY_DATA_DIR or place categories.json in one of:\n${candidates.join(
      '\n',
    )}`,
  );
}

function readJson<T>(dir: string, file: string): T {
  return JSON.parse(readFileSync(join(dir, file), 'utf-8')) as T;
}

export interface RawData {
  categories: Category[];
  furniture: Furniture[];
  images: FurnitureImage[];
}

let cache: RawData | null = null;

/** Load (and memoize) the raw seed data. */
export function loadData(): RawData {
  if (cache) return cache;
  const dir = resolveDataDir();
  cache = {
    categories: readJson<Category[]>(dir, 'categories.json'),
    furniture: readJson<Furniture[]>(dir, 'furniture.json'),
    images: readJson<FurnitureImage[]>(dir, 'furniture_images.json'),
  };
  return cache;
}

/** Test/seed hook — clears the in-memory cache. */
export function resetDataCache(): void {
  cache = null;
}
