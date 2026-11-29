import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  output: "export",
  distDir: "site-out",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
