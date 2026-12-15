import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Avenue application page stays out of search engines (it also sets a robots meta tag).
  async headers() {
    return [{ source: "/the-avenue", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  images: {
    // 75 is the default; 90 is for artwork on /the-avenue, where type has to stay crisp.
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "framerusercontent.com",
      },
      {
        protocol: "https",
        hostname: "*.framerusercontent.com",
      },
    ],
  },
};

export default nextConfig;
