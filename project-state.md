# Project State — High Canna Farm

Living log of project status and changes. **Update the top "Changelog" after every development/change.** Newest entry first. Keep `CLAUDE.md` for stable architecture; keep this for current status + history.

---

## Current status (2026-06-05)

- **Stack:** Next.js 16.2.7 (App Router, Turbopack) + React 19 + TS + Tailwind v4. Supabase backend live (`ffbgdvyfoxluvbewleir.supabase.co`); seed-data fallback when env absent.
- **Build health:** type-check, lint, production build all pass.
- **Storefront:** done — header, cover carousel, store metadata, sticky category nav (scroll-to-section), product grid, product modal, cart bar + drawer, WhatsApp checkout (cart clears after send).
- **i18n:** EN/HE/TH, RTL for Hebrew, admin-editable UI labels. Per-content translation for product description + store location (`_he`/`_th`).
- **Themes:** swappable storefront skins via `businesses.theme` (Admin → Settings). Live: `classic`, `cartoon`, `luxury`. Pure visual skins over shared data/cart/i18n/checkout. **To add a new theme → follow the step-by-step recipe in `CLAUDE.md` → "Storefront themes (how to add a new one)".** Workflow: drop the theme's design `.md` + sample `.html`, ask for the new theme, it's built per that recipe.
- **Admin:** `/admin` auth-gated — settings, category CRUD (drag-reorder), product CRUD (variations + media + flags), review moderation, UI-label editor. Mutations = Server Actions.
- **Reviews:** customer submission inserts `is_approved=false`, photo upload to Storage, admin moderation queue.

### Dev / test

- `npm run dev` → Local http://localhost:3000, Network http://192.168.11.2:3000 (use Network on phone, same wifi).
- Phone testing now works (cross-origin dev-asset fix below). Hard-reload phone to clear stale bundle.
- PWA/install + offline: only via `npm run build && npm start` (SW off in dev).

### Open items / next

- [x] Phone interactivity fixed + confirmed by user.
- [ ] Run Supabase migrations `0002_review_uploads.sql` + `0003_i18n_fields.sql` (review photos + translated descriptions).
- [ ] Deployment: git init + Vercel (public link/QR, HTTPS for PWA). Copy `NEXT_PUBLIC_SUPABASE_*` to Vercel env.
- [ ] Replace picsum placeholder images with real uploads.
- [ ] Real PWA icons (192 + 512 PNG, incl. maskable) — `public/icon.svg` is placeholder.
- [ ] No automated tests yet.

---

## Changelog

### 2026-06-07 — Luxury theme (3rd theme, built via the recipe)

- New `luxury` theme: deep green/black + champagne gold, Fraunces serif + Jost, hairline borders, film grain, slow fade-ins. Built from `luxury-design-system.md` + `luxury.html` following the CLAUDE.md recipe.
- **DB:** migration `0005_theme_luxury.sql` extends the theme check to `classic|cartoon|luxury`. **Run after 0004.**
- **Wiring:** `Theme` union + new `THEMES`/`coerceTheme()` helper in `types.ts` (data maps now use it instead of a hardcoded cartoon check); admin picker now 3 options; `lib/fonts.ts` adds Fraunces+Jost; `app/luxury.css` scoped under `.lux`/`.lux-overlay`/`.lux-bar`; `components/luxury/` (storefront, card, lang selector).
- **Overlay skins generalized:** ProductModal + Cart switched from a `cartoon` boolean to a theme-keyed `skin` object (`modalSkin()` / `cartSkin()`) → classic/cartoon/luxury. Luxury overlays use a dark sheet, so `luxury.css` remaps the shared Tailwind gray utilities (text/border/bg) to the cream/gold palette for readability.
- `Catalog.tsx` now branches `theme !== "classic"` and picks the storefront component.
- New i18n key `from` (EN/HE/TH) for the luxury price "From" prefix.
- type-check + lint + prod build all pass.
- **To test:** run migration `0005` → Admin → Settings → theme → Luxury → Save → reload.

### 2026-06-07 — Document theme-adding recipe

- Added `CLAUDE.md` → "Storefront themes (how to add a new one)": architecture (Catalog branches chrome, shared ProductModal + Cart take a `theme` prop) + 10-step recipe to add a theme from a design doc + HTML sample, plus the 4 CSS gotchas hit while building cartoon (token vars on every root class; compound vs descendant selectors; chrome z-index below overlays; scope all CSS under the root class).
- Repeatable workflow: drop the theme's `.md` + `.html` → ask → built per the recipe.

### 2026-06-07 — Clear cart confirmation

- Clear-cart now confirms first: tapping it raises a sonner toast (`clearCartConfirm`) with a "Clear cart" action button; only that action empties the cart. Ignoring the toast cancels. New i18n key `clearCartConfirm` (EN/HE/TH).

### 2026-06-07 — Fix: cartoon z-index bleed + add Clear cart

- Cartoon sticky nav (z 90) + category bar (z 80) floated above the open cart drawer (z-50) / product modal (z-40). Lowered `.ctn-nav` → 30, `.ctn-cats` → 20, lang menu → 31 so chrome sits below the overlays.
- Added missing **Clear cart** action: button in the cart drawer header (both themes), wired to the existing `clear()` store action. New i18n key `clearCart` (EN/HE/TH).

### 2026-06-07 — Fix: cartoon cart/modal transparent background

- Cart drawer + product modal rendered transparent in cartoon mode → black text unreadable over the page behind.
- Cause: CSS rule was `.ctn-overlay .ctn-sheet` (descendant combinator) but both classes sit on the SAME element → never matched → no `--paper` background applied.
- Fix: `.ctn-sheet` made a standalone selector in `app/cartoon.css`. Covers both the cart drawer and the product modal.

### 2026-06-07 — Cartoon theme (admin-selectable, full-flow reskin)

- New storefront theme "cartoon" (sticker style: ink outlines, hard offset shadows, Baloo 2 / Fredoka, cream polka-dot bg). Admin-selectable; classic stays default.
- **DB:** migration `0004_theme.sql` adds `businesses.theme` (`classic`|`cartoon`, default `classic`, checked). **Must run before the theme selector saves.**
- **Wiring:** `theme` threaded through `types.ts` (Theme), `data.ts` + `admin/data.ts` (map), `seed-data.ts`, `admin/actions.ts` (BusinessInput), and a theme picker in `admin/SettingsForm.tsx`.
- **Cartoon UI:** `lib/fonts.ts` (next/font Baloo 2 + Fredoka as CSS vars), `app/cartoon.css` (scoped `.ctn` / `.ctn-overlay`, zero leak to classic), `components/cartoon/` (CartoonStorefront, CartoonProductCard, CartoonLangSelector).
- **Full-flow reskin (no feature loss):** cartoon cards open the SAME ProductModal (variants + reviews) and use the SAME cart drawer + WhatsApp checkout; ProductModal + Cart take a `theme` prop and swap to cartoon skins. `Catalog.tsx` branches on `business.theme`.
- type-check + lint + prod build all pass.
- **To test:** run migration `0004` → Admin → Settings → Storefront theme → Cartoon → Save → reload storefront.
- Known follow-ups: cartoon RTL (Hebrew) is mostly logical but not pixel-perfect; floating cart bar stays narrow/centered on wide cartoon layout.

### 2026-06-06 — Production prep: pushed to GitHub

- Pre-flight: prod build green (`npm run build`, Serwist SW emitted, 11 routes), secrets safe (`.env.local` ignored + never in history, no `service_role` in tracked code).
- Whole app committed (`e0ebd68 "Local mode"`) + pushed to `origin/master` (github.com/pargit/high-canna-farm).
- Cleanup: untracked `dev.log` runtime artifact + gitignored it (`af853a4`).
- **Next (user):** Vercel connect → set `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` env → deploy. Run Supabase migrations `0002` + `0003` (blocker for review photos + translated descriptions). Verify live URL.

### 2026-06-05 — Admin forced English + LTR; mobile confirmed working

- User confirmed phone interactivity now works (cross-origin dev-asset fix below).
- Admin must always render English + LTR regardless of storefront locale. Admin chrome was already hardcoded English (no `t()`), but the root `LanguageProvider` flips `<html dir>` to RTL for Hebrew, dragging admin with it.
- **Fix:** new `app/admin/layout.tsx` wraps all admin (login + panel) in `<div dir="ltr" lang="en">`, overriding inherited direction for the admin subtree. The intentional `dir="rtl"` on Hebrew-translation input fields (SettingsForm / ProductEditor) is preserved — those still type RTL inside the LTR admin.
- type-check + lint pass.

### 2026-06-05 — Fix: mobile UI not interactive (real cause)

- **Symptom:** real phone via Network URL — UI scrolled but no taps / no image swipe. Desktop devtools mobile mode worked.
- **Root cause:** Next.js 16 blocks `/_next/*` dev assets from cross-origin hosts by default. Phone (LAN IP origin) → client JS chunks + HMR blocked → page never hydrates → server HTML scrolls but no React handlers. Desktop used same-origin `localhost`, so unaffected.
- **Fix:** `next.config.ts` → `allowedDevOrigins: ["192.168.11.2", "192.168.*.*", "10.*.*.*", "172.16.*.*"]`. Wildcards survive DHCP IP changes. Dev-only; production (Vercel same-origin HTTPS) unaffected.
- **Method:** temporary on-screen `DebugProbe` component surfaced the `Blocked cross-origin request to /_next/webpack-hmr` warning (phones have no console). Probe removed after diagnosis.
- Prior skipHydration fixes (cart + locale stores) remain correct + needed, but were NOT the mobile blocker.

### (earlier) — pre-db baseline

- Greenfield build from PRDs → working Supabase-backed PWA: storefront + admin + i18n + review submission. type-check/lint/build green. See `CLAUDE.md` for architecture.
