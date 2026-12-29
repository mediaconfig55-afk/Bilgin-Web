// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Vercel, derleme sırasında projenin kalıcı adresini ortam değişkeniyle veriyor. Özel alan
// adı bağlandığında canonical, site haritası ve Open Graph adresleri kendiliğinden ona geçer.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE_URL =
  process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "https://bilgin.vercel.app");

export default defineConfig({
  site: SITE_URL,
  trailingSlash: "always",
  compressHTML: true,
  build: {
    format: "directory",
    // CSS küçük (~20 KB); sayfaya gömmek, ilk açılıştaki engelleyici isteği kaldırıyor.
    inlineStylesheets: "always",
  },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: "hover",
  },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith("/404/"),
    }),
  ],
  // Yazı tipleri derleme sırasında indirilip site ile birlikte sunuluyor;
  // ziyaretçinin tarayıcısı Google'a istek atmıyor.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Funnel Display",
      cssVariable: "--font-funnel",
      fallbacks: ["Arial", "sans-serif"],
      weights: [500, 600, 700],
      styles: ["normal"],
      subsets: ["latin", "latin-ext"],
      display: "swap",
    },
    {
      provider: fontProviders.google(),
      name: "Instrument Sans",
      cssVariable: "--font-instrument",
      fallbacks: ["Arial", "sans-serif"],
      weights: [400, 500, 600],
      styles: ["normal"],
      subsets: ["latin", "latin-ext"],
      display: "swap",
    },
  ],
});
