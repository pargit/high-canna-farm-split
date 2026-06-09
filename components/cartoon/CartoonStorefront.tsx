"use client";

import { useMemo, useState } from "react";
import { Clock, MapPin, Phone, MessageCircle } from "lucide-react";
import type { Business, Category, Product } from "@/lib/types";
import { localizedText } from "@/lib/format";
import { useI18n } from "@/lib/i18n/context";
import { cartoonFontVars } from "@/lib/fonts";
import { MediaCarousel } from "../MediaCarousel";
import { CartoonProductCard, CARTOON_TINTS } from "./CartoonProductCard";
import { CartoonLangSelector } from "./CartoonLangSelector";
import { ALL_CATEGORY } from "../CategoryNav";

// Cartoon-themed storefront chrome (cartoon-design-system.md). Renders the same
// real data as the classic Catalog — utility bar → nav → cover → metadata →
// sticky category pills → one section per category → footer. Cards open the
// shared ProductModal; the floating Cart is rendered by the parent Catalog.
export function CartoonStorefront({
  business,
  categories,
  products,
  onOpen,
}: {
  business: Business;
  categories: Category[];
  products: Product[];
  onOpen: (product: Product) => void;
}) {
  const { t, locale } = useI18n();
  const wa = `https://wa.me/${business.whatsapp_number}`;
  const location = localizedText(
    business.location_text,
    business.location_text_he,
    business.location_text_th,
    locale,
  );

  // Only categories with visible products (same rule as the classic Catalog).
  const sections = useMemo(
    () =>
      categories
        .map((c) => ({ category: c, items: products.filter((p) => p.category_id === c.id) }))
        .filter((s) => s.items.length > 0),
    [categories, products],
  );

  // Category filter — "All" default; pills filter the grid, not scroll (§2.4).
  const [activeCat, setActiveCat] = useState<string>(ALL_CATEGORY);
  const visibleSections =
    activeCat === ALL_CATEGORY ? sections : sections.filter((s) => s.category.id === activeCat);

  // A global tint counter so the palette rotates continuously across all cards.
  let tintIndex = 0;

  return (
    <div className={`ctn ${cartoonFontVars}`}>
      <div className="ctn-util">
        <span>🕗 {business.working_hours}</span>
        {location && <span>🚚 {location}</span>}
        <span>
          📞 <a href={`tel:${business.phone_number}`}>{business.phone_number}</a>
        </span>
      </div>

      <nav className="ctn-nav">
        <div className="ctn-brand">
          <span className="ctn-badge">🌿</span>
          {business.name}
        </div>
        <div className="flex items-center gap-3">
          {business.show_translate_button && <CartoonLangSelector />}
          <a className="ctn-btn" href={wa} target="_blank" rel="noopener noreferrer">
            💬 {t("chat")}
          </a>
        </div>
      </nav>

      {business.cover_media_urls.length > 0 && (
        <div className="ctn-cover">
          <div className="ctn-cover-inner">
            <MediaCarousel
              media={business.cover_media_urls}
              sizes="(max-width: 768px) 100vw, 1180px"
              priority
              rounded={false}
            />
          </div>
        </div>
      )}

      <div className="ctn-meta">
        <span>
          <Clock size={16} /> {business.working_hours}
        </span>
        {location && (
          <span>
            <MapPin size={16} /> {location}
          </span>
        )}
        <a href={`tel:${business.phone_number}`}>
          <Phone size={16} /> {business.phone_number}
        </a>
        <a className="wa" href={wa} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} /> {t("chat")}
        </a>
      </div>

      {sections.length > 0 && (
        <div className="ctn-cats">
          <button
            type="button"
            className={activeCat === ALL_CATEGORY ? "is-active" : ""}
            onClick={() => setActiveCat(ALL_CATEGORY)}
          >
            {t("all")}
          </button>
          {sections.map(({ category }) => (
            <button
              key={category.id}
              type="button"
              className={activeCat === category.id ? "is-active" : ""}
              onClick={() => setActiveCat(category.id)}
            >
              {category.emoji ? `${category.emoji} ` : ""}
              {category.name}
            </button>
          ))}
        </div>
      )}

      <main className="ctn-main">
        {visibleSections.map(({ category, items }) => (
          <section key={category.id} id={`ctn-cat-${category.id}`} style={{ scrollMarginTop: "132px" }}>
            <div className="ctn-section-head">
              <span className="ctn-ico">{category.emoji ?? "🌿"}</span>
              <h2>{category.name}</h2>
            </div>
            <div className="ctn-grid">
              {items.map((product) => (
                <CartoonProductCard
                  key={product.id}
                  product={product}
                  business={business}
                  tint={CARTOON_TINTS[tintIndex++ % CARTOON_TINTS.length]}
                  onOpen={onOpen}
                />
              ))}
            </div>
          </section>
        ))}
      </main>

      <footer className="ctn-footer">
        <div className="ctn-brand">
          <span className="ctn-badge">🌿</span>
          {business.name}
        </div>
        <p className="ctn-fline">
          {business.working_hours}
          {location ? ` · ${location}` : ""}
        </p>
        <div className="ctn-fbtns">
          <a href={wa} target="_blank" rel="noopener noreferrer">
            💬 WhatsApp
          </a>
          <a href={`tel:${business.phone_number}`}>📞 {business.phone_number}</a>
        </div>
        <p className="ctn-flegal">
          For adults 20+ only · Please enjoy responsibly and keep out of reach of children.
        </p>
      </footer>
    </div>
  );
}
