# Project Backlog — High Canna Farm

All upcoming development tasks organized by execution phase.

---

## Phase 1: Architectural Split & Price Isolation (Multi-Site Configuration)
- [ ] **Database Pricing Migration**
  - Create a migration file `0006_site_pricing_isolation.sql` to add a `site_target` column (`TEXT` or `ENUM` check constraint for `'local_thai' | 'tourist'`) to `product_variations`.
  - Update `supabase/seed.sql` and `lib/seed-data.ts` to include matching site-isolated variations and mock pricing tiers.
- [ ] **Environment Variable Profile Hook**
  - Add strict build configuration validation parsing `NEXT_PUBLIC_SITE_TARGET` (`local_thai` vs `tourist`).
- [ ] **Server-Side Price Filtration**
  - Update customer-facing database query layers (`lib/data.ts`) to forcefully filter child `product_variations` by the active `NEXT_PUBLIC_SITE_TARGET` value. Ensure unselected tier prices are stripped completely before reaching client state.
- [ ] **Site A Implementation (`local_thai`)**
  - Lock active runtime locale strictly to Thai.
  - Completely strip the language selector dropdown component out of the layout header.
- [ ] **Site B Implementation (`tourist`)**
  - Lock available dictionary locales to English and Hebrew.
  - Strip the Thai option entirely out of the language picker UI array while keeping English/Hebrew toggle capability active.
- [ ] **Admin Product Dashboard Tier Controls**
  - Modify the Admin Product Form component to allow administrative users to specify distinct, separate itemized price variations for both Local Thai and Tourist scopes simultaneously.

## Phase 2: Category Filtering & Logic
- [ ] **Dynamic Category State Engine**
  - Transition the storefront category pill selector component away from native viewport scroll behaviors.
  - Hook selection events directly into the product grid state to render only items sharing the clicked category ID.
- [ ] **"All" Category Integration**
  - Inject an automated "All" category option into the sticky selector row.
  - Add translatable dictionary variables for the item string (`הכל` / `All` / `ทั้งหมด`).
  - Enforce "All" as the default active state on system mount. Ensure clicking it resets active layout filters to show the entire catalog.

## Phase 3: UI/UX Improvements & Bug Fixes
- [ ] **Floating "Back to Top" Core Component**
  - Implement a layout button tracking viewport visibility thresholds.
  - Hide component until a `300px` scroll target is achieved. Tapping it triggers `scroll-behavior: smooth` directly to coordinate `0`.
  - Apply logical styling parameters: position bottom-right on LTR orientations, and automatically flip to bottom-left layout positioning for RTL (Hebrew profile).
- [ ] **Product Close Button ('X') Visibility Fix**
  - Resolve truncation errors where the modal close button goes off-screen or gets buried under long text.
  - Establish a high stacking priority (`z-index: 50+` or pin explicitly within fixed overlay context).
  - Check container overflow properties and verify clean high-contrast color metrics against dark and light sheet themes.
- [ ] **Display Category Meta-Tag**
  - Read product structural relationships inside `ProductCard` and `ProductModal`.
  - Render the parent category name text alignment metadata directly below the primary product title.
  - Format using low-weight secondary typographical styles (muted text color, smaller font sizing, or subtle styling badges).

---

## Future Enhancements & Operations
- [ ] Execute database production migrations `0002_review_uploads.sql` and `0003_i18n_fields.sql` on the live database layer.
- [ ] Initialize repository structure via `git init` and complete Vercel project environment hosting integration.
- [ ] Swap development mock resource images (`picsum`) out for real media uploads.
- [ ] Generate production-ready PWA asset icon variants (192px and 512px maskable PNG formats) to replace the stock `icon.svg` vector placeholder.