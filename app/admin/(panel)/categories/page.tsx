import { getAdminBusiness, getAdminCategories } from "@/lib/admin/data";
import { CategoryManager } from "@/components/admin/CategoryManager";

export default async function CategoriesPage() {
  const [business, categories] = await Promise.all([getAdminBusiness(), getAdminCategories()]);
  if (!business) return <p className="text-sm text-gray-600">No business row found.</p>;
  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 text-2xl font-bold">Categories</h1>
      <p className="mb-6 text-sm text-gray-500">Drag to reorder how they appear on the storefront.</p>
      <CategoryManager businessId={business.id} categories={categories} />
    </div>
  );
}
