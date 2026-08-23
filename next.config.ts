import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  async redirects() {
    return [{ source: "/study/survey", destination: "/study", permanent: false }];
  },
};

export default nextConfig;
