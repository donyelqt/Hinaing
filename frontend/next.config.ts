import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // The landing page used to live at /landing. It moved to / so the marketing
  // page is what the bare domain serves. This keeps external links alive.
  async redirects() {
    return [{ source: "/landing", destination: "/", permanent: true }];
  },
};

export default nextConfig;
