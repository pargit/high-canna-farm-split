"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { toast } from "sonner";
import type { Business, Product, Theme } from "@/lib/types";
import { formatPrice, localizedText, variationDisplayName } from "@/lib/format";
import { lineFromVariation, useCartStore } from "@/lib/store/cart";
import { useI18n } from "@/lib/i18n/context";
import { cartoonFontVars, luxuryFontVars } from "@/lib/fonts";
import { MediaCarousel } from "./MediaCarousel";
import { Reviews } from "./Reviews";

// Per-theme class fragments for the shared modal surfaces. Classic keeps the
// original Tailwind look; cartoon/luxury swap to their scoped overlay skins.
function modalSkin(theme: Theme) {
  if (theme === "cartoon") {
    return {
      sheet: `ctn-overlay ctn-sheet ${cartoonFontVars}`,
      footer: "border-t-4 border-[var(--ink)]",
      cta: "ctn-cta w-full py-3.5 text-center text-white",
      chip: (sel: boolean) => `ctn-chip px-3 py-2 text-sm ${sel ? "sel font-semibold" : ""}`,
    };
  }
  if (theme === "luxury") {
    return {
      sheet: `lux-overlay lux-sheet ${luxuryFontVars}`,
      footer: "border-t border-[var(--line)]",
      cta: "lux-cta w-full py-3.5 text-center",
      chip: (sel: boolean) => `lux-chip px-3 py-2 text-sm ${sel ? "sel font-semibold" : ""}`,
    };
  }
  return {
    sheet: "bg-white",
    footer: "border-t border-gray-100",
    cta: "", // classic CTA keeps its inline conditional styling below
    chip: (sel: boolean) =>
      `rounded-xl border px-3 py-2 text-sm transition ${
        sel
          ? "border-interactive-blue bg-blue-50 font-semibold text-interactive-blue"
          : "border-gray-200 text-gray-700"
      }`,
  };
}

// Center product detail modal (PRD-addons §3). Opened from a card; closing
// restores the parent scroll position (the page never navigated — we only lock
// body scroll while open). Footer CTA is context-aware on the selected variant.
export function ProductModal({
  product,
  business,
  onClose,
  theme = "classic",
  categoryName,
}: {
  product: Product | null;
  business: Business;
  onClose: () => void;
  theme?: Theme;
  categoryName?: string;
}) {
  const skin = modalSkin(theme);
  // Lock background scroll while open so the catalog stays exactly where it was.
  useEffect(() => {
    if (!product) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [product]);

  // Close on Escape (PRD §5.2).
  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            key={product.id}
            className={`relative z-10 flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl ${skin.sheet}`}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
          >
            <ProductModalBody
              product={product}
              business={business}
              onClose={onClose}
              theme={theme}
              categoryName={categoryName}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Keyed by product.id at the call site so variant selection resets per product.
function ProductModalBody({
  product,
  business,
  onClose,
  theme,
  categoryName,
}: {
  product: Product;
  business: Business;
  onClose: () => void;
  theme: Theme;
  categoryName?: string;
}) {
  const add = useCartStore((s) => s.add);
  const { t, locale } = useI18n();
  const skin = modalSkin(theme);
  const oos = product.is_out_of_stock;
  const description = localizedText(product.description, product.description_he, product.description_th, locale);
  // Default to the cheapest variation.
  const [selectedId, setSelectedId] = useState(
    [...product.variations].sort((a, b) => a.price - b.price)[0]?.id,
  );
  const selected = product.variations.find((v) => v.id === selectedId) ?? product.variations[0];

  const handleAdd = () => {
    if (oos || !selected) return;
    add(lineFromVariation(product, selected, variationDisplayName(selected, product.unit_type)));
    toast.success(t("addedToCart", { name: product.name }));
    onClose();
  };

  return (
    <>
      {/* Pinned high above the sheet (z-50) with a solid high-contrast chip so
          it is never buried under the carousel or long titles, on light or dark
          theme sheets alike. */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute end-3 top-3 z-50 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-900 shadow-lg ring-1 ring-black/10"
      >
        <X size={20} />
      </button>

      <div className="flex-1 overflow-y-auto">
        <MediaCarousel
          media={product.media_urls}
          sizes="(max-width: 768px) 100vw, 448px"
          priority
          rounded={false}
        />

        <div className="flex flex-col gap-4 p-5">
          <div>
            <h2 className="text-xl font-bold">{product.name}</h2>
            {categoryName && (
              <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-gray-400">
                {categoryName}
              </p>
            )}
            {description && (
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{description}</p>
            )}
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">{t("chooseOption")}</p>
            <div className="flex flex-wrap gap-2">
              {[...product.variations]
                .sort((a, b) => a.price - b.price)
                .map((v) => {
                  const isSel = v.id === selected?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedId(v.id)}
                      className={skin.chip(isSel)}
                    >
                      <span className="block">{variationDisplayName(v, product.unit_type)}</span>
                      <span className="block text-xs text-gray-500">
                        {formatPrice(v.price, business.currency_symbol)}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>

          <Reviews product={product} />
        </div>
      </div>

      {/* Sticky footer CTA — context-aware label per PRD-addons §3.3. */}
      <div className={`p-4 ${skin.footer}`}>
        <button
          type="button"
          onClick={handleAdd}
          disabled={oos}
          className={
            skin.cta
              ? skin.cta
              : `w-full rounded-xl py-3.5 text-center font-semibold text-white transition ${
                  oos
                    ? "cursor-not-allowed bg-gray-300"
                    : "bg-interactive-blue hover:brightness-110 active:scale-[0.99]"
                }`
          }
        >
          {oos
            ? t("unavailable")
            : t("addFor", { price: formatPrice(selected?.price ?? 0, business.currency_symbol) })}
        </button>
      </div>
    </>
  );
}
