import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async redirects() {
    // The blog index moved from /writing. Post URLs (/posts/[slug]) did not change.
    return [{ source: '/writing', destination: '/blog', permanent: true }];
  },
  images: {
    // Sanity-hosted media, served through the image URL builder in sanity/lib/image.ts.
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
};

export default nextConfig;
