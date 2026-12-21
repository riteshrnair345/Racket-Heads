import type { NextConfig } from "next";

// New public design (static pages in /public/rh) is served on the main routes.
// Everything else — /register, /pay/*, /admin, /feedback/form and all /api/* — is the existing app.
const designPages: Record<string, string> = {
  "/": "/rh/index.html",
  "/gallery": "/rh/gallery.html",
  "/book": "/rh/book.html",
  "/feedback": "/rh/feedback.html",
  "/terms": "/rh/terms.html",
  "/privacy": "/rh/privacy.html",
  "/refunds": "/rh/refunds.html",
};

const nextConfig: NextConfig = {
  // the preview's saved cache kept serving old styles after globals.css changed; this only affects localhost
  experimental: { turbopackFileSystemCacheForDev: false },
  devIndicators: false, // hides the round "N" developer button (it only ever shows on localhost)
  async rewrites() {
    return {
      beforeFiles: Object.entries(designPages).map(([source, destination]) => ({ source, destination })),
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // the old itinerary page now lives on the home page ("How a session works")
      { source: "/itinerary", destination: "/#session", permanent: false },
    ];
  },
};

export default nextConfig;
