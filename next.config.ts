import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disabled because PRD 4.4 requires per-request nonce-based CSP,
  // which is incompatible with Partial Prerendering (cacheComponents / partialPrefetching).
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
