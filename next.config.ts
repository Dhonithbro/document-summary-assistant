import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse pulls in Node-only internals (fs, pdf.js worker plumbing) that
  // don't need to go through the bundler - keep it as a native require in
  // the API route runtime instead.
  serverExternalPackages: ["pdf-parse"],
};

export default nextConfig;
