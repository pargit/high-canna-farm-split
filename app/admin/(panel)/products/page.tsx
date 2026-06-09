import { getAdminCategories, getAdminProducts } from "@/lib/admin/data";
import { ProductManager } from "@/components/admin/ProductManager";

export default async function ProductsPage() {
  const [categories, products] = await Promise.all([getAdminCategories(), getAdminProducts()]);
  return (
    <div className="max-w-3xl">
      <h1 className="mb-1 text-2xl font-bold">Products</h1>
      <p className="mb-6 text-sm text-gray-500">
        Hidden products stay editable here but never show on the storefront.
      </p>
      {categories.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-sm text-gray-500 ring-1 ring-gray-100">
          Add a category first, then you can create products.
        </p>
      ) : (
        <ProductManager categories={categories} products={products} />
      )}
    </div>
  );
}
