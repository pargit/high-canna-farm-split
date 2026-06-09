// Admin is English-only and always LTR, regardless of the storefront locale the
// visitor picked. The root LanguageProvider flips <html dir> to RTL for Hebrew;
// forcing dir/lang here overrides that inherited direction for the whole admin
// subtree (login + panel). Admin UI text is hardcoded English (no i18n t()).
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div dir="ltr" lang="en">
      {children}
    </div>
  );
}
