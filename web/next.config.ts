import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Rewrites are fixed at build time, so API_URL must be set during `next build`.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${process.env.API_URL}/:path*` },
    ];
  },
};

export default nextConfig;
