"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../supabase/server";
import type { SiteTarget, Theme, UnitType } from "../types";

// Server Actions for all admin mutations. They run with the admin session, so
// RLS authorizes them. Each revalidates the storefront ("/") and the relevant
// admin page so changes show immediately. Returns { error } on failure.

type Result = { error?: string };

function revalidateStore() {
  revalidatePath("/");
}

// ── Business / store settings ────────────────────────────────────────────────
export interface BusinessInput {
  name: string;
  theme: Theme; // Tourist (Site B) storefront theme
  theme_local_thai: Theme; // Local Thai (Site A) storefront theme
  location_text: string;
  location_text_he: string;
  location_text_th: string;
  phone_number: string;
  whatsapp_number: string;
  working_hours: string;
  currency: string;
  currency_symbol: string;
  show_translate_button: boolean;
  cover_media_urls: string[];
}

export async function updateBusiness(id: string, input: BusinessInput): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("businesses").update(input).eq("id", id);
  if (error) return { error: error.message };
  revalidateStore();
  revalidatePath("/admin/settings");
  return {};
}

// ── Categories ───────────────────────────────────────────────────────────────
export async function createCategory(
  businessId: string,
  name: string,
  emoji: string,
  sortOrder: number,
): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .insert({ business_id: businessId, name, emoji: emoji || null, sort_order: sortOrder });
  if (error) return { error: error.message };
  revalidateStore();
  revalidatePath("/admin/categories");
  return {};
}

export async function updateCategory(
  id: string,
  name: string,
  emoji: string,
): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update({ name, emoji: emoji || null })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidateStore();
  revalidatePath("/admin/categories");
  return {};
}

export async function deleteCategory(id: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidateStore();
  revalidatePath("/admin/categories");
  return {};
}

/** Persist a new ordering: array of category ids in display order. */
export async function reorderCategories(orderedIds: string[]): Promise<Result> {
  const supabase = await createClient();
  for (let i = 0; i < orderedIds.length; i++) {
    const { error } = await supabase
      .from("categories")
      .update({ sort_order: i })
      .eq("id", orderedIds[i]);
    if (error) return { error: error.message };
  }
  revalidateStore();
  revalidatePath("/admin/categories");
  return {};
}

// ── Products + variations ─────────────────────────────────────────────────────
export interface ProductInput {
  category_id: string;
  name: string;
  description: string;
  description_he: string;
  description_th: string;
  unit_type: UnitType;
  media_urls: string[];
  is_hidden: boolean;
  is_out_of_stock: boolean;
}

export interface VariationInput {
  name: string | null;
  value: number;
  price: number;
  site_target: SiteTarget;
}

async function replaceVariations(
  productId: string,
  variations: VariationInput[],
): Promise<Result> {
  const supabase = await createClient();
  const { error: delError } = await supabase
    .from("product_variations")
    .delete()
    .eq("product_id", productId);
  if (delError) return { error: delError.message };
  if (variations.length > 0) {
    const rows = variations.map((v, i) => ({
      product_id: productId,
      name: v.name,
      value: v.value,
      price: v.price,
      sort_order: i,
      site_target: v.site_target,
    }));
    const { error } = await supabase.from("product_variations").insert(rows);
    if (error) return { error: error.message };
  }
  return {};
}

export async function createProduct(
  input: ProductInput,
  variations: VariationInput[],
): Promise<Result> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .insert(input)
    .select("id")
    .single();
  if (error || !data) return { error: error?.message ?? "Could not create product" };
  const varResult = await replaceVariations(data.id, variations);
  if (varResult.error) return varResult;
  revalidateStore();
  revalidatePath("/admin/products");
  return {};
}

export async function updateProduct(
  id: string,
  input: ProductInput,
  variations: VariationInput[],
): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("products").update(input).eq("id", id);
  if (error) return { error: error.message };
  const varResult = await replaceVariations(id, variations);
  if (varResult.error) return varResult;
  revalidateStore();
  revalidatePath("/admin/products");
  return {};
}

export async function deleteProduct(id: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidateStore();
  revalidatePath("/admin/products");
  return {};
}

/** Quick toggle for is_hidden / is_out_of_stock from the product list. */
export async function setProductFlag(
  id: string,
  field: "is_hidden" | "is_out_of_stock",
  value: boolean,
): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("products").update({ [field]: value }).eq("id", id);
  if (error) return { error: error.message };
  revalidateStore();
  revalidatePath("/admin/products");
  return {};
}

// ── Reviews moderation ────────────────────────────────────────────────────────
export async function approveReview(id: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("product_reviews").update({ is_approved: true }).eq("id", id);
  if (error) return { error: error.message };
  revalidateStore();
  revalidatePath("/admin/reviews");
  return {};
}

export async function deleteReview(id: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("product_reviews").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/reviews");
  return {};
}

// ── UI labels ─────────────────────────────────────────────────────────────────
export async function upsertUiString(
  key: string,
  en: string,
  he: string,
  th: string,
): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("ui_strings")
    .upsert({ key, en, he, th, updated_at: new Date().toISOString() });
  if (error) return { error: error.message };
  revalidateStore();
  revalidatePath("/admin/labels");
  return {};
}

/** Remove an override so the built-in default applies again. */
export async function resetUiString(key: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("ui_strings").delete().eq("key", key);
  if (error) return { error: error.message };
  revalidateStore();
  revalidatePath("/admin/labels");
  return {};
}
