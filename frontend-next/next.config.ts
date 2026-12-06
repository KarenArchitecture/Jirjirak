import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // Keep metadata in initial HTML, including for clients that do not execute JavaScript.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
  async rewrites() {
    // Only public project uploads; never proxy private admin endpoints.
    return [{ source: "/uploads/projects/:path*", destination: `${process.env.API_INTERNAL_URL ?? "http://api:8080"}/uploads/projects/:path*` }];
  },
  // This is an isolated migration preview, not a public launch.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};
export default config;
