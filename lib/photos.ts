import { base } from "./base";
import data from "./photos.json";
export type PhotoInfo = { w: number; h: number; sizes: number[]; tone: string; tiny: string; alt: string; title: string; by: string; lic: string; licUrl: string; page: string };
export const photos = data as Record<string, PhotoInfo>;
export const src = (k: string, w = 960) => { const p = photos[k]; const s = p ? p.sizes.find((x) => x >= w) ?? p.sizes[p.sizes.length - 1] : w; return `${base}/photos/${k}-${s}.webp`; };
export const srcSet = (k: string) => photos[k]?.sizes.map((s) => `${base}/photos/${k}-${s}.webp ${s}w`).join(", ");
