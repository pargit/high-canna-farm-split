# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Functionally **feature-complete and running on a live Supabase backend.** Next.js 16 (App Router) + TypeScript + Tailwind v4. type-check, lint, and production build all pass. The PRDs remain the source of truth; read both before extending.

**Supabase is provisioned** (project `ffbgdvyfoxluvbewleir.supabase.co`). Credentials live in `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `sb_publishable_…` key format). The data layer queries Supabase when configured and **falls back to in-memory seed data** (`lib/seed-data.ts`) when env vars are absent, so the storefront still runs with no backend.

**Built & working:**
- **Storefront** — brand header, cover carousel, store metadata, sticky category nav (scroll-to-section, not filter), product grid, product modal (media gallery + variants + reviews), cart bar + drawer, WhatsApp checkout hand-off (cart clears after send).
- **i18n** — English/Hebrew/Thai UI (functional selector, persisted, full RTL for Hebrew). Admin-editable UI labels via `ui_strings`.
- **Per-content translation** — product **description** and store **location_text** have optional `_he`/`_th` columns; English is the main value + fallback (`localizedText()` in `lib/format.ts`). Product/category **names** remain single-language.
- **Admin dashboard** (`/admin`, Supabase-auth-gated) — login, store settings, category management (drag-reorder), product CRUD (variations + media upload + stock/hidden toggles), review moderation, UI-label editor. All mutations are Server Actions in `lib/admin/actions.ts`.
- **Customer review submission** — inserts into `product_reviews` as `is_approved=false`, uploads photos to Storage, surfaces in the admin moderation queue.

**Not done yet / next:** **deployment** (git + Vercel — see Deployment section; this is the planned next step for the public link/QR). Replace picsum placeholder images with real uploads. Real PWA icons (`public/icon.svg` is a placeholder). No automated tests.

## Database migrations — run in order on the Supabase SQL editor

`supabase/migrations/` — apply these (idempotent). `0001` was applied during setup; **`0002` and `0003` must be run** for review photos and translated descriptions to work:
- `0001_init.sql` — all tables, RLS, `media` storage bucket. ✅ applied.
- `0002_review_uploads.sql` — lets anonymous customers upload review photos to `media/reviews/*`. Without it, text reviews submit but photo reviews error.
- `0003_i18n_fields.sql` — adds `products.description_he/th` + `businesses.location_text_he/th`. Without it, admin saves of those fields error.
- `supabase/seed.sql` — optional demo catalog. Setup walkthrough in `SETUP-SUPABASE.md`.

## Code map

- `lib/types.ts` — domain types mirroring the SQL schema.
- `lib/data.ts` — customer-facing accessors. Query Supabase when `isSupabaseConfigured`, else seed fallback; enforce client rules (hidden excluded, approved-only reviews) in JS as well as via RLS.
- `lib/supabase/` — `env.ts` (config check + vars), `client.ts` (browser), `server.ts` (per-request server client via cookies), `middleware.ts` (session refresh + `/admin` guard). Wired at the repo root by `proxy.ts` (Next 16's renamed `middleware.ts` convention).
- `lib/i18n/` — `translations.ts` (locales + EN/HE/TH dictionaries + `createTranslator`), `context.tsx` (`LanguageProvider` + `useI18n()`; locale in a persisted Zustand store; an effect sets `<html lang/dir>` for RTL). Add new UI strings as keys here, not inline. RTL relies on logical Tailwind classes (`start/end`, `text-start`) — don't reintroduce `left/right` in components.
- `supabase/migrations/0001_init.sql` + `supabase/seed.sql` — schema/RLS/storage and demo data. Setup steps in `SETUP-SUPABASE.md`.
- `app/admin/` — admin dashboard. `login/` is outside the `(panel)/` route group; `(panel)/layout.tsx` is the auth-guarded shell. `lib/admin/data.ts` (admin-session reads incl. hidden products / pending reviews) + `lib/admin/actions.ts` (`"use server"` mutations, each `revalidatePath("/")`). Admin UI lives in `components/admin/`.
- `lib/i18n/server.ts` — `getUiOverrides()` loads `ui_strings` rows; `app/layout.tsx` passes them to `LanguageProvider`, and `createTranslator(locale, overrides)` resolves override → built-in → English.
- `lib/seed-data.ts` — mock catalog (picsum images + one sample video; includes a hidden product and an out-of-stock product to exercise those paths).
- `lib/store/cart.ts` — Zustand cart (persisted to `localStorage` key `high-canna-cart`, `skipHydration`); `useCartHydrated()` rehydrates on mount + gates SSR-sensitive reads via `useSyncExternalStore`.
- `lib/whatsapp.ts` — builds the exact PRD order message + `wa.me` link.
- `lib/format.ts` — price/unit/variation formatting, `isVideo()`, review aggregation, and `localizedText(base, he, th, locale)` for translatable content fields.
- `components/` — storefront client components. `Catalog.tsx` is the orchestrator (page → `Catalog` → everything). `components/admin/` holds the admin UI. `app/page.tsx` is a server component that fetches data and renders `Catalog`.

## Non-obvious patterns / gotchas (read before editing these areas)

- **Zustand persist + SSR.** Both the cart and locale stores use `skipHydration: true` and rehydrate **after mount** (`useCartHydrated`, and the `LanguageProvider` effect). This is load-bearing: reading `localStorage` at import time made the first client render diverge from the server (e.g. a stored `he` locale vs server `en`), which **broke hydration and killed all interactivity on real devices**. Do not remove `skipHydration` or read persisted state during render.
- **ProductCard tap targets are real `<button>`s** (a full-image "open" button + the add button stacked above it, plus a text "open" button) — not `<div role="button">`, which mobile browsers tap unreliably. Keep them as buttons.
- **Translatable content fields** use sibling `_he`/`_th` columns; never hardcode a locale. Read via `localizedText(base, he, th, locale)` (English = main + fallback). Currently applied to product description and store location; extend the same way if adding more.
- **RTL** relies on logical Tailwind classes (`start/end`, `text-start`, `ms/me`, `ps/pe`) — don't reintroduce `left/right` in storefront components.

## Storefront themes (how to add a new one)

The storefront has swappable visual **themes** chosen per-business in Admin → Settings (`businesses.theme`). A theme is a **pure visual skin** over the same data, cart store, i18n, and WhatsApp checkout — never a functional fork. Themes today: `classic` (original) and `cartoon` (`components/cartoon/`, `app/cartoon.css`, fonts in `lib/fonts.ts`).

**Architecture.** `Catalog.tsx` reads `business.theme` and branches: the matching theme renders its own page **chrome** (header / cover / metadata / category nav / product grid / footer) as dedicated components, but the **shared overlays** — `ProductModal` and `Cart` — are rendered once by `Catalog` and take a `theme` prop to switch their own skin. So a theme reskins everything with zero duplication of cart/variant/review/checkout logic.

**Recipe — adding a theme `X` from a design doc + HTML sample** (the cartoon theme was built exactly this way; mirror it):

1. **DB:** new migration `supabase/migrations/000N_theme_X.sql` extending the check constraint to allow `'X'` (see `0004_theme.sql`). Keep the default `'classic'`.
2. **Type:** add `"X"` to the `Theme` union in `lib/types.ts`.
3. **Mapping:** in `lib/data.ts` and `lib/admin/data.ts`, the `theme` map currently coerces unknown → `classic`; add `X` to the allowed set so it round-trips.
4. **Admin picker:** add `{ value: "X", title, desc }` to the theme options array in `components/admin/SettingsForm.tsx`.
5. **Fonts (if any):** add to `lib/fonts.ts` as `next/font` CSS variables; expose a `xFontVars` class string.
6. **CSS:** `app/X.css`, every selector scoped under a unique root class (e.g. `.ctn` for cartoon) so it can't leak into other themes. Import it in `app/layout.tsx`.
7. **Components:** `components/X/XStorefront.tsx` (+ card, lang selector). Reuse `MediaCarousel`, the cart store (`useCartStore`, `useCartHydrated`), `useI18n`, `localizedText`, and call `onOpen(product)` to open the shared modal. Add UI strings to `lib/i18n/translations.ts` (all three locales) — never hardcode text.
8. **Overlay skins:** add a case to the theme-keyed `skin` resolver in each of `ProductModal.tsx` (`modalSkin()`) and `Cart.tsx` (`cartSkin()`) — return the sheet / CTA / chip / bar class fragments for the new theme. If the theme uses a **dark** overlay sheet, also remap the shared Tailwind gray utilities (text/border/bg) to the theme palette inside its scoped CSS, like `luxury.css` does — the shared modal/cart markup is tuned for a light sheet.
9. **Wire:** add the branch in `Catalog.tsx`, passing `theme="X"` to `Cart` and `ProductModal`.
10. **Verify:** `npm run type-check && npm run lint && npm run build`.

**Theme CSS gotchas (all hit while building cartoon — avoid them):**
- **Define design-token CSS vars on _every_ standalone root class**, not just the storefront root. The cart drawer, product modal, and floating cart bar render outside the storefront tree, so each needs the tokens (cartoon defines them on `.ctn, .ctn-overlay, .ctn-bar`). A missing token → `var(--x)` resolves to nothing → transparent/unstyled element.
- **Same-element class combos need a compound selector** (`.a.b`), not a descendant (`.a .b`). `ctn-overlay ctn-sheet` on one element was styled by `.ctn-overlay .ctn-sheet` → never matched → transparent drawer.
- **Sticky chrome z-index must stay below the overlays:** product modal is `z-40`, cart drawer is `z-50`. Cartoon nav/category bars at z-80/90 floated over the open cart — keep theme chrome `< 40`.
- Scope **all** theme CSS under the root class; the classic theme must be visually untouched when another theme's stylesheet is imported globally.

- `High_Canna_Farm_PRD.md` — system architecture, data model, admin + client features, business rules.
- `High_Canna_Farm_PRD-addons.md` — detailed client-facing visual identity, component layout, and interaction spec (ported from `menusa.app`).

Where the two overlap, the WhatsApp message template and data rules come from the main PRD; the visual/layout/interaction details come from the addons. They agree on the message format — match it literally from either.

## What this app is

A mobile-first WhatsApp ordering system for a single cannabis vendor ("High Canna Farm"). Customers browse a product catalog and check out by handing off to **WhatsApp Business via a `wa.me` deep link** — there is no in-app payment or order-storage backend. An admin dashboard manages catalog, media, inventory state, and review moderation. It replaces a legacy app ("Menusa").

The two surfaces are distinct and must stay separate:
- **Client interface** — public, read-only catalog → cart → WhatsApp handoff.
- **Admin dashboard** — auth-gated CRUD over store config, categories, products, and the review moderation queue.

## Mandated tech stack (from PRD §2)

- **Next.js (App Router)** + React + Tailwind CSS + Lucide React icons.
- **Cart state**: React Context or Zustand, persisted to `localStorage`.
- **Supabase**: PostgreSQL (relational data + RLS), Supabase Auth (admin gate), Supabase Storage (media uploads).
- **Carousel**: Embla Carousel or Framer Motion (touch-responsive).

Do not introduce a custom order/payment backend — the checkout output is a formatted text string, not a DB write.

## Data model (PRD §3)

Five tables, all keyed by UUID, cascade-deleted down the hierarchy:

`businesses` → `categories` → `products` → `product_variations`, plus `products` → `product_reviews`.

Critical column semantics that drive behavior:
- `products.media_urls TEXT[]` / `businesses.cover_media_urls TEXT[]` — arrays mixing image and `.mp4` URLs. Media type is inferred from the URL extension (see carousel rule below). Max 5 product assets.
- `products.unit_type` — enum check: `weight_g | volume_ml | quantity_pcs`. A variation's `value` is interpreted in this unit.
- `product_variations` — one product has many priced variations; `name` is nullable (e.g. "20g Set").
- `products.is_hidden` and `products.is_out_of_stock` — two **independent** visibility flags with different effects (see Inventory rules).
- `product_reviews.is_approved` — defaults `false`; gates both public display and average-score computation.

## Architectural rules that span multiple files

These are the non-obvious behaviors a single-file read won't reveal. Enforce them consistently:

1. **Two-flag visibility pipeline.** `is_hidden = true` must be filtered out **server-side** from every customer-facing query (still editable in admin). `is_out_of_stock = true` is the opposite — the product stays visible but renders a grey "OUT OF STOCK" overlay and its Add-to-Cart button becomes a disabled "Unavailable". Never conflate the two; never filter out-of-stock items from the client.

2. **Reviews are moderated.** Public review lists and the aggregate score (`X / 5`, "Based on N reviews") must be computed **strictly from `is_approved = true` rows**. New reviews are always written with `is_approved = false` and surface a "pending approval" toast. The admin queue filters `is_approved = false` with Approve (set true) / Delete (hard delete) actions.

3. **Media carousel video logic.** When a URL in a media array ends in `.mp4`, render an HTML5 `<video>` with `muted`, `playsinline`, autoplay-on-swipe, loop, and a play-button overlay — otherwise render an image. The same carousel + the same admin dropzone/reorder/delete uploader is used in two places: product media and the business cover (Settings). Build it once and reuse.

4. **Checkout is a deep-link string generator, not an API call.** On valid checkout, transform the cart + customer fields into the **exact** UTF-8 text template in PRD §4 Feature 4, URL-encode it, and navigate to `https://wa.me/{business_phone_number}?text={encoded}`. The template's structure (separators, emoji, per-item loop, total line) is a hard spec — match it literally.

5. **Drag-to-reorder is debounced PATCH of `sort_order` only.** Reordering categories/products fires debounced async updates touching only `sort_order` columns — no full-page refetch/redraw.

6. **Client-side image compression before upload.** Review photos compress to max 1200px client-side before Storage dispatch; products accept JPEG/PNG/WEBP/MP4 (MP4 ≤15s, ≤10MB, ≤5 assets); review photos accept ≤3 JPEG/PNG.

7. **Scroll-position restoration.** Closing the product detail modal (escape or swipe-down) must restore the parent grid's prior scroll coordinate.

8. **Performance defaults.** Use `next/image` with responsive `sizes` (e.g. `(max-width: 768px) 100vw, 50vw`) and WebP across all views — this is a mobile-latency requirement, not optional polish.

## Client UI design system & conventions (PRD-addons)

Mobile-first, high-contrast, soft-shadow / large-radius cards. White (`#FFFFFF`) cards on a `#F9FAFB` page background. The accent palette is **semantic — each color maps to one role**, so reuse it consistently rather than picking ad-hoc colors:

- `#3B82F6` Interactive Blue — catalog/category navigation and the per-card add-to-cart `+` button.
- `#F97316` Cart Orange — the persistent floating cart bar and real-time cart state.
- `#22C55E` WhatsApp Green — the terminal "Send Order via WhatsApp" checkout CTA only.

Single-screen client layout, top to bottom (all one scrolling page): sticky brand header with language/flag dropdown → cover media carousel → store metadata row (hours, location, phone `0926969979`, WhatsApp deep-link icon) → sticky category selector → product grid → floating cart bar.

Non-obvious interaction rules:
- **Category selector scrolls, it does not filter.** The catalog is one long page with a section per category; tapping a pill scrolls the viewport to that section. The category bar sticks to the top (just under the brand header) on scroll. Product cards live in a multi-column masonry grid with a top-left price badge overlay and a bottom-right blue `+` button.
- **Product detail is a center modal** with a blurred backdrop, not a route — opened by tapping a card. It contains the media gallery carousel, variant matrix, reviews, and a full-width **sticky footer CTA whose label is context-aware** (e.g. `add for 5,000 ฿`, reflecting the selected variant's price). Clicking it adds to cart and closes the modal. (Closing restores parent scroll position — see rule 7 above.)
- **Review photo capture uses mobile camera hooks** — the attachment input should allow capturing directly from the device camera, not just file picking.

## Commands

Verified working (Node ≥ 20.9):

- `npm install` — install deps.
- `npm run dev` — dev server at `http://localhost:3000` (Turbopack). It also prints a **Network URL** (e.g. `http://192.168.x.x:3000`) — use that to test on a phone on the same wifi (WhatsApp checkout is best tested on a real device). **The PWA service worker is intentionally OFF in dev** (see Serwist note). Note: on Windows the background `npm run dev` process can survive after its task wrapper exits; if a port-3000 conflict appears, kill the stale node process before restarting.
- `npm run build` — production build. **Must pass `--webpack` (already in the script)** because Serwist compiles the service worker via webpack and Next 16 defaults to Turbopack, which errors when a webpack config is present. The build emits `public/sw.js`.
- `npm start` — serve the production build (run `build` first; this is where you verify PWA/install behavior).
- `npm run lint` — ESLint via `eslint-config-next`'s native flat-config array (spread directly in `eslint.config.mjs`; no FlatCompat). **Keep ESLint pinned to v9** — v10 crashes the eslintrc compat layer. The Next config enables React-Compiler hook rules as errors (`react-hooks/set-state-in-effect`, `react-hooks/immutability`), so avoid synchronous `setState` in effects and direct property mutation (e.g. use `window.location.assign()`, not `location.href =`).
- `npm run type-check` — `tsc --noEmit`.

No test runner is set up yet.

## PWA / Serwist

Installability comes from two pieces: `app/manifest.ts` (served at `/manifest.webmanifest`, `display: standalone`) and the Serwist service worker (`app/sw.ts` → `public/sw.js`). `next.config.ts` only applies Serwist for production builds; in dev it exports the plain config so Turbopack runs clean. Consequence: **to test install / offline you must `npm run build && npm start`, not `npm run dev`.** `public/sw.js` is generated and git-ignored. `public/icon.svg` is a placeholder — add real 192px + 512px PNG icons (incl. a maskable one) before launch.

## Deployment

Target is **Vercel** (auto-detects Next.js; push-to-deploy gives the HTTPS link for the customer QR code — a PWA requires HTTPS). **Not yet deployed** and the repo is **not yet a git repo** — `git init` + first commit + Vercel connect is the planned next step. Copy the two `NEXT_PUBLIC_SUPABASE_*` values from local `.env.local` into the Vercel project env (Settings → Environment Variables). Vercel runs `npm run build`, so the `--webpack` flag carries over and the SW is generated in CI. The live deployment uses the same Supabase project, so migrations `0001`–`0003` must be applied there (they are, since it's the same project).
