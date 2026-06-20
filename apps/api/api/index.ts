/**
 * Vercel serverless entry for the API deployment.
 *
 * With the API project's Root Directory set to `apps/api`, Vercel turns `api/index.ts`
 * into a function served at `/api`. The `rewrites` rule in vercel.json maps every
 * `/api/*` path (any depth) to this function, and Vercel preserves the original request
 * URL — so the Express app (mounted at `/api` in src/app.ts) routes nested paths like
 * `/api/furniture/:slug` correctly.
 *
 * The `dummy_data/` directory is copied into this app and bundled via `includeFiles`
 * (see vercel.json); `src/data-source.ts` resolves it at runtime.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { app } from '../src/app.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return (app as unknown as (req: IncomingMessage, res: ServerResponse) => void)(req, res);
}
