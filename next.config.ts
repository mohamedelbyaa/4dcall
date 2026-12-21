import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Keep cacheComponents and partialPrefetching off while we deploy to Cloudflare:
// OpenNext does not fully support them yet and every page returns 500.
// https://github.com/opennextjs/opennextjs-cloudflare/pull/1318
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
