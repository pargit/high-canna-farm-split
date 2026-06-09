"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Business } from "@/lib/types";
import { updateBusiness, type BusinessInput } from "@/lib/admin/actions";
import { MediaUploader } from "./MediaUploader";

const field = "mb-1 block text-sm font-medium";
const input =
  "w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-interactive-blue";

const THEME_OPTIONS = [
  { value: "classic", title: "Classic", desc: "Clean, minimal storefront." },
  { value: "cartoon", title: "Cartoon", desc: "Playful sticker style, thick outlines." },
  { value: "luxury", title: "Luxury", desc: "Dark green & gold, elegant serif." },
] as const;

export function SettingsForm({ business }: { business: Business }) {
  const [form, setForm] = useState<BusinessInput>({
    name: business.name,
    theme: business.theme,
    theme_local_thai: business.theme_local_thai,
    location_text: business.location_text,
    location_text_he: business.location_text_he ?? "",
    location_text_th: business.location_text_th ?? "",
    phone_number: business.phone_number,
    whatsapp_number: business.whatsapp_number,
    working_hours: business.working_hours,
    currency: business.currency,
    currency_symbol: business.currency_symbol,
    show_translate_button: business.show_translate_button,
    cover_media_urls: business.cover_media_urls,
  });
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof BusinessInput>(key: K, val: BusinessInput[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  // One theme picker, reused per site target.
  const themePicker = (key: "theme" | "theme_local_thai", label: string, hint: string) => (
    <div>
      <label className={field}>{label}</label>
      <div className="grid grid-cols-3 gap-3">
        {THEME_OPTIONS.map((opt) => {
          const active = form[key] === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => set(key, opt.value)}
              className={`rounded-xl border-2 p-3 text-start transition ${
                active ? "border-interactive-blue bg-blue-50" : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <span className="block text-sm font-semibold">{opt.title}</span>
              <span className="block text-xs text-gray-500">{opt.desc}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-1 text-xs text-gray-400">{hint}</p>
    </div>
  );

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateBusiness(business.id, form);
    setSaving(false);
    if (res.error) toast.error(res.error);
    else toast.success("Store settings saved.");
  };

  return (
    <form onSubmit={save} className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <div>
        <label className={field}>Store name</label>
        <input className={input} value={form.name} onChange={(e) => set("name", e.target.value)} required />
      </div>

      {themePicker(
        "theme",
        "Tourist site theme",
        "Theme for the English / Hebrew tourist site (NEXT_PUBLIC_SITE_TARGET=tourist).",
      )}
      {themePicker(
        "theme_local_thai",
        "Local Thai site theme",
        "Theme for the Thai-only local site (NEXT_PUBLIC_SITE_TARGET=local_thai).",
      )}

      <div>
        <label className={field}>Cover media (carousel on the storefront)</label>
        <MediaUploader
          value={form.cover_media_urls}
          onChange={(urls) => set("cover_media_urls", urls)}
          max={6}
        />
      </div>

      <div>
        <label className={field}>Location / delivery area</label>
        <input
          className={input}
          value={form.location_text}
          onChange={(e) => set("location_text", e.target.value)}
          placeholder="English (main)"
        />
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <input
            className={input}
            dir="rtl"
            value={form.location_text_he}
            onChange={(e) => set("location_text_he", e.target.value)}
            placeholder="עברית (optional)"
          />
          <input
            className={input}
            value={form.location_text_th}
            onChange={(e) => set("location_text_th", e.target.value)}
            placeholder="ไทย (optional)"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={field}>Phone number</label>
          <input
            className={input}
            value={form.phone_number}
            onChange={(e) => set("phone_number", e.target.value)}
          />
        </div>
        <div>
          <label className={field}>WhatsApp number (digits only, e.g. 66926969979)</label>
          <input
            className={input}
            value={form.whatsapp_number}
            onChange={(e) => set("whatsapp_number", e.target.value.replace(/[^0-9]/g, ""))}
            inputMode="numeric"
          />
        </div>
        <div>
          <label className={field}>Working hours</label>
          <input
            className={input}
            value={form.working_hours}
            onChange={(e) => set("working_hours", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={field}>Currency</label>
            <input
              className={input}
              value={form.currency}
              onChange={(e) => set("currency", e.target.value)}
            />
          </div>
          <div>
            <label className={field}>Symbol</label>
            <input
              className={input}
              value={form.currency_symbol}
              onChange={(e) => set("currency_symbol", e.target.value)}
            />
          </div>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.show_translate_button}
          onChange={(e) => set("show_translate_button", e.target.checked)}
          className="h-4 w-4"
        />
        Show the language selector on the storefront
      </label>

      <div>
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-interactive-blue px-5 py-2.5 font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {saving && <Loader2 size={16} className="animate-spin" />}
          Save changes
        </button>
      </div>
    </form>
  );
}
