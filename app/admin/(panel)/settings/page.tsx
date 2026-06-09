import { getAdminBusiness } from "@/lib/admin/data";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function SettingsPage() {
  const business = await getAdminBusiness();
  if (!business) {
    return <p className="text-sm text-gray-600">No business row found. Run the seed SQL or create one.</p>;
  }
  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Store settings</h1>
      <SettingsForm business={business} />
    </div>
  );
}
