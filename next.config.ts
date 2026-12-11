import type { NextConfig } from "next";

/*
 * Three languages: English at the root, Spanish under "/es", German under "/de". Pages live in app/[lang].
 * English URLs (everything but /api) are rewritten to "/en/..." internally (after real files and metadata routes
 * such as /icon.png and /sitemap.xml have had their chance), and a direct "/en/..." address
 * redirects to the unprefixed one. These are config rewrites rather than a proxy because
 * behind nginx a proxy rewrite is mistaken for an external request.
 */
const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      { source: "/slideshow/pitch", destination: "/slideshow/elara-introduction", permanent: true },
      { source: "/:lang(es|de)/slideshow/pitch", destination: "/:lang/slideshow/elara-introduction", permanent: true },
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        { source: "/", destination: "/en" },
        { source: "/:path((?!(?:es|de|api)(?:/|$)).+)", destination: "/en/:path" },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
