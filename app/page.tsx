import { getBusiness, getCategories, getProducts } from "@/lib/data";
import { Catalog } from "@/components/Catalog";

// Server component: fetches catalog data (mock today, Supabase later) and hands
// it to the client storefront. Customer-facing filtering (hidden products,
// approved-only reviews) is applied in lib/data.ts.
export default async function Home() {
  const [business, categories, products] = await Promise.all([
    getBusiness(),
    getCategories(),
    getProducts(),
  ]);

  return <Catalog business={business} categories={categories} products={products} />;
}
