import type { MetadataRoute } from "next";

// Web App Manifest — what makes the site installable ("Add to Home Screen").
// Next serves this at /manifest.webmanifest automatically.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "High Canna Farm",
    short_name: "High Canna",
    description: "Browse the catalog and order directly via WhatsApp.",
    start_url: "/",
    display: "standalone",
    background_color: "#f9fafb",
    theme_color: "#22c55e",
    icons: [
      // Placeholder SVG works for install in modern browsers. Before launch,
      // add real 192px + 512px PNGs (incl. a maskable one) for best results.
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
