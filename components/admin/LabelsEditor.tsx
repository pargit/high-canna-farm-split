"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { resetUiString, upsertUiString } from "@/lib/admin/actions";

type Defaults = Record<"en" | "he" | "th", Record<string, string>>;
type Override = { en: string; he: string; th: string };

export function LabelsEditor({
  keys,
  defaults,
  overrides,
}: {
  keys: string[];
  defaults: Defaults;
  overrides: Record<string, Override>;
}) {
  const [filter, setFilter] = useState("");
  const visible = keys.filter((k) => {
    if (!filter.trim()) return true;
    const q = filter.toLowerCase();
    return (
      k.toLowerCase().includes(q) ||
      defaults.en[k]?.toLowerCase().includes(q) ||
      defaults.he[k]?.includes(filter) ||
      defaults.th[k]?.includes(filter)
    );
  });

  return (
    <div>
      <input
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Search labels…"
        className="mb-4 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-interactive-blue"
      />
      <div className="flex flex-col gap-2">
        {visible.map((key) => (
          <LabelRow
            key={key}
            labelKey={key}
            defaults={{ en: defaults.en[key], he: defaults.he[key], th: defaults.th[key] }}
            override={overrides[key]}
          />
        ))}
      </div>
    </div>
  );
}

function LabelRow({
  labelKey,
  defaults,
  override,
}: {
  labelKey: string;
  defaults: Override;
  override?: Override;
}) {
  const router = useRouter();
  const [en, setEn] = useState(override?.en ?? "");
  const [he, setHe] = useState(override?.he ?? "");
  const [th, setTh] = useState(override?.th ?? "");
  const [busy, setBusy] = useState(false);
  const isOverridden = Boolean(override);

  const save = async () => {
    setBusy(true);
    // Blank field → fall back to the built-in default so the UI never goes empty.
    const res = await upsertUiString(
      labelKey,
      en.trim() || defaults.en,
      he.trim() || defaults.he,
      th.trim() || defaults.th,
    );
    setBusy(false);
    if (res.error) toast.error(res.error);
    else {
      toast.success(`Saved "${labelKey}".`);
      router.refresh();
    }
  };

  const reset = async () => {
    setBusy(true);
    const res = await resetUiString(labelKey);
    setBusy(false);
    if (res.error) toast.error(res.error);
    else {
      setEn("");
      setHe("");
      setTh("");
      toast.success("Reset to default.");
      router.refresh();
    }
  };

  const cell = "w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm outline-none focus:border-interactive-blue";

  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-100">
      <div className="mb-2 flex items-center gap-2">
        <code className="text-xs text-gray-400">{labelKey}</code>
        {isOverridden && (
          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-interactive-blue">
            customized
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] text-gray-400">EN</span>
          <input className={cell} value={en} onChange={(e) => setEn(e.target.value)} placeholder={defaults.en} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] text-gray-400">HE</span>
          <input className={cell} dir="rtl" value={he} onChange={(e) => setHe(e.target.value)} placeholder={defaults.he} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] text-gray-400">TH</span>
          <input className={cell} value={th} onChange={(e) => setTh(e.target.value)} placeholder={defaults.th} />
        </label>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="flex items-center gap-1.5 rounded-lg bg-interactive-blue px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy && <Loader2 size={14} className="animate-spin" />}
          Save
        </button>
        {isOverridden && (
          <button
            type="button"
            onClick={reset}
            disabled={busy}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
