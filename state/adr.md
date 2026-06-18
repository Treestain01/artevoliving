# Artevo Living — Architecture Decision Records

> Architect: SDLC agency / Architect persona
> Scope: Phase 1 — premium furniture **showcase** site (display only). No cart, checkout, payments, or auth.
> All ADRs below are **accepted** for Phase 1. They are the binding contract engineers build against.
> History is preserved: never edit an accepted ADR in place — supersede it with a new one.

---

# ADR-001: Monorepo via pnpm workspaces

- Status: accepted
- Date: 2026-06-18

## Context
Artevo Living is one product with three concerns that must share a single source of truth: a React frontend (`apps/web`), an Express API (`apps/api`), and the TypeScript types that describe the furniture domain. The frontend and backend must agree on the exact shape of every API response. If types drift, the typed API client silently breaks. We also want one install, one lockfile, atomic cross-cutting commits (e.g. add a field to a model + its consumer in one PR), and a layout that deploys cleanly to Vercel.

Hard constraints: shared types must be authored once and consumed by both apps; the whole thing must deploy to Vercel.
Soft constraints: low ceremony, fast installs, no premature build orchestration tooling.

## Decision
We will use a **pnpm workspace monorepo** with three packages:

```
artevoliving/
  pnpm-workspace.yaml
  package.json            # root: scripts, devDeps (typescript, prettier)
  apps/
    web/                  # React 18 + Vite + TS  (the site)
    api/                  # Express + TS          (the REST seam)
  packages/
    types/                # @artevo/types — shared domain + DTO types
  dummy_data/             # canonical JSON seed (read by api, mappable to SQL)
  state/                  # ADRs, tech-debt ledger
```

`pnpm-workspace.yaml`:
```yaml
packages:
  - "apps/*"
  - "packages/*"
```

`packages/types` is published in-workspace as `@artevo/types`. Both `apps/web` and `apps/api` depend on it via `"@artevo/types": "workspace:*"`. The Vite alias and the API both import domain types from this single package.

### Options considered
- **Option A — pnpm workspaces (chosen).** Pros: first-class workspace protocol (`workspace:*`), content-addressed store = fast/disk-cheap installs, strict by default (no phantom deps), Vercel supports it natively. Cons: contributors must have pnpm; no built-in task graph. Cost to change later: low.
- **Option B — npm/yarn workspaces.** Pros: ubiquitous. Cons: npm hoisting hides phantom dependencies; slower; weaker workspace protocol. Cost to change later: low.
- **Option C — Nx / Turborepo.** Pros: task caching, dependency graph. Cons: overkill for 2 apps + 1 lib; adds a tool the team must learn before writing a line of UI. Cost to change later: low (can adopt Turborepo later without restructuring).

## Consequences
- Positive: one lockfile; shared types can't drift; atomic cross-package PRs; cheap installs.
- Positive: Turborepo can be layered on later for caching without moving files.
- Negative: contributors must install pnpm (`corepack enable`); onboarding doc needed.
- Negative: no task graph yet — root `package.json` scripts (`pnpm -r build`, `--filter`) carry that load manually.
- Neutral: `dummy_data/` lives at the root, shared by `apps/api` (reads it) and any static-serve fallback.
- Follow-ups: add root scripts `dev`, `build`, `typecheck`, `lint`; document `corepack enable`.

---

# ADR-002: Frontend stack — React 18 + Vite + TS, Tailwind, React Router, framer-motion

- Status: accepted
- Date: 2026-06-18

## Context
The site is the product: an aesthetic, interactive landing page plus a catalogue grid and a detail view. It is content-light and interaction-heavy (3D, transitions). There is no auth, no per-request server rendering need, and SEO for a Phase-1 showcase is nice-to-have, not critical. It deploys to Vercel as a static SPA hitting a small API.

Hard constraints: TypeScript end-to-end; talks to the API via a typed client.
Targets: fast first paint outside the 3D canvas; smooth route transitions; small, boring toolchain.

## Decision
We will build `apps/web` as a **React 18 + Vite SPA in TypeScript**, styled with **Tailwind CSS**, routed with **React Router v6**, animated with **framer-motion**, with a single typed API client module (`src/lib/api.ts`) returning `@artevo/types` DTOs.

Routes:
- `/` — interactive 3D landing page
- `/catalogue` — card grid (filter by category client-side in Phase 1)
- `/furniture/:slug` — detail view with interactive 3D model + specs

### Options considered
- **Option A — Vite SPA (chosen).** Pros: fastest dev loop; trivial Vercel static deploy; no SSR server to operate; pairs naturally with a separate API. Cons: weaker SEO/social-preview; client must fetch data after load. Cost to change later: med.
- **Option B — Next.js (App Router).** Pros: SSR/SSG + SEO, could absorb the API as route handlers. Cons: heavier; SSR + a WebGL canvas adds hydration/`"use client"` friction; couples API into the web app, contradicting the deliberate API seam (ADR-003). Cost to change later: high once committed.
- **Option C — CRA.** Rejected: effectively deprecated, slow. Cost to change later: high.

Within this stack, **library choices are the engineers' call** — the architectural commitment is "Vite SPA + typed client", not the specific animation lib.

## Consequences
- Positive: sub-second HMR; minimal build config; clean static artifact for Vercel.
- Positive: SPA + separate API keeps the deployment seam explicit and portable.
- Negative: SEO/social previews are weak — acceptable for Phase 1, revisit if marketing needs it (logged as tech debt TD-5).
- Negative: data arrives after first paint — mitigate with skeleton/loading states in the catalogue.
- Follow-ups: define skeleton-loading UX with Designer; confirm Tailwind design tokens map to the brand palette.

---

# ADR-003: Backend API seam — Express + TS, Vercel serverless, JSON-backed

- Status: accepted
- Date: 2026-06-18

## Context
Data lives in `dummy_data/*.json` today but must move to SQL later (ADR-005) without forcing a frontend rewrite. We therefore introduce a **stable API contract now** and hide the storage behind it. The app deploys to Vercel, which favors serverless functions over a long-lived Node server. The frontend must never read JSON files directly — it talks to the contract, so that swapping JSON → SQL is a backend-only change.

Hard constraints: contract stable across the JSON→SQL migration; Vercel-deployable; typed responses shared with the frontend.
Soft constraints: tiny surface area, no ORM yet.

## Decision
We will build `apps/api` as an **Express + TypeScript** app exposing a small read-only REST API, deployed to Vercel as a **serverless function** (single Express handler mounted under `/api` via a `api/index.ts` entry that Vercel wraps). A **repository layer** (`furnitureRepo`, `categoryRepo`) abstracts storage; the Phase-1 implementation reads `dummy_data/` JSON into memory at cold start. Swapping to SQL means re-implementing the repo interface only — routes, DTOs, and the frontend are untouched.

Endpoints (all `GET`, JSON, return `@artevo/types` DTOs):

| Method & path                | Returns                          | Notes |
|------------------------------|----------------------------------|-------|
| `GET /api/categories`        | `CategoryDTO[]`                  | sorted by `sort_order` |
| `GET /api/furniture`         | `FurnitureSummaryDTO[]`          | query: `?category=<slug>`, `?featured=true`, `?is_new=true` (optional filters) |
| `GET /api/furniture/:slug`   | `FurnitureDetailDTO` or `404`    | includes images + full specs |

`FurnitureSummaryDTO` (card) = id, slug, name, category (slug+name), designer, price_cents, currency, model_type, availability, featured, is_new, primary image.
`FurnitureDetailDTO` (detail) = all `furniture` columns + resolved category + ordered `furniture_images[]`.

The repo joins `furniture` + `categories` + `furniture_images` and shapes DTOs server-side, so the SQL version can do the same joins in one query.

### Options considered
- **Option A — Express behind a Vercel serverless function, repo abstraction (chosen).** Pros: explicit, portable contract; storage swap is isolated; runs locally as a normal Express server and on Vercel as a function. Cons: cold-start re-reads JSON each invocation (fine for tiny data); Express-on-serverless has minor overhead. Cost to change later: low.
- **Option B — Vercel API routes only (no Express).** Pros: zero server framework. Cons: handler-per-file sprawl; harder to run/test as one app locally; less familiar middleware story. Cost to change later: med.
- **Option C — No API; frontend imports JSON directly / static `.json` on the CDN.** Pros: simplest, cheapest. Cons: **destroys the migration seam** — moving to SQL would force a frontend rewrite; no place for filtering/joins/validation. Rejected as the primary path, but retained as a **fallback**: the same JSON can be served statically from the CDN if the function is unavailable, because the DTO shapes match. Cost to change later: high.

## Consequences
- Positive: frontend depends on a contract, not a file format — JSON→SQL is invisible to it.
- Positive: deploys as a Vercel function; also runs as a plain Express server for local dev.
- Positive: filtering/joining/DTO-shaping has a home server-side.
- Negative: JSON store is not durable or concurrent and is re-read on cold start (TD-1).
- Negative: no input validation / rate limiting / auth on the API yet (TD-2, TD-3).
- Neutral: read-only now; write endpoints are explicitly out of Phase-1 scope.
- Follow-ups: define the repo interface in `@artevo/types` (or `apps/api/src/repo`); add a `vercel.json` rewrite mapping `/api/*` to the function.

---

# ADR-004: Procedurally-generated 3D via React Three Fiber + drei

- Status: accepted
- Date: 2026-06-18

## Context
Both the landing page and every detail view show interactive 3D furniture. Sourcing, optimizing, and hosting a unique GLB/GLTF model per SKU is expensive, slow to author, and heavy to download — and there is no 3D-artist pipeline in Phase 1. Furniture, however, decomposes cleanly into primitives (a chair = seat + back + 4 legs), and we already classify each item by `model_type` (chair|sofa|table|lamp|shelf|bed).

Hard constraints: interactive 3D in-browser; no dependency on an external 3D-asset pipeline.
Targets: tiny asset footprint; one render path the team can extend.

## Decision
We will render furniture as **procedurally-generated meshes built from Three.js primitives**, using **@react-three/fiber** (declarative React renderer for Three.js) plus **@react-three/drei** helpers (OrbitControls, environment/lighting, bounds). A single `<FurnitureModel model_type material color dimensions />` component switches on `model_type` to assemble primitives; the `width_cm/height_cm/depth_cm`, `material`, and `color` fields from the data model drive geometry and appearance. **No external GLB assets** ship in Phase 1.

### Options considered
- **Option A — Procedural primitives via R3F + drei (chosen).** Pros: zero 3D-asset pipeline; ~0 KB of model downloads; data-driven (dimensions/material/color already exist); declarative and composable in React; one code path covers all six types. Cons: lower visual fidelity than bespoke models; each new `model_type` needs a code branch. Cost to change later: low — the `model_type` seam lets us swap a procedural generator for a GLB loader per type without touching data or routes.
- **Option B — Bespoke GLB/GLTF per item, loaded with drei `useGLTF`.** Pros: photoreal fidelity. Cons: needs an artist + storage/CDN + per-item optimization; large downloads; slow to populate the catalogue. Cost to change later: med.
- **Option C — Pre-rendered images / video instead of live 3D.** Pros: trivial, light. Cons: not interactive — fails the core "interactive 3D" requirement. Cost to change later: high (different component model).

## Consequences
- Positive: the catalogue can grow with zero asset work — add a row, pick a `model_type`, done.
- Positive: dimensions/material/color in the DB literally drive the render — the data model and the visuals stay in sync.
- Positive: `model_type` is a clean extension point; can later map specific types to real GLBs.
- Negative: visual fidelity is stylized, not photoreal — a deliberate Phase-1 trade (TD-4).
- Negative: WebGL has a perf/compat floor (low-end mobile, no-WebGL fallback needed); lazy-load the canvas and gate behind a capability check.
- Negative: adding a new `model_type` is a code change, not a data change.
- Follow-ups: define a no-WebGL fallback (static image/poster); lazy-load `@react-three/*` so non-3D content paints first.

---

# ADR-005: Canonical data model — SQL-normalized, JSON-mirrored for Phase 1

- Status: accepted
- Date: 2026-06-18

## Context
Data is authored as JSON in `dummy_data/` now but must migrate to SQL with no contract change (ADR-003). The model must be **normalized for SQL from day one** so the JSON is a faithful denormalization of the eventual tables — same field names, same FKs, same enums — making the migration a load job, not a redesign. Three entities: categories, furniture, and furniture images (1 furniture → many images).

Hard constraints: JSON field names == SQL column names; relationships expressed as FKs even in JSON; money stored as integer cents; enums fixed.
Soft constraints: slugs are the public identifiers used in URLs and the API.

## Decision
We define the canonical schema as three tables. The `dummy_data/` JSON mirrors these tables 1:1 (one file per table, array of row objects). Money is `price_cents` (integer) + ISO `currency`. Slugs are unique and URL-facing. Enums: `availability ∈ {in_stock, made_to_order, sold_out}`, `model_type ∈ {chair, sofa, table, lamp, shelf, bed}`.

### SQL DDL sketch (Postgres-flavored)

```sql
CREATE TABLE categories (
  id          SERIAL PRIMARY KEY,
  name        TEXT        NOT NULL,
  slug        TEXT        NOT NULL UNIQUE,
  description TEXT,
  sort_order  INTEGER     NOT NULL DEFAULT 0
);

CREATE TABLE furniture (
  id           SERIAL PRIMARY KEY,
  slug         TEXT        NOT NULL UNIQUE,
  name         TEXT        NOT NULL,
  category_id  INTEGER     NOT NULL REFERENCES categories(id),
  designer     TEXT,
  collection   TEXT,
  description  TEXT,
  price_cents  INTEGER     NOT NULL,              -- money as integer cents
  currency     CHAR(3)     NOT NULL DEFAULT 'USD',-- ISO 4217
  material     TEXT,
  color        TEXT,
  width_cm     NUMERIC(6,1),
  height_cm    NUMERIC(6,1),
  depth_cm     NUMERIC(6,1),
  weight_kg    NUMERIC(6,2),
  model_type   TEXT        NOT NULL,              -- chair|sofa|table|lamp|shelf|bed
  availability TEXT        NOT NULL DEFAULT 'in_stock', -- in_stock|made_to_order|sold_out
  featured     BOOLEAN     NOT NULL DEFAULT FALSE,
  is_new       BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_model_type   CHECK (model_type   IN ('chair','sofa','table','lamp','shelf','bed')),
  CONSTRAINT chk_availability CHECK (availability IN ('in_stock','made_to_order','sold_out'))
);

CREATE TABLE furniture_images (
  id           SERIAL PRIMARY KEY,
  furniture_id INTEGER NOT NULL REFERENCES furniture(id) ON DELETE CASCADE,
  url          TEXT    NOT NULL,
  alt          TEXT,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  is_primary   BOOLEAN NOT NULL DEFAULT FALSE
);

-- Indexes deferred in Phase 1 (TD-6). Future:
-- CREATE INDEX idx_furniture_category ON furniture(category_id);
-- CREATE INDEX idx_furniture_slug     ON furniture(slug);
-- CREATE INDEX idx_images_furniture   ON furniture_images(furniture_id);
-- CREATE UNIQUE INDEX uq_primary_image ON furniture_images(furniture_id) WHERE is_primary;
```

### Matching JSON shapes in `dummy_data/`

`dummy_data/categories.json` — array mirroring `categories`:
```json
[
  { "id": 1, "name": "Seating",  "slug": "seating",  "description": "Chairs and sofas crafted for comfort.", "sort_order": 1 },
  { "id": 2, "name": "Tables",   "slug": "tables",   "description": "Dining, coffee and console tables.",   "sort_order": 2 },
  { "id": 3, "name": "Lighting", "slug": "lighting", "description": "Sculptural lamps and fixtures.",        "sort_order": 3 }
]
```

`dummy_data/furniture.json` — array mirroring `furniture` (FK by `category_id`):
```json
[
  {
    "id": 1,
    "slug": "aalto-lounge-chair",
    "name": "Aalto Lounge Chair",
    "category_id": 1,
    "designer": "Maret Lindqvist",
    "collection": "Nordic Light",
    "description": "A sculpted lounge chair in oiled walnut with a wool seat.",
    "price_cents": 189000,
    "currency": "USD",
    "material": "Oiled walnut, wool",
    "color": "Walnut / Ecru",
    "width_cm": 74.0,
    "height_cm": 81.0,
    "depth_cm": 79.0,
    "weight_kg": 12.50,
    "model_type": "chair",
    "availability": "in_stock",
    "featured": true,
    "is_new": false,
    "created_at": "2026-01-12T09:00:00Z",
    "updated_at": "2026-01-12T09:00:00Z"
  }
]
```

`dummy_data/furniture_images.json` — array mirroring `furniture_images` (FK by `furniture_id`):
```json
[
  { "id": 1, "furniture_id": 1, "url": "/img/aalto-lounge-1.jpg", "alt": "Aalto Lounge Chair, front",   "sort_order": 1, "is_primary": true  },
  { "id": 2, "furniture_id": 1, "url": "/img/aalto-lounge-2.jpg", "alt": "Aalto Lounge Chair, side",    "sort_order": 2, "is_primary": false }
]
```

### Options considered
- **Option A — Normalized 3-table model, JSON mirrors tables 1:1 (chosen).** Pros: migration is a pure load; field names/enums/FKs identical across JSON and SQL; images are a proper child table (ordered, primary flag). Cons: API must join 3 sources to build a DTO (trivial at this scale). Cost to change later: low.
- **Option B — Single denormalized JSON blob per item (images + category embedded).** Pros: one fetch, no joins, easiest to author. Cons: diverges from the SQL target — migration becomes a reshape; category data duplicated per item; no integrity. Cost to change later: high.
- **Option C — NoSQL document model long-term.** Pros: matches a denormalized blob. Cons: contradicts the stated SQL requirement; loses relational integrity for inherently relational data. Cost to change later: high.

## Consequences
- Positive: JSON→SQL is a deterministic load script; no contract or frontend change.
- Positive: `price_cents` avoids float rounding; enums are guarded by CHECK constraints in SQL.
- Positive: images are first-class (ordered, primary) — the card uses `is_primary`, the detail view uses all sorted.
- Negative: the repo must join/shape DTOs by hand in Phase 1 (acceptable at small N).
- Negative: no DB indexes, no referential enforcement, and no unique-primary-image guarantee while on JSON (TD-6).
- Negative: `id`s are hand-assigned integers in JSON — risk of collision on manual edits (mitigate with a seed/validation script, TD-7).
- Follow-ups: add a JSON-schema/Zod validator over `dummy_data/` so malformed seed data fails fast and stays migration-ready.
