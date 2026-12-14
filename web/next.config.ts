import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Data fetching is dynamic by default; cache explicitly with `use cache` (ADR 0010).
  cacheComponents: true,
  partialPrefetching: true,
  // Link hrefs and router calls only accept routes that exist under app/ (ADR 0010).
  typedRoutes: true,
  // Rewrites are fixed at build time, so API_URL must be set during `next build`.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${process.env.API_URL}/:path*` },
    ];
  },
};

export default nextConfig;
