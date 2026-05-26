import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow up to 60s for the AI processing API route
  experimental: {
    serverActions: {
      bodySizeLimit: "1mb",
    },
  },
};

export default nextConfig;
