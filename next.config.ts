import type { NextConfig } from "next";

/** Set by scripts/pages.mjs: the folder on GitHub Pages. The site is then written out as plain files. */
const base = process.env.NEXT_PUBLIC_BASE;
const config: NextConfig = {
  // Photos are already sized and compressed by scripts/photos.mjs.
  images: { unoptimized: true },
  devIndicators: false,
  // Only a few workers for the plain-file build, so it also fits on a computer with little free memory.
  ...(base ? { output: "export" as const, basePath: base, trailingSlash: true, experimental: { cpus: 3 } } : {}),
};
export default config;
