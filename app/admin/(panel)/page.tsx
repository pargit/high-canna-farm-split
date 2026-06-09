import Link from "next/link";
import { Package, Tags, Star, Settings } from "lucide-react";
import { getAdminCategories, getAdminProducts, getPendingReviews } from "@/lib/admin/data";

export default async function AdminOverview() {
  const [categories, products, pending] = await Promise.all([
    getAdminCategories(),
    getAdminProducts(),
    getPendingReviews(),
  ]);

  const stats = [
    { label: "Products", value: products.length, href: "/admin/products", icon: Package },
    { label: "Categories", value: categories.length, href: "/admin/categories", icon: Tags },
    { label: "Pending reviews", value: pending.length, href: "/admin/reviews", icon: Star },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Overview</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 transition hover:ring-interactive-blue"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-interactive-blue">
              <Icon size={22} />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </Link>
        ))}
      </div>

      <Link
        href="/admin/settings"
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-interactive-blue"
      >
        <Settings size={16} />
        Edit store settings
      </Link>
    </div>
  );
}
