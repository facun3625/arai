import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  experimental: {},
  images: {
    domains: ['lh3.googleusercontent.com'],
    unoptimized: true,
  },
  // The store lives on app.yerbamatearai.com.ar. While the root domain and www still reach
  // this server, send them there keeping the path (old links, emails already sent).
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(www\\.)?yerbamatearai\\.com\\.ar" }],
        destination: "https://app.yerbamatearai.com.ar/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
