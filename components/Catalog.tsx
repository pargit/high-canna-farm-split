"use client";

import { useMemo, useState } from "react";
import type { Business, Category, Product } from "@/lib/types";
import { BrandHeader } from "./BrandHeader";
import { MediaCarousel } from "./MediaCarousel";
import { StoreMetadata } from "./StoreMetadata";
import { CategoryNav, ALL_CATEGORY } from "./CategoryNav";
import { ProductCard } from "./ProductCard";
import { ProductModal } from "./ProductModal";
import { Cart } from "./Cart";
import { BackToTop } from "./BackToTop";
import { CartoonStorefront } from "./cartoon/CartoonStorefront";
import { LuxuryStorefront } from "./luxury/LuxuryStorefront";

// Client orchestrator for the whole storefront. The page is a single scroll:
// header → cover → metadata → sticky category nav → one section per category →
// floating cart. Tapping a card opens the product modal.
export function Catalog({
  business,
  categories,
  products,
}: {
  business: Business;
  categories: Category[];
  products: Product[];
}) {
  const [active, setActive] = useState<Product | null>(null);
  // Category filter — "All" by default (PRD-addons §2.4). Drives which section(s)
  // render below; it is a layout filter, not a scroll target.
  const [activeCat, setActiveCat] = useState<string>(ALL_CATEGORY);
  const theme = business.theme;

  // Only show categories that actually have (visible) products, so the nav pills
  // and the rendered sections stay in sync.
  const sections = useMemo(
    () =>
      categories
        .map((c) => ({ category: c, items: products.filter((p) => p.category_id === c.id) }))
        .filter((s) => s.items.length > 0),
    [categories, products],
  );

  // Apply the active category filter; "All" shows every section.
  const visibleSections =
    activeCat === ALL_CATEGORY ? sections : sections.filter((s) => s.category.id === activeCat);

  // Parent category name for the meta-tag shown under product titles.
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name;
  const activeCategoryName = active ? categoryName(active.category_id) : undefined;

  // Non-classic themes swap the whole storefront chrome but reuse the same data,
  // cart store, and product modal (passed the theme so they match the skin).
  if (theme !== "classic") {
    const Storefront = theme === "cartoon" ? CartoonStorefront : LuxuryStorefront;
    return (
      <>
        <Storefront
          business={business}
          categories={categories}
          products={products}
          onOpen={setActive}
        />
        <Cart business={business} theme={theme} />
        <ProductModal
          product={active}
          business={business}
          theme={theme}
          categoryName={activeCategoryName}
          onClose={() => setActive(null)}
        />
        <BackToTop />
      </>
    );
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-page pb-24">
      <BrandHeader name={business.name} showTranslate={business.show_translate_button} />

      <MediaCarousel
        media={business.cover_media_urls}
        sizes="(max-width: 768px) 100vw, 448px"
        priority
        rounded={false}
      />

      <StoreMetadata business={business} />

      <CategoryNav
        categories={sections.map((s) => s.category)}
        active={activeCat}
        onSelect={setActiveCat}
      />

      <main>
        {visibleSections.map(({ category, items }) => (
          <section
            key={category.id}
            id={`category-${category.id}`}
            className="scroll-mt-32 px-4 pb-6 pt-5"
          >
            <h2 className="mb-3 text-lg font-bold">
              {category.emoji && <span className="mr-1">{category.emoji}</span>}
              {category.name}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  business={business}
                  categoryName={category.name}
                  onOpen={setActive}
                />
              ))}
            </div>
          </section>
        ))}
      </main>

      <Cart business={business} />
      <ProductModal
        product={active}
        business={business}
        categoryName={activeCategoryName}
        onClose={() => setActive(null)}
      />
      <BackToTop />
    </div>
  );
}
