import type { Business, Category, Product, SiteTarget } from "../types";
import { coerceTheme } from "../types";
import { createClient } from "../supabase/server";

// Admin-side reads. Unlike lib/data.ts these run with the admin session, so RLS
// grants full visibility: ALL products (including hidden), all reviews, etc.
// These assume Supabase is configured (the admin area requires it).

export interface PendingReview {
  id: string;
  product_id: string;
  product_name: string;
  customer_name: string;
  rating: number;
  comment: string | null;
  review_media_urls: string[];
  created_at: string;
}

export interface UiStringRow {
  key: string;
  en: string | null;
  he: string | null;
  th: string | null;
}

export async function getAdminBusiness(): Promise<Business | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("businesses").select("*").limit(1).single();
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    theme: coerceTheme(data.theme),
    theme_local_thai: coerceTheme(data.theme_local_thai),
    cover_media_urls: data.cover_media_urls ?? [],
    menu_language: data.menu_language ?? "English",
    show_translate_button: data.show_translate_button ?? true,
    currency: data.currency ?? "THB",
    currency_symbol: data.currency_symbol ?? "฿",
    working_hours: data.working_hours ?? "",
    location_text: data.location_text ?? "",
    location_text_he: data.location_text_he,
    location_text_th: data.location_text_th,
    phone_number: data.phone_number ?? "",
    whatsapp_number: data.whatsapp_number ?? "",
  };
}

export async function getAdminCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, name, emoji, sort_order")
    .order("sort_order");
  return (data as Category[] | null) ?? [];
}

export async function getAdminProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, product_variations(*)")
    .order("sort_order");
  return ((data as ProductRow[] | null) ?? []).map((p) => ({
    id: p.id,
    category_id: p.category_id,
    name: p.name,
    description: p.description,
    description_he: p.description_he,
    description_th: p.description_th,
    unit_type: p.unit_type,
    media_urls: p.media_urls ?? [],
    is_hidden: p.is_hidden,
    is_out_of_stock: p.is_out_of_stock,
    variations: (p.product_variations ?? [])
      .map((v) => ({
        id: v.id,
        product_id: v.product_id,
        name: v.name,
        value: Number(v.value),
        price: Number(v.price),
        site_target: (v.site_target ?? "tourist") as SiteTarget,
      }))
      .sort((a, b) => a.price - b.price),
    reviews: [],
  }));
}

interface ProductRow {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  description_he: string | null;
  description_th: string | null;
  unit_type: Product["unit_type"];
  media_urls: string[] | null;
  is_hidden: boolean;
  is_out_of_stock: boolean;
  sort_order: number;
  product_variations:
    | {
        id: string;
        product_id: string;
        name: string | null;
        value: string | number;
        price: string | number;
        site_target: SiteTarget | null;
      }[]
    | null;
}

export async function getPendingReviews(): Promise<PendingReview[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_reviews")
    .select("id, product_id, customer_name, rating, comment, review_media_urls, created_at, products(name)")
    .eq("is_approved", false)
    .order("created_at", { ascending: false });

  type Row = {
    id: string;
    product_id: string;
    customer_name: string;
    rating: number;
    comment: string | null;
    review_media_urls: string[] | null;
    created_at: string;
    products: { name: string } | { name: string }[] | null;
  };

  return ((data as Row[] | null) ?? []).map((r) => ({
    id: r.id,
    product_id: r.product_id,
    product_name: Array.isArray(r.products) ? r.products[0]?.name ?? "" : r.products?.name ?? "",
    customer_name: r.customer_name,
    rating: r.rating,
    comment: r.comment,
    review_media_urls: r.review_media_urls ?? [],
    created_at: r.created_at,
  }));
}

export async function getUiStringRows(): Promise<UiStringRow[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("ui_strings").select("key, en, he, th");
  return (data as UiStringRow[] | null) ?? [];
}
