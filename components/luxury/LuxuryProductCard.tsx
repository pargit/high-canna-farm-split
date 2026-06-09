"use client";

import Image from "next/image";
import { toast } from "sonner";
import type { Business, Product } from "@/lib/types";
import { formatPrice, isVideo, variationDisplayName } from "@/lib/format";
import { lineFromVariation, useCartStore } from "@/lib/store/cart";
import { useI18n } from "@/lib/i18n/context";

// Line-art leaf shown on the dark "specimen" tile when a product has no media.
function LeafMark() {
  return (
    <svg className="lux-leaf-mark" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <path d="M20 38C20 24 8 14 20 2c12 12 0 22 0 36Z" />
      <path d="M20 30c-5-3-9-6-12-11M20 30c5-3 9-6 12-11" />
    </svg>
  );
}

// Luxury-skinned product card. Same behavior as the classic ProductCard: tap
// opens the modal; the add button quick-adds a single-variant product or opens
// the modal to pick when there are choices. Out-of-stock dims the tile + shows a
// hairline "Sold out" chip and disables the order button (PRD Feature 3).
export function LuxuryProductCard({
  product,
  business,
  onOpen,
}: {
  product: Product;
  business: Business;
  onOpen: (product: Product) => void;
}) {
  const add = useCartStore((s) => s.add);
  const { t } = useI18n();
  const oos = product.is_out_of_stock;
  const hasChoices = product.variations.length > 1;
  const minPrice = Math.min(...product.variations.map((v) => v.price));
  const cover = product.media_urls[0];
  const optionCount = product.variations.length;

  const handleAdd = () => {
    if (oos) return;
    if (hasChoices) {
      onOpen(product);
      return;
    }
    const v = product.variations[0];
    if (!v) return;
    add(lineFromVariation(product, v, variationDisplayName(v, product.unit_type)));
    toast.success(t("addedToCart", { name: product.name }));
  };

  return (
    <div className={`lux-card fade ${oos ? "oos" : ""}`}>
      <button type="button" className="lux-tile" onClick={() => onOpen(product)} aria-label={product.name}>
        {cover ? (
          isVideo(cover) ? (
            <video src={cover} muted playsInline preload="metadata" />
          ) : (
            <Image src={cover} alt={product.name} fill sizes="(max-width: 600px) 100vw, 33vw" />
          )
        ) : (
          <LeafMark />
        )}
        {oos && <span className="lux-stamp">{t("outOfStock")}</span>}
      </button>

      <button type="button" className="w-full text-start" onClick={() => onOpen(product)}>
        <h3>{product.name}</h3>
        <div className="lux-opt">
          {optionCount === 1 ? t("optionsOne", { count: optionCount }) : t("optionsOther", { count: optionCount })}
        </div>
      </button>

      <div className="lux-row">
        <div className="lux-price">
          {hasChoices && <small>{t("from")}</small>}
          {formatPrice(minPrice, business.currency_symbol)}
        </div>
        <button type="button" className="lux-order" onClick={handleAdd} disabled={oos}>
          {oos ? t("unavailable") : `${t("addToCart")} →`}
        </button>
      </div>
    </div>
  );
}
