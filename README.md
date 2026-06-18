# Artevo Living

A premium **furniture showcase** — display only (no cart/checkout). Browse designer pieces,
explore each one as an interactive **procedurally-generated 3D model**, and enquire for a quote.

Built as a **pnpm monorepo**: a React + Vite frontend, an Express API, and a shared types
package. Designed to deploy to **Vercel**.

```
artevoliving/
├── apps/
│   ├── web/          # React 18 + Vite + TS, Tailwind, React Router, react-three-fiber, framer-motion
│   └── api/          # Express + TS REST API (read-only) over the JSON seed
├── packages/
│   └── types/        # @artevo/types — shared entity + DTO contracts
├── dummy_data/       # JSON seed, shaped 1:1 to future SQL tables
├── api/              # Vercel serverless entry (wraps the Express app)
├── state/            # SDLC artifacts (PRD, ADRs, design spec) from the build
└── vercel.json
```

## Prerequisites

- Node ≥ 18 (developed on 25)
- pnpm ≥ 9 (`npm i -g pnpm`)

## Getting started

```bash
pnpm install
pnpm dev          # runs the API (:3001) and the web app (:5173) together
```

Open <http://localhost:5173>. The Vite dev server proxies `/api/*` to the Express server.

### Useful scripts (root)

| Script | What it does |
| --- | --- |
| `pnpm dev` | Run API + web in parallel |
| `pnpm dev:web` / `pnpm dev:api` | Run one app |
| `pnpm build` | Build types → api → web |
| `pnpm build:web` | Build types → web (what Vercel runs) |
| `pnpm typecheck` | Typecheck every package |
| `pnpm test` | Run all tests (API: node:test, web: vitest) |

## Data model

Three normalized "tables" live as JSON in `dummy_data/` (`categories`, `furniture`,
`furniture_images`). Field names match the eventual SQL columns exactly, money is stored as
integer `price_cents`, and relationships are foreign keys — so migrating to a real database is a
load job, not a redesign. See `state/adr.md` (ADR-005) for the DDL.

The frontend never reads these files directly. It talks to the API:

| Endpoint | Returns |
| --- | --- |
| `GET /api/categories` | `CategoryDTO[]` |
| `GET /api/furniture?category=&featured=&is_new=` | `FurnitureSummaryDTO[]` |
| `GET /api/furniture/:slug` | `FurnitureDetailDTO` (404 if unknown) |
| `GET /api/furniture/:slug/related` | `FurnitureSummaryDTO[]` |

Swapping JSON for SQL means re-implementing `apps/api/src/repository.ts` + `data-source.ts` only.

## 3D models

Each piece is rendered from Three.js primitives (via `@react-three/fiber` + `@react-three/drei`)
keyed by its `model_type` (`chair`, `sofa`, `table`, `lamp`, `shelf`, `bed`) and tinted by
`color_hex` — no external GLB assets, no runtime network fetches. Honors `prefers-reduced-motion`
and falls back to a still image when WebGL is unavailable.

## Deploying to Vercel

The repo includes `vercel.json`:

- **Build**: `pnpm run build:web` → static output in `apps/web/dist`.
- **API**: `api/index.ts` is deployed as a serverless function wrapping the Express app; the
  `dummy_data/` directory is bundled via `includeFiles`, and `/api/*` is rewritten to it.

Import the repo in Vercel, keep the repo root as the project root, and deploy. No env vars needed.

## SDLC artifacts

This project was built end-to-end through an agentic SDLC. The planning trail lives in `state/`:
`prd.md`, `feature_spec.json`, `adr.md`, `tech-debt.json`, `design.md`, `design_spec.json`.
