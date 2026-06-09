import "server-only";
import { createClient } from "../supabase/server";
import { isSupabaseConfigured } from "../supabase/env";
import type { UiOverrides } from "./translations";

// Loads admin-customized UI labels from the DB (public read). Returns an empty
// object when Supabase isn't configured, so the built-in dictionary is used.
export async function getUiOverrides(): Promise<UiOverrides> {
  if (!isSupabaseConfigured) return {};
  const supabase = await createClient();
  const { data } = await supabase.from("ui_strings").select("key, en, he, th");
  const out: UiOverrides = { en: {}, he: {}, th: {} };
  for (const row of (data ?? []) as {
    key: string;
    en: string | null;
    he: string | null;
    th: string | null;
  }[]) {
    if (row.en) out.en![row.key] = row.en;
    if (row.he) out.he![row.key] = row.he;
    if (row.th) out.th![row.key] = row.th;
  }
  return out;
}
