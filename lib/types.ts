// Domain types mirroring the PostgreSQL schema in High_Canna_Farm_PRD.md §3.
// The mock data layer (lib/data.ts) returns these today; swapping to Supabase
// later means changing only that file, not these shapes.

export type UnitType = "weight_g" | "volume_ml" | "quantity_pcs";

// Multi-site price segregation. Each product variation belongs to exactly one
// site target; customer queries force-filter by the active build profile so the
// two sites' price tiers never cross-expose. See CLAUDE.md and lib/site.ts.
export type SiteTarget = "local_thai" | "tourist";
export const SITE_TARGETS: SiteTarget[] = ["local_thai", "tourist"];

// Storefront visual theme (Admin → Settings). Same data + functionality, just a
// different skin. "classic" = original clean UI; "cartoon" = sticker style;
// "luxury" = deep green/gold serif. See CLAUDE.md "Storefront themes".
export type Theme = "classic" | "cartoon" | "luxury";

// Known themes + a coercion helper so the data layer round-trips an unknown DB
// value back to the safe default instead of trusting raw text.
export const THEMES: Theme[] = ["classic", "cartoon", "luxury"];
export function coerceTheme(value: string | null | undefined): Theme {
  return THEMES.includes(value as Theme) ? (value as Theme) : "classic";
}

export interface Business {
  id: string;
  name: string;
  theme: Theme; // Tourist (Site B) theme; on the customer storefront this holds
  // the effective theme already resolved for the active site (see lib/data.ts).
  theme_local_thai: Theme; // Local Thai (Site A) theme (raw; used by admin)
  cover_media_urls: string[];
  menu_language: string;
  show_translate_button: boolean;
  currency: string; // ISO-ish code, e.g. "THB"
  currency_symbol: string; // display glyph, e.g. "฿"
  working_hours: string;
  location_text: string; // main/English; he/th are optional translations
  location_text_he?: string | null;
  location_text_th?: string | null;
  phone_number: string; // human-readable, e.g. "0926969979"
  whatsapp_number: string; // digits only, international, for wa.me (e.g. "66926969979")
}

export interface Category {
  id: string;
  name: string;
  emoji: string | null;
  sort_order: number;
}

export interface ProductVariation {
  id: string;
  product_id: string;
  name: string | null; // optional label, e.g. "20g Set"
  value: number; // numeric amount matching the product's unit_type
  price: number;
  site_target: SiteTarget; // which site this price tier belongs to
}

export interface ProductReview {
  id: string;
  product_id: string;
  customer_name: string;
  rating: number; // 1..5
  comment: string | null;
  review_media_urls: string[];
  is_approved: boolean;
  created_at: string; // ISO timestamp
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  description: string | null; // main/English; he/th are optional translations
  description_he?: string | null;
  description_th?: string | null;
  unit_type: UnitType;
  media_urls: string[]; // images and/or .mp4, up to 5
  is_hidden: boolean;
  is_out_of_stock: boolean;
  variations: ProductVariation[];
  reviews: ProductReview[]; // approved-only when served to the client
}

export interface ReviewSummary {
  average: number; // 0 when no reviews
  count: number;
}
