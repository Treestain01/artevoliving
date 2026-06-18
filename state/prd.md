# PRD: Artevo Living — Premium Furniture Showcase (MVP1)

- **feature_id:** `artevo-living-mvp1`
- **Author:** Product Manager (SDLC agency)
- **Date:** 2026-06-18
- **Status:** ready (stakeholder autonomously approved — see Assumptions)

## Problem

A premium furniture brand has no online presence to showcase its catalogue. Prospective
buyers (designers, homeowners, showroom visitors) cannot browse the range, inspect a piece
in detail, or signal purchase intent without physically visiting a showroom. The cost of
leaving this unsolved: lost top-of-funnel interest, no lead capture, and a brand that reads
as less premium than competitors with polished digital showrooms. This phase delivers a
display-only showcase (no commerce) that captures intent via enquiry, not a cart.

## Raw stakeholder context

> "A furniture display/showcase website. ReactJS base, eventually hosted on Vercel. NO
> purchasing or cart yet — display only. Home page = aesthetic, modern, interactive welcome
> page using generated 3D models (Three.js). A second navigable page = a catalogue: cards
> with a base furniture preview; clicking a card opens an in-depth detail view. Add any
> features that enhance a furniture-selling business's site. Future: a real database; for
> now JSON files in a `dummy_data/` folder, structured to map cleanly to SQL tables later."
> — Stakeholder (verbatim ask), 2026-06-18

Orchestrator-set product direction (treated as confirmed stakeholder intent): product name
**Artevo Living**; routes Home `/`, Catalogue `/catalogue`, Detail `/furniture/:slug`;
enhancing features = featured collection + new arrivals on home, catalogue filter/search/sort,
detail gallery + procedural 3D model + spec table + related items, an Enquire/Request-a-quote
CTA (not a cart), responsive layout, elegant modern aesthetic with smooth transitions; data
from JSON in `dummy_data/` normalized to SQL tables `categories`, `furniture`,
`furniture_images`.

## Translated intent (who / what / why / success)

- **Who:** Interior designers sourcing pieces for clients; homeowners browsing for their own
  space; showroom visitors who saw a piece in person and want to find it online.
- **What:** Browse a curated furniture catalogue, inspect any piece in depth (images, 3D,
  specs), and register interest in a piece without buying it online.
- **Why:** Today there is no digital showcase at all — interest cannot be browsed or captured,
  and the brand under-presents against competitors with polished sites.
- **Success looks like:** A visitor can land on the home page, navigate to the catalogue,
  filter/search to a relevant piece, open its detail view, rotate its 3D model, and submit an
  enquiry — all on desktop and mobile — without encountering a dead end.

## Target personas

- **Devika — Interior Designer:** sources multiple pieces per project; needs to filter by
  category, compare specs, and shortlist/enquire on behalf of a client. Time-pressured,
  detail-driven.
- **Marcus — Browsing Homeowner:** furnishing a room; arrives via home page, drawn by
  aesthetics; needs inspiration (featured/new arrivals) and easy browsing, low commitment.
- **Lena — Showroom Visitor:** saw a piece in the showroom; needs to search by name/keyword,
  confirm specs, and send an enquiry to follow up.

## Job to be done

"When I am considering premium furniture for a space, I want to explore the range and inspect
a specific piece in convincing detail, so that I can decide it's right and register my
interest without a purchase commitment."

## In scope

- Home page: hero with interactive procedural 3D model, featured collection, new arrivals,
  navigation to catalogue.
- Catalogue page: responsive card grid; category filter; free-text search; sort by price and
  by newest.
- Detail page: image gallery, interactive procedural 3D model, spec table, related items,
  Enquire/Request-a-quote CTA.
- Responsive layout (mobile + desktop), elegant aesthetic with smooth transitions.
- Data layer: read from JSON in `dummy_data/` shaped to `categories`, `furniture`,
  `furniture_images`.

## Out of scope (this phase)

- Cart, checkout, purchasing, payments.
- User accounts / authentication.
- Real backend database or server-side persistence of enquiries.
- Inventory/stock, pricing rules, promotions, multi-currency.
- CMS / admin authoring UI.

## Assumptions (stakeholder unavailable — autonomous build)

1. Stakeholder approval is granted autonomously; `status=ready` without a live read-back.
2. "Enquire / Request a quote" submits client-side only (e.g. logs / mailto / local
   confirmation); no server persistence this phase.
3. Prices are display values from JSON, advisory only (no transactions).
4. 3D models are procedurally generated in-browser (Three.js), not authored asset files.
5. English-only, single currency, no localisation this phase.
6. SEO-friendly slugs exist per furniture item and are stable (used in `/furniture/:slug`).
7. Image assets are referenced by URL/path in `furniture_images`; placeholders acceptable.

## User stories

### US-1: Land on an aesthetic home page with an interactive 3D hero
As a browsing homeowner, I want a striking welcome page with an interactive 3D model, so that
the brand reads as premium and I'm drawn to explore.
**Acceptance criteria:**
- Given the app is loaded, when I visit `/`, then a hero section renders a Three.js procedural
  3D model that responds to pointer drag (rotate) within the canvas.
- Given the home page is open, when the 3D model fails to initialise (no WebGL), then a static
  fallback image or styled placeholder renders in place of the canvas (no blank/broken area).
- Given the home page is open, when I look for navigation, then a visible link/control to
  `/catalogue` is present and routes there on click.

### US-2: See featured collection and new arrivals on the home page
As a browsing homeowner, I want curated featured and new-arrival pieces on the home page, so
that I have a starting point without searching.
**Acceptance criteria:**
- Given furniture data is loaded, when I view `/`, then a "Featured" section lists the items
  flagged featured in the data (≥1) and a "New Arrivals" section lists items ordered by newest
  first.
- Given a home-page item card is shown, when I click it, then I navigate to that item's
  `/furniture/:slug` detail view.

### US-3: Browse the catalogue as a card grid
As an interior designer, I want all furniture shown as preview cards, so that I can scan the
range quickly.
**Acceptance criteria:**
- Given furniture data is loaded, when I visit `/catalogue`, then one card renders per
  furniture item, each showing a preview image, name, category, and price.
- Given a catalogue card is shown, when I click it, then I navigate to that item's
  `/furniture/:slug` detail view.

### US-4: Filter the catalogue by category
As an interior designer, I want to filter the catalogue by category, so that I see only
relevant pieces.
**Acceptance criteria:**
- Given the catalogue is open, when I select a category, then only items whose category matches
  the selection remain visible and the rest are hidden.
- Given a category filter is active, when I clear/select "All", then every item is visible
  again.

### US-5: Search the catalogue by free text
As a showroom visitor, I want to search by name/keyword, so that I can find the exact piece I
saw.
**Acceptance criteria:**
- Given the catalogue is open, when I type a query, then only items whose name or description
  contains the query (case-insensitive) remain visible.
- Given a query returns no matches, when results are empty, then an explicit "no results"
  message renders (not a blank grid).

### US-6: Sort the catalogue
As an interior designer, I want to sort by price and by newest, so that I can scan in a useful
order.
**Acceptance criteria:**
- Given the catalogue is open, when I choose "Price: low to high", then cards reorder ascending
  by price; "high to low" reorders descending.
- Given the catalogue is open, when I choose "Newest", then cards reorder by date added,
  newest first.

### US-7: Inspect a piece in a detail view
As an interior designer, I want a full detail page per item, so that I can evaluate it before
enquiring.
**Acceptance criteria:**
- Given an item exists, when I visit its `/furniture/:slug`, then its name, description, price,
  and a spec table (dimensions, material, etc. from data) render.
- Given the slug does not match any item, when the page loads, then a "not found" state renders
  with a link back to `/catalogue` (no crash).

### US-8: View an image gallery on the detail page
As a browsing homeowner, I want multiple images per piece, so that I can see it from different
angles.
**Acceptance criteria:**
- Given an item has ≥1 image in `furniture_images`, when I open its detail page, then a gallery
  shows all its images and lets me switch the displayed image.
- Given an item has exactly one image, when I open its detail page, then the gallery renders
  that single image without broken controls.

### US-9: Rotate an interactive 3D model on the detail page
As a showroom visitor, I want an interactive 3D model on the detail page, so that I can inspect
the form.
**Acceptance criteria:**
- Given the detail page is open, when the 3D model loads, then I can rotate it via pointer drag
  within its canvas.
- Given WebGL is unavailable, when the detail page loads, then the gallery/static imagery is
  shown in place of the 3D canvas with no broken area.

### US-10: Submit an enquiry / request a quote (no cart)
As an interior designer, I want to enquire about a piece, so that I can register interest
without buying online.
**Acceptance criteria:**
- Given a detail page is open, when I activate the Enquire/Request-a-quote CTA, then a form
  capturing name, email, and message (item pre-referenced) is presented.
- Given the form is open, when I submit with name and a syntactically valid email, then a
  visible confirmation state renders; when email is missing/invalid, then an inline validation
  error renders and submission is blocked.

### US-11: See related items on the detail page
As a browsing homeowner, I want related pieces suggested, so that I can keep discovering.
**Acceptance criteria:**
- Given an item has a category, when I open its detail page, then a "Related" section shows
  other items sharing its category (excluding itself), or is hidden if none exist.
- Given a related item is shown, when I click it, then I navigate to that item's detail view.

### US-12: Use the site responsively on mobile and desktop
As any visitor, I want the site usable on my device, so that I can browse anywhere.
**Acceptance criteria:**
- Given a viewport ≤480px wide, when I view `/`, `/catalogue`, and a detail page, then content
  reflows to a single readable column with no horizontal scroll.
- Given a viewport ≥1024px wide, when I view the catalogue, then cards display in a multi-column
  grid.

### US-13: Polished transitions between views
As a browsing homeowner, I want smooth transitions, so that the site feels premium.
**Acceptance criteria:**
- Given I navigate between routes or open the gallery/3D, when the view changes, then an
  animated transition (fade/slide) plays rather than an instant hard cut.

### US-14: Data normalizes cleanly to SQL (engineering-facing)
As the future backend, I want JSON shaped to SQL tables, so that migration is trivial.
**Acceptance criteria:**
- Given `dummy_data/`, when inspected, then it contains `categories`, `furniture`, and
  `furniture_images` collections where `furniture.category_id` references a `categories.id` and
  `furniture_images.furniture_id` references a `furniture.id`.
- Given any furniture record, when read, then it has a unique `id` and a unique `slug`.

## MoSCoW prioritisation

| ID | Story | Priority | Reason |
|----|-------|----------|--------|
| US-1 | 3D hero on home | **Must** | Core of the "aesthetic interactive welcome" ask; the brand hook. |
| US-3 | Catalogue card grid | **Must** | The catalogue is the primary content surface; no showcase without it. |
| US-7 | Detail view | **Must** | "Click a card → in-depth detail" is the central flow in the ask. |
| US-10 | Enquire / request a quote | **Must** | The only intent-capture mechanism; replaces cart as the conversion path. |
| US-12 | Responsive layout | **Must** | Designers/homeowners browse on mobile; broken mobile = failed launch. |
| US-14 | SQL-shaped JSON data | **Must** | Explicit stakeholder constraint; everything reads from this layer. |
| US-2 | Featured + new arrivals | Should | High value home content, but home is viable with hero + nav alone. |
| US-4 | Category filter | Should | Strong designer value; catalogue works (smaller) without it. |
| US-5 | Free-text search | Should | Key for showroom visitors; browsable without it at MVP scale. |
| US-8 | Image gallery | Should | Enriches detail; detail viable with a single hero image first. |
| US-9 | 3D model on detail | Should | Differentiator, but heavier; gallery covers inspection if cut. |
| US-13 | Smooth transitions | Should | Premium feel; site functions without polish. |
| US-6 | Sort by price/newest | Could | Convenience once filter+search exist; low impact if cut. |
| US-11 | Related items | Could | Nice discovery loop; minimal impact if absent. |
| WH-1 | Cart / checkout / purchasing | **Won't** | Explicitly excluded by stakeholder ("NO purchasing or cart yet"). |
| WH-2 | Payments | **Won't** | Deferred; depends on commerce, out of a display-only phase. |
| WH-3 | User accounts / auth | **Won't** | Out of scope; no personalised/persisted state this phase. |
| WH-4 | Real backend database | **Won't** | Deferred to future phase; JSON dummy data is the agreed interim. |
| WH-5 | CMS / admin authoring | **Won't** | Out of scope; data is hand-authored JSON for MVP1. |

**Distribution:** 6 Must / 6 Should / 2 Could of 14 active stories → Must = 43% (< 60% target).
Won't-have list is non-empty with reasons. Pressure test: shipping only the 6 Musts yields a
viable showcase (striking home hero, browsable catalogue, detail pages, enquiry capture,
responsive, data layer). Shoulds are ranked: pick up US-2, then US-4, then US-5 first.

## Open questions (recorded; not blocking — answered by assumption)

- Where should enquiry submissions go in a real deployment? (Assumed client-side only now.)
- Are prices final/advisory? (Assumed advisory display values.)
- Any brand palette/typography constraints? (Deferred to Designer; "elegant modern" assumed.)
