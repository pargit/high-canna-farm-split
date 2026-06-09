# Completed Tasks — High Canna Farm

Historical log of completed features, architecture definitions, and bug fixes.

---

### Core Stack Setup & Framework Foundation
- Configured Next.js 16.2.7 App Router architecture alongside React 19, TypeScript, and Tailwind CSS v4 layout systems.
- Implemented dual-mode backend data routing: provisions live requests to Supabase (`ffbgdvyfoxluvbewleir.supabase.co`) when active env properties are detected, with stable fallbacks to `lib/seed-data.ts` sandbox seeds.
- Configured cross-origin safe IP wildcards within `next.config.ts` to allow full device debugging and hydration across localized LAN environments.

### Storefront Layout Features
- Created full responsive storefront view containing brand headers, carousel carousels, store information metadata, category lists, masonry grids, and contextual details.
- Built an isolated Zustand client cart instance backing storage out to `localStorage` key `high-canna-cart` with explicit mount hydration gating to prevent layout flashing.
- Implemented deep-link generation mapping cart arrays directly to structured text schemas matching PRD specifications for WhatsApp business terminal handover.

### Visual Theme Engine
- Formulated custom swappable visual layer parameters running off standard database parameters (`businesses.theme`).
- **Classic Theme:** Delivered initial lightweight modern core style setup.
- **Cartoon Theme:** Implemented ink outlines, offset drop shadow layouts, custom comic typefaces (`Baloo 2`/`Fredoka`), and polka-dot backgrounds.
- **Luxury Theme:** Integrated deep-green tone definitions, gold accent parameters, Fraunces Serif text rendering, and custom micro-fade entries.
- Generalized global overlay wrappers (`ProductModal` and `Cart`) to adapt styling behaviors using shared theme parameters without code duplication.

### Translation & i18n Systems
- Created internal translation tooling backing dictionary keys across English, Hebrew, and Thai properties.
- Connected automated HTML element layout direction toggling (`dir="rtl"`) whenever Hebrew is actively selected.
- Expanded data models to extract content variations dynamically via matching structural columns (`description_he`/`description_th`).

### Admin Panel & Management Controls
- Built secure password-guarded route zones (`/admin`) forcing standard LTR English administration wrappers over editing forms.
- Built category sequence handling using drag-and-drop actions (`@dnd-kit`) that pipe updates to database order numbers through debounced Next.js Server Actions.
- Built review tracking tools showing pending feedback, handling approval selections, and computing public product metrics exclusively using approved review records.

### Bug Fixes
- Fixed background blending issues on cartoon custom layout drawers by fixing overlapping class combinations inside component definitions.
- Fixed stacking visibility bugs where high-priority sticky navigations overlapped active display modal overlays.
- Added a deletion verification workflow where clearing the cart triggers a notification toast requiring user interaction before flushing cart data.

### Multi-Site Split & Price Isolation (Phase 1)
- Migration `0006_site_pricing_isolation.sql` adds a checked `site_target` (`local_thai|tourist`) column to `product_variations`; seed data + `seed.sql` carry both price tiers.
- `lib/site.ts` is the single source of truth for the active build profile: strict `NEXT_PUBLIC_SITE_TARGET` validation, per-site locale sets, and the picker-visibility flag.
- `lib/data.ts` force-filters customer-facing variations by the active site (SQL `!inner` + `.eq`, plus a defensive JS guard) and hides products with no tier for the site.
- Locale is locked per site — Thai-only with no picker on `local_thai`; English/Hebrew toggle on `tourist`. A stored locale from the other site is sanitized on rehydrate.
- Admin `ProductEditor` edits both tiers side by side as independent option lists.

### Category Filtering & "Back to Top" (Phases 2–3)
- Category pills became a controlled layout filter (was scroll-to-section) with an "All" default, across classic/cartoon/luxury. New i18n key `all`.
- Floating back-to-top button (`BackToTop.tsx`): appears past 300px, smooth-scrolls to top, logical `end` inset (auto RTL flip).
- Product modal close button hardened to `z-50` with a high-contrast chip; parent category meta-tag shown under product titles in card + modal.