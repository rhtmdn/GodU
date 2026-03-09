import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
const repoName = "GodU";

const nextConfig: NextConfig = {
  // Enable static export for GitHub Pages
  output: "export",

  // GitHub Pages serves from /repo-name/ subpath
  basePath: isProd ? `/${repoName}` : "",
  assetPrefix: isProd ? `/${repoName}/` : "",

  // No image optimization in static export
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
