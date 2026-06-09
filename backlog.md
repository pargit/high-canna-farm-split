# Project Backlog — High Canna Farm

All upcoming development tasks organized by execution phase.

---

## Phase 1: Architectural Split & Price Isolation (Multi-Site Configuration)
- [x] **Database Pricing Migration** — `0006_site_pricing_isolation.sql` adds `site_target` (checked `local_thai|tourist`, default `tourist`) to `product_variations`; `seed.sql` + `lib/seed-data.ts` carry both tiers.
- [x] **Environment Variable Profile Hook** — `lib/site.ts` strictly validates `NEXT_PUBLIC_SITE_TARGET` (absent → `tourist`; invalid → build fails).
- [x] **Server-Side Price Filtration** — `lib/data.ts` force-filters variations by active site (`!inner` + `.eq` in SQL, defensive JS filter), and drops products with no tier for the site.
- [x] **Site A Implementation (`local_thai`)** — locale locked to Thai; language picker stripped from classic/cartoon/luxury headers.
- [x] **Site B Implementation (`tourist`)** — locales locked to EN/HE; Thai removed from the picker array; stored cross-site locale sanitized on rehydrate.
- [x] **Admin Product Dashboard Tier Controls** — `ProductEditor` shows two independent price lists (Tourist / Local Thai); `actions.ts` persists `site_target`.

## Phase 2: Category Filtering & Logic
- [x] **Dynamic Category State Engine** — `CategoryNav` is now a controlled filter (no scroll); selection drives `visibleSections` in Catalog and both theme storefronts.
- [x] **"All" Category Integration** — "All" pill injected first, default active on mount, resets to full catalog. New i18n key `all` (`All`/`הכל`/`ทั้งหมด`).

## Phase 3: UI/UX Improvements & Bug Fixes
- [x] **Floating "Back to Top" Core Component** — `components/BackToTop.tsx`; hidden < 300px scroll, smooth scroll to 0, logical `end` inset (auto-flips RTL). Rendered for all themes.
- [x] **Product Close Button ('X') Visibility Fix** — modal X bumped to `z-50`, solid white chip + ring for high contrast on light/dark sheets.
- [x] **Display Category Meta-Tag** — parent category name rendered under the title in `ProductCard` and `ProductModal` (muted, uppercase, small).

---

## Future Enhancements & Operations
- [ ] Execute database production migrations `0002_review_uploads.sql`, `0003_i18n_fields.sql`, and `0006_site_pricing_isolation.sql` on the live database layer (0006 required before either site queries variations).
- [x] Initialize repository structure via `git init` (fresh local repo, no remote yet).
- [ ] Vercel hosting — **two projects from this repo** (Option A, build-time site routing per CLAUDE.md §Deployment): one with `NEXT_PUBLIC_SITE_TARGET=tourist`, one with `local_thai`, each assigned its own domain. Add a remote and push first.
- [ ] Swap development mock resource images (`picsum`) out for real media uploads.
- [ ] Generate production-ready PWA asset icon variants (192px and 512px maskable PNG formats) to replace the stock `icon.svg` vector placeholder.