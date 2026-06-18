import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import {
  getFurnitureBySlug,
  getRelatedFurniture,
  listCategories,
  listFurniture,
} from './repository.js';

/**
 * The Artevo Living read-only REST API.
 *
 * Exported as a configured Express app (no `.listen()` here) so it can be driven both
 * by the local dev server (`server.ts`) and a Vercel serverless function (`/api/index.ts`).
 */
export function createApp(): Express {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const api = express.Router();

  api.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // GET /api/categories
  api.get('/categories', (_req: Request, res: Response) => {
    res.json(listCategories());
  });

  // GET /api/furniture?category=&featured=&is_new=
  api.get('/furniture', (req: Request, res: Response) => {
    const { category, featured, is_new } = req.query;
    res.json(
      listFurniture({
        category: typeof category === 'string' ? category : undefined,
        featured: featured === 'true' ? true : undefined,
        is_new: is_new === 'true' ? true : undefined,
      }),
    );
  });

  // GET /api/furniture/:slug
  api.get('/furniture/:slug', (req: Request, res: Response) => {
    const item = getFurnitureBySlug(req.params.slug);
    if (!item) {
      res.status(404).json({ error: 'not_found', message: `No furniture with slug "${req.params.slug}"` });
      return;
    }
    res.json(item);
  });

  // GET /api/furniture/:slug/related
  api.get('/furniture/:slug/related', (req: Request, res: Response) => {
    res.json(getRelatedFurniture(req.params.slug));
  });

  app.use('/api', api);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'not_found', message: 'Route not found' });
  });

  return app;
}

export const app = createApp();
