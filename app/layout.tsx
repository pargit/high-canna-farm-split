import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { LanguageProvider } from "@/lib/i18n/context";
import { getUiOverrides } from "@/lib/i18n/server";
import "./globals.css";
import "./cartoon.css";
import "./luxury.css";

export const metadata: Metadata = {
  title: "High Canna Farm",
  description: "Browse the catalog and order directly via WhatsApp.",
  // Lets iOS treat the installed PWA as a standalone app.
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "High Canna Farm",
  },
};

export const viewport: Viewport = {
  themeColor: "#22c55e",
  width: "device-width",
  initialScale: 1,
  // Mobile-first ordering UI — prevent accidental pinch-zoom mis-taps.
  maximumScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const overrides = await getUiOverrides();
  return (
    <html lang="en">
      <body className="min-h-dvh bg-page text-gray-900 antialiased">
        <LanguageProvider overrides={overrides}>
          {children}
          <Toaster position="top-center" richColors />
        </LanguageProvider>
      </body>
    </html>
  );
}
