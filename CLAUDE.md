# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Functionally **feature-complete and running on a live Supabase backend.** Next.js 16 (App Router) + TypeScript + Tailwind v4. type-check, lint, and production build all pass. The PRDs and `backlog.md` remain the source of truth; read both before extending.

**Supabase is provisioned** (project `ffbgdvyfoxluvbewleir.supabase.co`). Credentials live in `.env.local`. The data layer queries Supabase when configured and **falls back to in-memory seed data** (`lib/seed-data.ts`) when env vars are absent.

**Built & working:**
- **Storefront** — brand header, cover carousel, store metadata, category nav, product grid, product modal, cart bar + drawer, WhatsApp checkout hand-off (cart clears after user confirms via sonner toast).
- **i18n & Multi-Site Splits** — English/Hebrew/Thai UI driven by `NEXT_PUBLIC_SITE_TARGET`. Admin-editable UI labels via `ui_strings`.
- **Per-content translation** — product **description** and store **location_text** have optional `_he`/`_th` columns; English is main value + fallback (`localizedText()` in `lib/format.ts`).
- **Admin dashboard** (`/admin`, Supabase-auth-gated) — forced LTR English UI wrapper. Category management (drag-reorder), product CRUD, review moderation, UI-label editor.
- **Customer review submission** — inserts into `product_reviews` as `is_approved=false`, uploads photos to Storage, surfaces in admin moderation queue.

## Multi-Site Target Architecture & Price Segregation

The application splits into two entirely separate, isolated runtime profiles controlled via `process.env.NEXT_PUBLIC_SITE_TARGET` at build time. They operate out of the same database but are strictly data-isolated:

1. **`local_thai` (Site A - Local Thai Site):**
   - Features only the Thai language.
   - The language switcher/picker must be completely omitted from the UI layout.
   - Filters data layer queries to display *only* product variations mapped to `site_target = 'local_thai'`.
2. **`tourist` (Site B - Tourist Site):**
   - Features only Hebrew and English.
   - The language switcher toggles strictly between Hebrew and English (Thai option must be removed).
   - Filters data layer queries to display *only* product variations mapped to `site_target = 'tourist'`.

All customer-facing queries in `lib/data.ts` must forcefully inject this filter to prevent pricing cross-exposure on the client side.

### Deployment / site routing

`NEXT_PUBLIC_SITE_TARGET` is **build-time** — inlined into the bundle at `npm run build`. One build = one site. The active target is resolved/validated once in `lib/site.ts`; an absent value defaults to `tourist`, any other value fails the build.

Each site is therefore a **separate deployment of the same repo** (two Vercel projects, or two envs), each with its own domain. Domain → site is a deploy-config mapping, NOT runtime host detection:

| Project  | env                              | domain (example)            |
| -------- | -------------------------------- | --------------------------- |
| tourist  | `NEXT_PUBLIC_SITE_TARGET=tourist`    | `high-canna-farm.com`       |
| thai     | `NEXT_PUBLIC_SITE_TARGET=local_thai` | `thai.high-canna-farm.com`  |

Both deployments hit the **same Supabase DB**; isolation is enforced by the build-baked `site_target` filter in `lib/data.ts`, not by the database. Migration `0006` must be applied to the live DB before either site queries it.

## Code map

- `lib/types.ts` — domain types mirroring the SQL schema (includes `site_target` field on variations).
- `lib/data.ts` — customer-facing accessors. Enforces server-side site-target visibility filters and hides `is_hidden = true` items completely.
- `lib/supabase/` — configuration, client, server per-request instantiation, and admin panel middleware guards.
- `lib/i18n/` — `translations.ts` (locales + dictionaries + site-target filters), `context.tsx` (`LanguageProvider` + `useI18n()`). RTL relies on logical Tailwind classes (`start/end`, `text-start`) — never use `left/right`.
- `lib/seed-data.ts` — mock catalog for sandbox fallback operation.
- `lib/store/cart.ts` — Zustand cart (persisted to `localStorage` key `high-canna-cart`, `skipHydration`).
- `lib/whatsapp.ts` — builds the exact PRD order message + `wa.me` link.
- `lib/format.ts` — price/unit/variation formatting, and `localizedText` resolution.
- `components/` — storefront client components. `Catalog.tsx` is the orchestrator. Themes live in subdirectories (e.g., `components/luxury/`, `components/cartoon/`).

## Non-obvious patterns / gotchas

- **Zustand persist + SSR.** Both cart and locale stores use `skipHydration: true` and rehydrate **after mount**. Reading `localStorage` during render breaks hydration and destroys client interactivity.
- **ProductCard tap targets are real `<button>`s** — not `<div role="button">` which mobile browsers tap unreliably.
- **Category Navigation Integration:** The category selector operates as a dynamic layout filter rather than a viewport scroll target. The grid must default to an "All" category filter state upon page initialization.
- **RTL Layout Rules:** Rely entirely on logical Tailwind classes (`start/end`, `text-start`, `ms/me`, `ps/pe`). Do not reintroduce absolute physical alignment properties (`left`/`right`) in storefront components.

## Storefront themes (how to add a new one)

Swappable visual skins chosen in Admin → Settings. Live: `classic`, `cartoon`, and `luxury`. A theme is a visual skin over identical logic — never a functional fork.

**Per-site theme:** the two sites pick themes independently. `businesses.theme` is the Tourist (Site B) theme; `businesses.theme_local_thai` is the Local Thai (Site A) theme. `lib/data.ts` resolves the effective theme for the active build into `business.theme`, so storefront code stays target-agnostic. Admin → Settings shows both pickers.

### Recipe — adding a theme `X`:
1. **DB:** Add migration `000N_theme_X.sql` extending the check constraint to allow `'X'`.
2. **Type:** Add `"X"` to the `Theme` union in `lib/types.ts`.
3. **Mapping:** Register `X` within the allowed mapping sets in `lib/data.ts` and `lib/admin/data.ts`.
4. **Admin picker:** Add the option to the `THEME_OPTIONS` array in `components/admin/SettingsForm.tsx` (drives both the per-site pickers).
5. **Fonts:** Add to `lib/fonts.ts` as `next/font` CSS variables.
6. **CSS:** `app/X.css`, every selector scoped under a unique root class (e.g., `.lux`) so it cannot leak.
7. **Components:** Create directory `components/X/` and implement the storefront shell. Call layout overrides dynamically.
8. **Overlay skins:** Add a case to the theme-keyed skin resolvers inside `ProductModal.tsx` (`modalSkin()`) and `Cart.tsx` (`cartSkin()`).
9. **Wire:** Add the branch condition into `Catalog.tsx`.
10. **Verify:** Execute verification scripts (`npm run type-check && npm run lint && npm run build`).

### Theme CSS Gotchas:
- Define design-token CSS vars on *every* standalone root overlay class (`.x, .x-overlay, .x-bar`).
- Same-element class combinations need compound selectors (`.a.b`), not descendant selectors (`.a .b`).
- Sticky custom chrome z-index values must remain `< 40` so they stay safely beneath the overlays (Modal is `z-40`, Cart drawer is `z-50`).