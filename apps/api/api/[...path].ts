/**
 * Vercel serverless entry for the API deployment.
 *
 * This file is a catch-all function: with the API project's Root Directory set to
 * `apps/api`, Vercel turns `api/[...path].ts` into a function that handles every
 * `/api/*` request. We hand the request straight to the same Express app used in local
 * dev (`src/app.ts`), so the contract is identical in both environments.
 *
 * The `dummy_data/` directory is copied into this app and bundled via `includeFiles`
 * (see vercel.json); `src/data-source.ts` resolves it at runtime.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { app } from '../src/app.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return (app as unknown as (req: IncomingMessage, res: ServerResponse) => void)(req, res);
}
