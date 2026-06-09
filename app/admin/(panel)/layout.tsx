import { redirect } from "next/navigation";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AdminNav } from "@/components/admin/AdminNav";
import { SignOutButton } from "@/components/admin/SignOutButton";

// Guarded shell for all admin management pages (the /admin/login page lives
// outside this group). Middleware already redirects unauthenticated users; this
// is the defense-in-depth check and also provides the chrome.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6 text-center text-sm text-gray-600">
        Admin requires Supabase. Add credentials to <code className="mx-1">.env.local</code> — see
        SETUP-SUPABASE.md.
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-4 border-b border-gray-100 bg-white p-4 md:w-60 md:border-b-0 md:border-e">
        <div>
          <p className="px-3 text-sm font-bold">💚 High Canna Farm</p>
          <p className="px-3 text-xs text-gray-400">Admin</p>
        </div>
        <AdminNav />
        <div className="mt-auto flex flex-col gap-1 border-t border-gray-100 pt-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            <ExternalLink size={16} />
            View store
          </Link>
          <SignOutButton />
          <p className="truncate px-3 pt-1 text-xs text-gray-400">{user.email}</p>
        </div>
      </aside>
      <main className="flex-1 bg-gray-50 p-5 md:p-8">{children}</main>
    </div>
  );
}
