import type { NextConfig } from "next";

// Static export: see docs/ARCHITECTURE.md §1a for the constraints this imposes.
// Cache Components / Partial Prefetching (scaffold defaults) need a server and are not used.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  basePath,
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
