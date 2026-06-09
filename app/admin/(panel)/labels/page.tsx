import { getUiStringRows } from "@/lib/admin/data";
import { DEFAULT_STRINGS, STRING_KEYS } from "@/lib/i18n/translations";
import { LabelsEditor } from "@/components/admin/LabelsEditor";

export default async function LabelsPage() {
  const rows = await getUiStringRows();
  const overrides: Record<string, { en: string; he: string; th: string }> = {};
  for (const r of rows) overrides[r.key] = { en: r.en ?? "", he: r.he ?? "", th: r.th ?? "" };

  return (
    <div className="max-w-3xl">
      <h1 className="mb-1 text-2xl font-bold">UI labels</h1>
      <p className="mb-6 text-sm text-gray-500">
        Customize the interface wording per language. Leave a field blank to keep the built-in default
        (shown as the placeholder).
      </p>
      <LabelsEditor keys={STRING_KEYS} defaults={DEFAULT_STRINGS} overrides={overrides} />
    </div>
  );
}
