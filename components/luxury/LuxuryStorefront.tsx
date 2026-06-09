"use client";

import { useMemo, useState } from "react";
import type { Business, Category, Product } from "@/lib/types";
import { localizedText } from "@/lib/format";
import { useI18n } from "@/lib/i18n/context";
import { luxuryFontVars } from "@/lib/fonts";
import { MediaCarousel } from "../MediaCarousel";
import { LuxuryProductCard } from "./LuxuryProductCard";
import { LuxuryLangSelector } from "./LuxuryLangSelector";
import { ALL_CATEGORY } from "../CategoryNav";

// Luxury-themed storefront chrome (luxury-design-system.md). Same real data as
// the classic Catalog — utility bar → nav → hero → cover → metadata → sticky
// category pills → one section per category → footer. Cards open the shared
// ProductModal; the floating Cart is rendered by the parent Catalog.
export function LuxuryStorefront({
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

  return (
    <div className={`lux ${luxuryFontVars}`}>
      <div className="lux-util">
        <div className="l">
          <span>
            <i className="dot" />
            {business.working_hours}
          </span>
          {location && <span>{location}</span>}
        </div>
        <div className="r">
          <a href={`tel:${business.phone_number}`}>{business.phone_number}</a>
          <a href={wa} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </div>
      </div>

      <nav className="lux-nav">
        <div className="lux-brand">{business.name}</div>
        <div className="flex items-center gap-3">
          {business.show_translate_button && <LuxuryLangSelector />}
          <a className="lux-cta-link" href={wa} target="_blank" rel="noopener noreferrer">
            {t("chat")}
          </a>
        </div>
      </nav>

      <header className="lux-hero">
        <svg
          className="lux-leaf fade d2"
          viewBox="0 0 200 200"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          aria-hidden
        >
          <path d="M100 190 C100 120 60 70 100 10 C140 70 100 120 100 190Z" />
          <path d="M100 150 C70 130 45 110 30 80 M100 150 C130 130 155 110 170 80" />
          <path d="M100 120 C78 105 60 92 50 70 M100 120 C122 105 140 92 150 70" />
        </svg>
        <p className="lux-eyebrow fade">Boutique Farm · Hand-Selected · Delivered</p>
        <h1 className="fade d1">{business.name}</h1>
        {location && <p className="lux-lede fade d2">{location}</p>}
      </header>

      {business.cover_media_urls.length > 0 && (
        <div className="lux-cover">
          <div className="lux-cover-inner">
            <MediaCarousel
              media={business.cover_media_urls}
              sizes="(max-width: 768px) 100vw, 1180px"
              priority
              rounded={false}
            />
          </div>
        </div>
      )}

      <div className="lux-meta">
        <span>{business.working_hours}</span>
        {location && <span>{location}</span>}
        <a href={`tel:${business.phone_number}`}>{business.phone_number}</a>
        <a href={wa} target="_blank" rel="noopener noreferrer">
          {t("chat")}
        </a>
      </div>

      {sections.length > 0 && (
        <div className="lux-cats">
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
              {category.name}
            </button>
          ))}
        </div>
      )}

      <main className="lux-main">
        {visibleSections.map(({ category, items }) => (
          <section key={category.id} id={`lux-cat-${category.id}`} style={{ scrollMarginTop: "150px" }}>
            <div className="lux-section-head">
              {category.emoji && <span className="ico">{category.emoji}</span>}
              <h2>{category.name}</h2>
              <span className="ct">
                {items.length === 1 ? t("optionsOne", { count: items.length }) : t("optionsOther", { count: items.length })}
              </span>
            </div>
            <div className="lux-grid">
              {items.map((product) => (
                <LuxuryProductCard key={product.id} product={product} business={business} onOpen={onOpen} />
              ))}
            </div>
          </section>
        ))}
      </main>

      <footer className="lux-footer">
        <div className="lux-fgrid">
          <div>
            <div className="lux-brand">{business.name}</div>
            {location && <p className="mt-3 max-w-[30ch] text-[var(--cream-soft)]">{location}</p>}
          </div>
          <div className="lux-fcol">
            <h4>{t("chat")}</h4>
            <a href={wa} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <a href={`tel:${business.phone_number}`}>{business.phone_number}</a>
            <p>{business.working_hours}</p>
          </div>
        </div>
        <div className="lux-legal">
          <span>© 2026 {business.name}. For adults 20+ only.</span>
          <span>Please consume responsibly. Keep out of reach of children.</span>
        </div>
      </footer>
    </div>
  );
}
