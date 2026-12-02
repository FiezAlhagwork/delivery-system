import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Client app only (see CLAUDE.md). Standalone output for the Docker image.
  output: "standalone",
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
