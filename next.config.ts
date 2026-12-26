import type { NextConfig } from "next";

const basePath = "/webbuild";

const nextConfig: NextConfig = {
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  async rewrites() {
    return [
      // source is relative to basePath; Next matches /webbuild/api-backend/*
      {
        source: "/api-backend/:path*",
        destination: "http://127.0.0.1:3000/:path*",
      },
    ];
  },
};

export default nextConfig;

