"use client";

import Image from "next/image";
import { toast } from "sonner";
import type { Business, Product } from "@/lib/types";
import { formatPrice, isVideo, variationDisplayName } from "@/lib/format";
import { lineFromVariation, useCartStore } from "@/lib/store/cart";
import { useI18n } from "@/lib/i18n/context";

// Tile tint rotation (cartoon-design-system.md §5.6) — used as a soft background
// behind real media, and as the fill for the fallback leaf face.
export const CARTOON_TINTS = ["#ff7eb3", "#5ec6ff", "#ffd23f", "#b388ff", "#ff9f43", "#3fb950"];

// Fallback "leaf face" shown when a product has no media yet.
function LeafFace({ color }: { color: string }) {
  return (
    <svg className="ctn-face" viewBox="0 0 100 100" aria-hidden>
      <g stroke="#1d2a1a" strokeWidth="4" strokeLinejoin="round">
        <path d="M50 92C50 62 30 48 50 14c20 34 0 48 0 78Z" fill={color} />
        <circle cx="42" cy="56" r="3.5" fill="#1d2a1a" stroke="none" />
        <circle cx="58" cy="56" r="3.5" fill="#1d2a1a" stroke="none" />
        <path d="M43 66c4 4 10 4 14 0" fill="none" />
      </g>
    </svg>
  );
}

// Cartoon-skinned product card. Same behavior as the classic ProductCard: tap
// opens the modal; the add button quick-adds a single-variant product or opens
// the modal to pick when there are choices. Out-of-stock keeps the card visible
// with a "Sold out" stamp + disabled add (PRD Feature 3).
export function CartoonProductCard({
  product,
  business,
  tint,
  onOpen,
}: {
  product: Product;
  business: Business;
  tint: string;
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
    <div className={`ctn-card pop ${oos ? "oos" : ""}`}>
      <button
        type="button"
        className="ctn-tile"
        style={{ background: `${tint}33` }}
        onClick={() => onOpen(product)}
        aria-label={product.name}
      >
        {cover ? (
          isVideo(cover) ? (
            <video src={cover} muted playsInline preload="metadata" />
          ) : (
            <Image src={cover} alt={product.name} fill sizes="(max-width: 560px) 100vw, 33vw" />
          )
        ) : (
          <LeafFace color={tint} />
        )}
        {oos && <span className="ctn-stamp">{t("outOfStock")}</span>}
      </button>

      <button type="button" className="w-full text-start" onClick={() => onOpen(product)}>
        <h3>{product.name}</h3>
        <div className="ctn-opt">
          {optionCount === 1 ? t("optionsOne", { count: optionCount }) : t("optionsOther", { count: optionCount })}
        </div>
      </button>

      <div className="ctn-row">
        <div className="ctn-price">
          {hasChoices
            ? t("fromPrice", { price: formatPrice(minPrice, business.currency_symbol) })
            : formatPrice(minPrice, business.currency_symbol)}
        </div>
        <button type="button" className="ctn-add" onClick={handleAdd} disabled={oos}>
          {oos ? t("unavailable") : `${t("addToCart")} 🛒`}
        </button>
      </div>
    </div>
  );
}
