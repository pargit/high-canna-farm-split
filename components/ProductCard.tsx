"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { Business, Product } from "@/lib/types";
import { formatPrice, isVideo, variationDisplayName } from "@/lib/format";
import { lineFromVariation, useCartStore } from "@/lib/store/cart";
import { useI18n } from "@/lib/i18n/context";

// Product grid card (PRD-addons §2.5): square image, top-left price badge,
// bottom-right blue add button. Out-of-stock items stay visible with a grey
// overlay and a disabled add control (PRD Feature 3).
export function ProductCard({
  product,
  business,
  categoryName,
  onOpen,
}: {
  product: Product;
  business: Business;
  categoryName?: string;
  onOpen: (product: Product) => void;
}) {
  const add = useCartStore((s) => s.add);
  const { t } = useI18n();
  const oos = product.is_out_of_stock;
  const hasChoices = product.variations.length > 1;
  const minPrice = Math.min(...product.variations.map((v) => v.price));
  const cover = product.media_urls[0];
  const optionCount = product.variations.length;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (oos) return;
    // Multiple variations require a choice -> open the modal. Single -> quick add.
    if (hasChoices) {
      onOpen(product);
      return;
    }
    const v = product.variations[0];
    add(lineFromVariation(product, v, variationDisplayName(v, product.unit_type)));
    toast.success(t("addedToCart", { name: product.name }));
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl bg-white text-start shadow-sm ring-1 ring-gray-100 transition active:scale-[0.98]">
      <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
        {cover &&
          (isVideo(cover) ? (
            <video className="h-full w-full object-cover" src={cover} muted playsInline preload="metadata" />
          ) : (
            <Image
              src={cover}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform group-hover:scale-105"
            />
          ))}

        <span className="absolute start-2 top-2 z-10 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold shadow-sm">
          {hasChoices
            ? t("fromPrice", { price: formatPrice(minPrice, business.currency_symbol) })
            : formatPrice(minPrice, business.currency_symbol)}
        </span>

        {oos && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-500/40">
            <span className="rounded-md bg-black/70 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
              {t("outOfStock")}
            </span>
          </div>
        )}

        {/* Real <button> tap targets (reliable on touch). Open overlay covers the
            image; the add button stacks above it so it wins taps in its corner. */}
        <button
          type="button"
          onClick={() => onOpen(product)}
          aria-label={product.name}
          className="absolute inset-0 z-20"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={oos}
          aria-label={oos ? t("unavailable") : t("addToCart")}
          className={`absolute bottom-2 end-2 z-30 flex h-9 w-9 items-center justify-center rounded-full shadow-md transition ${
            oos
              ? "cursor-not-allowed bg-gray-300 text-gray-500"
              : "bg-interactive-blue text-white hover:brightness-110 active:scale-95"
          }`}
        >
          <Plus size={20} />
        </button>
      </div>

      <button type="button" onClick={() => onOpen(product)} className="px-3 py-2 text-start">
        <span className="line-clamp-1 text-sm font-semibold">{product.name}</span>
        {categoryName && (
          <span className="line-clamp-1 text-[11px] font-medium uppercase tracking-wide text-gray-400">
            {categoryName}
          </span>
        )}
        <span className="line-clamp-1 text-xs text-gray-500">
          {optionCount === 1
            ? t("optionsOne", { count: optionCount })
            : t("optionsOther", { count: optionCount })}
        </span>
      </button>
    </div>
  );
}
