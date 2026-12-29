import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

const HOME_PATHS = new Set([
  "https://www.fisioterapiaosteopatia.cat/",
  "https://www.fisioterapiaosteopatia.cat/es/",
  "https://www.fisioterapiaosteopatia.cat/en/",
  "https://www.fisioterapiaosteopatia.cat/fr/",
]);

export default defineConfig({
  site: "https://www.fisioterapiaosteopatia.cat",
  trailingSlash: "always",
  build: {
    inlineStylesheets: "always",
  },
  i18n: {
    defaultLocale: "ca",
    locales: ["ca", "es", "en", "fr"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        !page.includes("/admin/") &&
        !page.includes("/portal/"),
      serialize(item) {
        const lastmod = new Date().toISOString();
        if (HOME_PATHS.has(item.url)) {
          return { ...item, lastmod, changefreq: "weekly", priority: 1.0 };
        }
        if (item.url.includes("/terapies/")) {
          return { ...item, lastmod, changefreq: "weekly", priority: 0.9 };
        }
        return { ...item, lastmod, changefreq: "monthly", priority: 0.6 };
      },
      i18n: {
        defaultLocale: "ca",
        locales: {
          ca: "ca-ES",
          es: "es-ES",
          en: "en-US",
          fr: "fr-FR",
        },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-dom/client",
        "@supabase/supabase-js",
        "date-fns",
        "date-fns/locale",
        "lucide-react",
        "vaul",
        "@dnd-kit/core",
        "@dnd-kit/utilities",
        "@radix-ui/react-avatar",
        "@radix-ui/react-checkbox",
        "@radix-ui/react-dialog",
        "@radix-ui/react-dropdown-menu",
        "@radix-ui/react-label",
        "@radix-ui/react-popover",
        "@radix-ui/react-radio-group",
        "@radix-ui/react-scroll-area",
        "@radix-ui/react-select",
        "@radix-ui/react-separator",
        "@radix-ui/react-slot",
        "@radix-ui/react-tooltip",
      ],
    },
  },
});
