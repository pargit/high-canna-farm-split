import type { Business, Category, Product, SiteTarget, UnitType } from "./types";
import { coerceTheme } from "./types";
import {
  business as seedBusiness,
  categories as seedCategories,
  products as seedProducts,
} from "./seed-data";
import { SITE_TARGET } from "./site";
import { isSupabaseConfigured } from "./supabase/env";
import { createClient } from "./supabase/server";

// ─────────────────────────────────────────────────────────────────────────────
// Customer-facing data accessors.
//
// When Supabase is configured they query the database; otherwise they return the
// in-memory seed data so local dev works before the backend exists. Client-facing
// PRD rules are enforced HERE (and also by RLS): hidden products excluded,
// approved-only reviews. Out-of-stock products are NOT filtered.
// ─────────────────────────────────────────────────────────────────────────────

interface BusinessRow {
  id: string;
  name: string;
  theme: string | null;
  theme_local_thai: string | null;
  cover_media_urls: string[] | null;
  menu_language: string | null;
  show_translate_button: boolean | null;
  currency: string | null;
  currency_symbol: string | null;
  working_hours: string | null;
  location_text: string | null;
  location_text_he: string | null;
  location_text_th: string | null;
  phone_number: string | null;
  whatsapp_number: string | null;
}

interface CategoryRow {
  id: string;
  name: string;
  emoji: string | null;
  sort_order: number;
}

interface VariationRow {
  id: string;
  product_id: string;
  name: string | null;
  value: string | number;
  price: string | number;
  sort_order: number;
  site_target: SiteTarget | null;
}

interface ReviewRow {
  id: string;
  product_id: string;
  customer_name: string;
  rating: number;
  comment: string | null;
  review_media_urls: string[] | null;
  is_approved: boolean;
  created_at: string;
}

interface ProductRow {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  description_he: string | null;
  description_th: string | null;
  unit_type: UnitType;
  media_urls: string[] | null;
  is_hidden: boolean;
  is_out_of_stock: boolean;
  sort_order: number;
  product_variations: VariationRow[] | null;
  product_reviews: ReviewRow[] | null;
}

function mapBusiness(r: BusinessRow): Business {
  // Resolve the effective storefront theme for THIS build's site so every
  // storefront consumer (Catalog, modal/cart skins) just reads business.theme.
  const effectiveTheme =
    SITE_TARGET === "local_thai" ? coerceTheme(r.theme_local_thai) : coerceTheme(r.theme);
  return {
    id: r.id,
    name: r.name,
    theme: effectiveTheme,
    theme_local_thai: coerceTheme(r.theme_local_thai),
    cover_media_urls: r.cover_media_urls ?? [],
    menu_language: r.menu_language ?? "English",
    show_translate_button: r.show_translate_button ?? true,
    currency: r.currency ?? "THB",
    currency_symbol: r.currency_symbol ?? "฿",
    working_hours: r.working_hours ?? "",
    location_text: r.location_text ?? "",
    location_text_he: r.location_text_he,
    location_text_th: r.location_text_th,
    phone_number: r.phone_number ?? "",
    whatsapp_number: r.whatsapp_number ?? "",
  };
}

function mapProduct(r: ProductRow): Product {
  return {
    id: r.id,
    category_id: r.category_id,
    name: r.name,
    description: r.description,
    description_he: r.description_he,
    description_th: r.description_th,
    unit_type: r.unit_type,
    media_urls: r.media_urls ?? [],
    is_hidden: r.is_hidden,
    is_out_of_stock: r.is_out_of_stock,
    // Force site-target isolation: a defensive client-side guard on top of the
    // SQL filter so an unfiltered/over-broad query can never leak the other
    // site's price tier to the customer.
    variations: (r.product_variations ?? [])
      .filter((v) => (v.site_target ?? "tourist") === SITE_TARGET)
      .map((v) => ({
        id: v.id,
        product_id: v.product_id,
        name: v.name,
        value: Number(v.value),
        price: Number(v.price),
        site_target: (v.site_target ?? "tourist") as SiteTarget,
      }))
      .sort((a, b) => a.price - b.price),
    // Approved-only, newest first (defensive — RLS already restricts anon).
    reviews: (r.product_reviews ?? [])
      .filter((rv) => rv.is_approved)
      .map((rv) => ({
        id: rv.id,
        product_id: rv.product_id,
        customer_name: rv.customer_name,
        rating: rv.rating,
        comment: rv.comment,
        review_media_urls: rv.review_media_urls ?? [],
        is_approved: rv.is_approved,
        created_at: rv.created_at,
      }))
      .sort((a, b) => b.created_at.localeCompare(a.created_at)),
  };
}

export async function getBusiness(): Promise<Business> {
  if (!isSupabaseConfigured) {
    // Resolve the seed theme the same way the DB path does.
    const theme =
      SITE_TARGET === "local_thai" ? seedBusiness.theme_local_thai : seedBusiness.theme;
    return { ...seedBusiness, theme };
  }
  const supabase = await createClient();
  const { data } = await supabase.from("businesses").select("*").limit(1).single();
  return data ? mapBusiness(data as BusinessRow) : seedBusiness;
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured) {
    return [...seedCategories].sort((a, b) => a.sort_order - b.sort_order);
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, name, emoji, sort_order")
    .order("sort_order");
  return (data as CategoryRow[] | null) ?? [];
}

export async function getProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured) {
    return seedProducts
      .filter((p) => !p.is_hidden)
      .map((p) => ({
        ...p,
        variations: p.variations.filter((v) => v.site_target === SITE_TARGET),
        reviews: p.reviews.filter((r) => r.is_approved),
      }))
      // No price tier for this site → product is not sold here, hide it.
      .filter((p) => p.variations.length > 0);
  }
  const supabase = await createClient();
  // !inner + the site_target filter drop products that have no variation for
  // the active site, so a tourist-only product never appears on the Thai site.
  const { data } = await supabase
    .from("products")
    .select("*, product_variations!inner(*), product_reviews(*)")
    .eq("is_hidden", false)
    .eq("product_variations.site_target", SITE_TARGET)
    .order("sort_order");
  return ((data as ProductRow[] | null) ?? [])
    .map(mapProduct)
    .filter((p) => p.variations.length > 0);
}
