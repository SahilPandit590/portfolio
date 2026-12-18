import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  // Apply the reel's indexing rules to its pages and public artwork.
  headers() {
    return [{
      source: "/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }];
  },
  redirects() {
    return [{ source: "/portfolio", destination: "/", permanent: true }];
  },
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default config;


