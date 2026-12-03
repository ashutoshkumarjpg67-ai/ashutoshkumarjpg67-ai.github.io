import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Instant-navigation prerender validation is disabled for this demo build:
  // the catalogue pages read URL filters and are intentionally dynamic.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
