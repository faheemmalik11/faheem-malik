import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  poweredByHeader: false,
  async headers() {
    // No page is meant to be framed, the embedded Studio included. A full CSP is left out:
    // it would need hashes for the inline theme and JSON-LD scripts.
    return [
      {
        source: '/:path*',
        headers: [
          // Sent here because the zone's HSTS setting does not reach this Worker's responses.
          { key: 'Strict-Transport-Security', value: 'max-age=15552000; includeSubDomains' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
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
