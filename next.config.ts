import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tell Next.js this folder is the project root (there are other projects nearby).
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  // Basic security headers sent with every page.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
