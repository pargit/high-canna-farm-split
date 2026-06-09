import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const isDev = process.env.NODE_ENV === "development";

// Serwist compiles the service worker (app/sw.ts -> public/sw.js) through
// webpack. Next 16 uses Turbopack by default, so we only apply Serwist for
// production builds (run via `npm run build`, which passes --webpack). In dev
// the SW stays off: the server runs on fast Turbopack and you avoid fighting a
// stale cached service worker while iterating.
const nextConfig: NextConfig = {
  // Next 16 blocks cross-origin requests to /_next/* dev assets by default. When
  // testing on a real phone over the LAN (the dev "Network URL", e.g.
  // http://192.168.x.x:3000), that block stops the client JS bundle from
  // loading, so the page renders from server HTML (scrolls) but never hydrates
  // (no taps/swipe). Whitelist private-LAN hosts so on-device testing works.
  // Dev-only; production (Vercel, same-origin HTTPS) is unaffected.
  allowedDevOrigins: ["192.168.11.2", "192.168.*.*", "10.*.*.*", "172.16.*.*"],
  images: {
    remotePatterns: [
      // Product/cover/review media is served from Supabase Storage.
      { protocol: "https", hostname: "**.supabase.co" },
      // TODO: remove once seed data is replaced — placeholder images only.
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
};

// Only invoke Serwist for production builds — calling it in dev would emit a
// Turbopack-incompatibility warning we don't care about (the SW is off in dev).
export default isDev
  ? nextConfig
  : withSerwistInit({ swSrc: "app/sw.ts", swDest: "public/sw.js" })(nextConfig);
