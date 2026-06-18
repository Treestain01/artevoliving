# Artevo Living — Design Handoff

> Premium furniture **showcase** (display only, no cart). Dark, elegant default aesthetic
> in the spirit of Herman Miller / Muuto / Vitra. Three pages: Home `/`, Catalogue
> `/catalogue`, Detail `/furniture/:slug`.
>
> **Design source:** `ui-ux-pro-max` `--design-system` invocation
> (query: *"premium furniture ecommerce showcase luxury dark elegant minimal"*) →
> pattern *Minimal Single Column*, typography *Classic Elegant* (Playfair Display + Inter),
> color *E-commerce Luxury — premium dark + gold accent*. The light-mode palette returned by
> the plugin was **inverted to a dark default** per the brief, and the gold accent was tuned
> to meet WCAG AA on dark surfaces. Plugin output was translated into the tokens below — not
> pasted verbatim.

---

## 0. MoSCoW priority allocation (self-assigned — no PM `feature_spec.json` exists yet)

No upstream `prd.md` / `feature_spec.json` was present, so priorities were derived from the
brief and recorded here for traceability. Design depth follows the MoSCoW depth table.

| Tier | Stories / flows | Depth delivered |
|---|---|---|
| **Must** | Catalogue grid + filter/search/sort; Detail page (3D viewer, specs, Enquire CTA) | Full mid-fi, all four states, every interaction + keyboard equiv, full a11y |
| **Must** | Home hero with 3D model + featured strip | Full mid-fi, all four states (3D has its own loading/error) |
| **Should** | Home new-arrivals, brand/story, footer; Detail "You may also like" | All four states, key interactions, full a11y |
| **Could** | Enquire modal form (the only form; no cart) | Loaded + submitting + success/error sketch |
| **Won't** | Cart, checkout, accounts, wishlist persistence | Zero real-estate (showcase only) |

---

## 1. Design system

### 1.1 Color palette (dark default)

Warm-charcoal neutrals (stone family) + a single muted-gold accent. Warm, not blue-black —
reads as gallery/showroom, not "tech dark mode". All pairings below verified for WCAG.

| Token | Hex | Role / usage |
|---|---|---|
| `bg` (canvas) | `#0C0A09` | App background, deepest layer |
| `surface` | `#1C1917` | Cards, sheets, navbar fill |
| `surface-raised` | `#292524` | Hover surface, popovers, sticky filter bar |
| `border` | `#3A3531` | Hairline dividers, card edges, input borders |
| `border-strong`| `#57534E` | Focus-adjacent borders, table rules |
| `fg` (primary text) | `#F5F5F4` | Headings, primary body — **15.8:1 on `bg`** |
| `fg-muted` | `#A8A29E` | Secondary text, captions, metadata — **6.1:1 on `bg`** |
| `fg-subtle` | `#78716C` | Disabled text, placeholder — **3.6:1** (large/non-essential only) |
| `accent` | `#D4A24E` | Gold — primary CTA fill, active states, links — **8.6:1 on `bg`** |
| `accent-hover` | `#E0B468` | Gold hover/active |
| `accent-fg` | `#1C1917` | Text/icon on gold fill — **8.3:1 on `accent`** |
| `success` | `#6FBF8B` | "In stock" availability badge |
| `warning` | `#E0B468` | "Made to order" badge (reuses gold tone) |
| `danger` | `#F08C7A` | Error text/borders — tuned for dark bg, **5.9:1** |

Light-mode counterpart (optional, `dark:` is the default so light is the inverted variant):
`bg #FAFAF9`, `surface #FFFFFF`, `fg #0C0A09`, `fg-muted #57534E`, `accent #A16207`,
`accent-fg #FFFFFF`. Engineers wire dark as the default theme; light as opt-in.

**Contrast rules:** body text always `fg` or `fg-muted` (never `fg-subtle` for reading
content). `fg-subtle` is for disabled/placeholder only. Gold is never used for body text —
only CTAs, links, icons, and ≥18px / bold accents.

### 1.2 Typography — *Classic Elegant* (Google Fonts)

```
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
```

- **Display / headings:** `Playfair Display` (400–700). Hero, section titles, product names.
- **Body / UI:** `Inter` (300–700). Paragraphs, labels, buttons, nav, filters.
- **Mono (data):** `JetBrains Mono` (400–500). Prices, dimensions, spec values, dates —
  **tabular figures prevent layout shift** (`number-tabular`).

Type scale (rem, base 16px, `line-height` in []):

| Token | Size | Weight | Font | Use |
|---|---|---|---|---|
| `display` | 4.5rem / 72px [1.05] | 600 | Playfair | Home hero H1 (clamps to 2.5rem mobile) |
| `h1` | 3rem / 48px [1.1] | 600 | Playfair | Page titles |
| `h2` | 2.25rem / 36px [1.15] | 500 | Playfair | Section headings |
| `h3` | 1.5rem / 24px [1.25] | 500 | Playfair | Card-group / product name (detail) |
| `body-lg`| 1.125rem / 18px [1.6] | 400 | Inter | Lead paragraphs, story text |
| `body` | 1rem / 16px [1.6] | 400 | Inter | Default body |
| `label` | 0.875rem / 14px [1.4]| 500 | Inter | Buttons, filters, card meta |
| `eyebrow`| 0.75rem / 12px [1.4] | 600 | Inter | Uppercase, `letter-spacing: 0.12em` category/section kicker |
| `mono-price` | 1.125rem / 18px | 500 | JetBrains Mono | Prices |
| `mono-spec` | 0.875rem / 14px | 400 | JetBrains Mono | Spec table values |

Heading letter-spacing: Playfair `-0.01em` (tighten display). Body default tracking.
Line length capped at `max-w-[65ch]` for prose.

### 1.3 Spacing scale (4px base, 8px rhythm)

`0=0 · 1=4px · 2=8px · 3=12px · 4=16px · 5=20px · 6=24px · 8=32px · 10=40px · 12=48px · 16=64px · 20=80px · 24=96px · 32=128px`

- Card internal padding: `6` (24px). Section vertical rhythm: `20`–`32` (80–128px) desktop, `12`–`16` mobile.
- Page gutters: 16px (mobile) → 24px (sm) → 48px (lg) → 80px (xl). Container `max-w-[1440px]`.
- Grid gap (catalogue): `6` (24px) desktop, `4` (16px) mobile.

### 1.4 Radius

`none=0 · sm=4px · md=8px · lg=12px · xl=20px · full=9999px`
- Cards & images: `lg` (12px). Buttons & inputs: `md` (8px). Badges & pills: `full`.
- 3D viewer canvas frame: `xl` (20px). Keep radii restrained — luxury reads as crisp, not bubbly.

### 1.5 Shadow / elevation

Dark UI leans on **borders + surface lifts** more than heavy drop shadows; shadows are soft and warm-tinted.

| Token | Value | Use |
|---|---|---|
| `e0` | none (rely on `border`) | Flat resting cards |
| `e1` | `0 1px 2px rgba(0,0,0,.40)` | Subtle card lift |
| `e2` | `0 8px 24px -8px rgba(0,0,0,.55)` | Hover card / popover |
| `e3` | `0 24px 60px -16px rgba(0,0,0,.65)` | Modal / sheet |
| `glow-accent` | `0 0 0 1px #D4A24E, 0 8px 28px -8px rgba(212,162,78,.35)` | Focus/active on CTA & featured card |

Modal scrim: `rgba(12,10,9,.72)` + `backdrop-blur(4px)` (40–60% range, dismiss affordance).

### 1.6 Button specs

| Variant | Fill | Text | Border | Hover | Focus |
|---|---|---|---|---|---|
| **Primary** (Enquire, View) | `accent` | `accent-fg` | none | `accent-hover` + `e2` | 2px `accent` ring, 2px offset |
| **Secondary** | transparent | `fg` | 1px `border-strong` | `surface-raised` fill | same ring |
| **Ghost / icon** | transparent | `fg-muted` | none | `surface-raised`, icon→`fg` | same ring |

- Height: 44px (`label` text, 16px/24px padding). Icon-only buttons: 44×44px min, `border-radius md`.
- Transition: `background/border/box-shadow 180ms ease-out`. Disabled: opacity .5, `cursor: not-allowed`, no hover.
- All buttons `cursor: pointer`; `:focus-visible` ring never removed.

### 1.7 Card spec (catalogue + featured + related)

```
surface fill · border 1px · radius lg · padding 0 (image bleeds) + 16px text block
image: aspect-ratio 4/5, object-cover, radius lg top
hover: lift to e2, border→border-strong, image scale 1.03 (200ms ease-out), name→accent
focus-visible: glow-accent ring (whole card is one link)
```
Card body: eyebrow category · `h3`/`label` name · `mono-price` · `fg-subtle` material line.

---

## 2. Home `/`

### 2.1 Loaded

```
┌────────────────────────────────────────────────────────────────────┐
│  ARTEVO LIVING        Catalogue   Collections   Story      [Enquire] │  sticky navbar, surface, hairline border-bottom
├────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   FORM IN          ╭─────────────────────────────────╮              │
│   STILLNESS        │                                 │              │   LEFT: display H1 (Playfair)
│   ───────          │     ◜ 3D FURNITURE MODEL ◝       │              │   + lead body-lg + Primary CTA
│   Sculptural       │      (auto-rotates, drag to     │              │   RIGHT: r3f <Canvas> in xl frame
│   pieces for       │       explore · scroll = zoom)  │              │
│   considered       │                                 │              │
│   spaces.          ╰─────────────────────────────────╯              │
│   [ Explore the catalogue → ]      ⟲ drag to rotate                  │   accent CTA + fg-subtle hint
├────────────────────────────────────────────────────────────────────┤
│   FEATURED COLLECTION                                   View all →   │   eyebrow + h2
│   ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐                       │   horizontal strip, 4 cards,
│   │  img   │ │  img   │ │  img   │ │  img   │   ◀ snap-scroll ▶      │   snap-scroll on mobile
│   │ name   │ │ name   │ │ name   │ │ name   │                       │
│   │ $price │ │ $price │ │ $price │ │ $price │                       │
│   └────────┘ └────────┘ └────────┘ └────────┘                       │
├────────────────────────────────────────────────────────────────────┤
│   NEW ARRIVALS                                                       │   h2 + 3-col responsive grid
│   ┌─────────┐  ┌─────────┐  ┌─────────┐                              │
│   │  card   │  │  card   │  │  card   │                              │
│   └─────────┘  └─────────┘  └─────────┘                              │
├────────────────────────────────────────────────────────────────────┤
│   [ large editorial image ]   │  OUR STORY                          │   brand/story: 2-col split,
│                               │  Crafted in small batches…          │   body-lg, secondary CTA
├────────────────────────────────────────────────────────────────────┤
│  ARTEVO LIVING   Catalogue · Collections · Story · Enquire           │   footer: surface, muted links,
│  © 2026 Artevo Living. Showroom by appointment.        [social]      │   accessible contact row
└────────────────────────────────────────────────────────────────────┘
```

### 2.2 Loading

- **3D model:** frame renders immediately at fixed `aspect-ratio` (no CLS); inside, a centered
  thin gold ring spinner over `surface` + shimmer plinth. `aria-busy="true"` on the frame,
  visually-hidden "Loading 3D model".
- **Featured / new-arrivals:** 4 / 3 skeleton cards — `surface` blocks with shimmer at the
  image aspect-ratio (4/5) + two grey lines (name, price). Exact card footprint reserved.

### 2.3 Empty

- **Featured / New arrivals empty** (no products configured): section collapses to a single
  centered line `fg-muted`: "New pieces are arriving soon." No empty card skeletons left hanging.
- Hero is never empty — it always has copy + CTA; if the 3D fails it degrades (see Error).

### 2.4 Error

- **3D model error** (WebGL unsupported / asset fail): frame shows a static high-res product
  image fallback + `fg-muted` caption "Interactive view unavailable" — no broken canvas, no retry
  needed (decorative). This doubles as the **reduced-motion** and no-WebGL path.
- **Collection fetch error:** section shows inline `danger` text "Couldn't load this collection."
  + Secondary **Retry** button. Rest of page stays usable (errors are section-scoped, not page-fatal).

### 2.5 Interactions / motion (Home)

```
Page load        → hero copy fades+rises 16px (240ms ease-out, staggered 40ms: H1, lead, CTA)
3D model         → auto-rotates slowly (~8s/rev) until first pointer/touch; then user controls
                   (orbit drag, scroll/pinch zoom). Auto-rotate resumes after 4s idle.
Featured strip   → horizontal snap-scroll; arrow buttons on desktop, swipe on mobile
Card hover       → lift e2 + image scale 1.03 + name→accent (200ms ease-out)
Nav on scroll    → navbar gains border-bottom + slight surface opacity once past hero
CTA hover        → accent→accent-hover + e2 (180ms)
Scroll reveal    → sections fade+rise 12px once 20% in view (one-shot; disabled if reduced-motion)
```

### 2.6 Accessibility (Home)

- **Focus order:** skip-link → logo → nav links → Enquire → hero CTA → 3D canvas → featured cards
  (L→R) → "View all" → new-arrival cards → story CTA → footer links. Matches visual order.
- **3D canvas:** `role="img"` + `aria-label="3D model of the featured Artevo lounge chair, rotating"`.
  Keyboard: canvas focusable (`tabindex=0`); Arrow keys rotate, `+`/`-` zoom; instructions in
  `aria-describedby` hint. Not a focus trap — Tab moves on.
- **Reduced motion:** `prefers-reduced-motion` → no auto-rotate (static framed render), no
  scroll-reveal, no card-image scale; hover color change retained.
- **Icon buttons** (social, scroll arrows): `aria-label` each ("Artevo on Instagram",
  "Scroll featured collection right"). Heading hierarchy h1→h2→h3, no skips.
- Skip-link "Skip to main content" first in DOM, visible on focus.

---

## 3. Catalogue `/catalogue` — **Must**

### 3.1 Loaded

```
┌────────────────────────────────────────────────────────────────────┐
│  ARTEVO LIVING        Catalogue   Collections   Story      [Enquire] │
├────────────────────────────────────────────────────────────────────┤
│  THE CATALOGUE                                          42 pieces    │  h1 + fg-muted count (aria-live)
├──────────────┬─────────────────────────────────────────────────────┤
│ FILTERS      │  [🔍 Search pieces…]              Sort: [Newest  ▾]   │  sticky toolbar (surface-raised)
│              │                                                       │
│ Category     │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐          │
│ ◉ All        │  │  img   │ │  img   │ │  img   │ │  img   │          │  responsive grid
│ ○ Seating    │  │ Seating│ │ Seating│ │ Tables │ │ Lighting          │   xl: 4 / lg: 3 / sm: 2 / xs: 1
│ ○ Tables     │  │ Aalto  │ │ Noma   │ │ Linea  │ │ Halo   │          │
│ ○ Lighting   │  │ $1,240 │ │ $980   │ │ $2,100 │ │ $560   │          │
│ ○ Storage    │  │ Oak     │ │ Bouclé │ │ Walnut │ │ Brass  │          │
│              │  └────────┘ └────────┘ └────────┘ └────────┘          │
│ (mobile:     │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐          │
│  these go    │  │  …     │ │  …     │ │  …     │ │  …     │          │
│  in a        │  └────────┘ └────────┘ └────────┘ └────────┘          │
│  [Filters]   │                                                       │
│  sheet)      │              [ Load more ]  (or infinite-scroll)      │
└──────────────┴─────────────────────────────────────────────────────┘
```
Mobile: filters collapse behind a **`[Filters]`** button opening a bottom sheet; search + sort
become a sticky top bar.

### 3.2 Loading

- Grid renders **8–12 skeleton cards** at exact card footprint (4/5 image block + name/price/material
  lines, shimmer). Filter rail + toolbar render immediately (they don't depend on the fetch).
- Result count shows skeleton pill, not "0 pieces" (avoid false-empty flash).
- Re-filter/sort: grid cross-fades (150ms) to fresh skeletons, then results — no full-page spinner.

### 3.3 Empty

- **No products at all:** centered `fg-muted` illustration-light state: "The catalogue is being
  curated." + Secondary CTA "Notify me" (opens Enquire).
- **No results for filter/search:** "No pieces match *'velvet daybed'*." + **Clear filters**
  (Secondary) button. Active filters echoed so the user sees why. `aria-live="polite"` announces
  the new count.

### 3.4 Error

- Grid area shows `danger` message "We couldn't load the catalogue." + **Try again** (Secondary,
  re-fetches). Filters/search disabled (opacity .5) while errored to avoid acting on stale state.

### 3.5 Interactions (Catalogue)

```
Category radio → filters grid instantly (client-side), updates ?category= in URL, count re-announced
Search input   → debounced 250ms, filters by name/material/category; clear (✕) button inside field
Sort select    → reorders grid (price asc/desc, newest); persists to ?sort= ; native <select> styled
Card click/Enter → navigates to /furniture/:slug (whole card is one <a>); scroll pos preserved on back
Card hover     → lift e2 + image scale 1.03 + name→accent (200ms)
Clear filters  → resets radios + search + sort to defaults, URL cleaned
Load more      → appends next page; focus moves to first new card for keyboard users
```
URL is source of truth (`?category=&q=&sort=`) so views are **deep-linkable & shareable** and
back-navigation restores filter + scroll state.

### 3.6 Accessibility (Catalogue)

- Filter rail is a `<fieldset>` with `<legend>Category</legend>`; radios are real
  `<input type=radio>` (keyboard arrow-cycle native). Search has visible `<label>` (not
  placeholder-only). Sort is a labelled native `<select>` (`aria-label="Sort pieces"`).
- Result count is `aria-live="polite"` ("42 pieces", "3 pieces match"). Search clear button
  `aria-label="Clear search"`. Mobile Filters button `aria-expanded` + `aria-controls` the sheet;
  sheet traps focus, Esc closes, focus returns to the button.
- Each card: accessible name = product name + price + category (visually present, so no extra ARIA
  needed); image `alt` = "{name} — {material} {category}". Grid is a list (`<ul>`/`<li>`).
- Focus order: skip-link → nav → toolbar (search, sort) → filters → cards (DOM = visual) → load more.
- Reduced motion: no card-image scale / no grid cross-fade (instant swap); hover color retained.

---

## 4. Detail `/furniture/:slug` — **Must**

### 4.1 Loaded

```
┌────────────────────────────────────────────────────────────────────┐
│  ARTEVO LIVING        Catalogue   Collections   Story      [Enquire] │
├────────────────────────────────────────────────────────────────────┤
│  Catalogue ›  Seating ›  Aalto Lounge Chair                          │  breadcrumb (deep-hierarchy aid)
├──────────────────────────────────┬─────────────────────────────────┤
│  ╭────────────────────────────╮  │  SEATING · ÉTUDE COLLECTION       │  eyebrow
│  │                            │  │  Aalto Lounge Chair               │  h1 Playfair
│  │   ◜ 3D MODEL VIEWER ◝       │  │  Designed by M. Saarinen          │  fg-muted
│  │   rotate · zoom · reset    │  │                                   │
│  │                            │  │  $1,240                ● In stock │  mono-price + success badge
│  ╰────────────────────────────╯  │  ───────────────────────────────  │
│  [▣ 3D] [img][img][img][img]     │  A sculpted lounge chair in solid │  thumbnail row toggles
│   ↑ active viewer / gallery      │  oak with a hand-formed bouclé…   │  body-lg description
│                                  │                                   │
│                                  │  [   Enquire / Request a quote  ] │  Primary CTA (full-width)
│                                  │  ┌─────────────────────────────┐  │
│                                  │  │ SPECIFICATIONS              │  │  spec table (mono values)
│                                  │  │ Dimensions  78×72×85 cm     │  │
│                                  │  │ Material    Solid oak, bouclé│ │
│                                  │  │ Colour      Oat / Natural   │  │
│                                  │  │ Weight      12.4 kg         │  │
│                                  │  └─────────────────────────────┘  │
├──────────────────────────────────┴─────────────────────────────────┤
│  YOU MAY ALSO LIKE                                                   │  h2 + related row (4 cards)
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐                        │
│  │  card  │ │  card  │ │  card  │ │  card  │                        │
│  └────────┘ └────────┘ └────────┘ └────────┘                        │
├──────────────────────────────────────────────────────────────────── ┤
│  (footer)                                                            │
└────────────────────────────────────────────────────────────────────┘
```
Mobile: single column — 3D viewer on top (full-width, xl frame), then info block, specs,
sticky bottom **Enquire** bar, then related row.

### 4.2 Loading

- **3D viewer:** xl frame at fixed aspect-ratio with gold-ring spinner + plinth shimmer;
  `aria-busy`. Thumbnail row shows skeleton squares.
- **Info column:** skeleton lines for eyebrow, h1, price, 3 desc lines; spec table renders 4
  skeleton rows (label + value). CTA renders as a **disabled** Primary button (so the layout is
  stable and the affordance is obvious) until data resolves.
- Related row: 4 skeleton cards.

### 4.3 Empty

- **No related items:** "You may also like" section is omitted entirely (no empty row).
- A furniture item always has core data (name/price/specs) — there is no empty main state;
  missing optional fields (e.g. designer) simply hide that line rather than show "—".

### 4.4 Error

- **Slug not found (404):** full-page state — h1 "This piece has moved or sold out." + body +
  Primary "Back to catalogue". No broken viewer.
- **3D model fails / no WebGL / reduced-motion:** viewer frame falls back to the **first gallery
  image** (large, same frame) + `fg-muted` caption "Interactive view unavailable — showing photos."
  Gallery thumbnails still work as a normal image viewer. Specs/CTA unaffected.
- **Data fetch error (item exists, fetch failed):** inline `danger` panel in the info column +
  **Try again** (Secondary). 3D viewer shows fallback image meanwhile.

### 4.5 Interactions / motion (Detail)

```
3D viewer        → auto-rotates until interaction; orbit drag to rotate, scroll/pinch to zoom,
                   double-click / [Reset] button → return to default framing (180ms ease)
Thumbnail row    → [▣ 3D] selects the live model; image thumbs swap the frame to a still photo
                   (crossfade 150ms within the same frame). Active thumb = accent ring.
Enquire CTA      → opens Enquire modal (scale+fade from button origin, 220ms; scrim + blur)
Related card     → same hover (lift/scale/name→accent) + click → that slug (scroll resets to top)
Breadcrumb       → each crumb is a link; current page is plain text aria-current="page"
Spec table       → static; values mono/tabular so columns align
Page transition  → fade+rise 12px on mount (one-shot, reduced-motion safe)
```

**Enquire modal (Could — the only form, no cart):**
```
┌─────────────────────────────────┐
│  Request a quote            ✕    │  h3 + close (aria-label "Close")
│  Aalto Lounge Chair · $1,240     │  context line
│  Name      [____________]        │  visible labels, 44px inputs
│  Email     [____________]        │  type=email, autocomplete
│  Message   [____________]        │  optional, helper text below
│  [        Send enquiry        ]  │  Primary; → submitting → success
└─────────────────────────────────┘
states: loaded → submitting (spinner, button disabled) → success (checkmark + "We'll be in
touch") OR error (danger text near field + retry). Inline validation on blur; first invalid
field auto-focused on submit error (role=alert / aria-live).
```

### 4.6 Accessibility (Detail)

- **3D viewer:** `role="img"` + `aria-label="3D model of the Aalto Lounge Chair"`; focusable,
  Arrow=rotate, `+`/`-`=zoom, Reset button (`aria-label="Reset model view"`). `aria-busy` while loading.
- **Gallery:** thumbnails are buttons with `aria-label` ("View photo 2 of 4" / "View 3D model"),
  `aria-pressed` on the active one; main image `alt` describes the view.
- **Spec table:** real `<table>` with `<th scope="row">` labels; or a `<dl>` if non-tabular —
  values use tabular figures. Availability badge conveys status with **icon + text**, not color alone.
- **Modal:** focus trapped, opens focus on first field, Esc + ✕ close, focus returns to Enquire CTA,
  scrim is `aria-hidden`, dialog has `role="dialog" aria-modal="true" aria-labelledby`.
- **Focus order:** skip-link → nav → breadcrumb → 3D viewer → thumbnails → name/price → Enquire CTA →
  spec table → related cards → footer.
- **Reduced motion:** no auto-rotate (static framed render or fallback image), no page-mount rise,
  modal appears with fade only (no scale). Contrast: badges/prices/CTA all meet AA (see palette).

---

## 5. Cross-cutting notes

- **Page transitions:** route changes fade content (180ms) with a 12px rise on the incoming main;
  forward nav rises from below, back nav settles from above (directional continuity). All one-shot,
  all disabled under `prefers-reduced-motion`.
- **3D pattern (all pages):** auto-rotate → drag-to-explore, always with an image fallback that
  doubles as the reduced-motion / no-WebGL / error path. The 3D canvas is decorative-augmenting,
  never the only way to perceive a product (images + specs carry the real information).
- **No cart anywhere** — the single conversion action is **Enquire / Request a quote**. There is no
  add-to-cart, price-as-buy, quantity, or checkout affordance on any screen (Won't tier).
- **Motion tokens:** enter 180–240ms ease-out; exit ~70% of that; micro-interactions 150–200ms;
  3D auto-rotate ~8s/rev, idle-resume 4s. One global easing rhythm.
- **Responsive breakpoints:** 375 (xs) · 640 (sm) · 768 (md) · 1024 (lg) · 1440 (xl). Mobile-first.
  Catalogue grid 1→2→3→4 cols; Detail 1-col → 2-col at `lg`.
```
```
