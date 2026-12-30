import type { NextConfig } from "next";

const config: NextConfig = {
  // Photos are already sized and compressed by scripts/photos.mjs.
  images: { unoptimized: true },
  devIndicators: false,
};
export default config;
