/**
 * Vercel serverless entry point.
 *
 * Vercel turns any file under the repo-root `/api` directory into a serverless function.
 * Here we delegate every `/api/*` request to the same Express app used in local dev, so
 * the contract is identical in both environments (see ADR-003).
 *
 * The `dummy_data/` directory is shipped into the function bundle via the `includeFiles`
 * config in `vercel.json`.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { app } from '../apps/api/src/app.js';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return (app as unknown as (req: IncomingMessage, res: ServerResponse) => void)(req, res);
}
