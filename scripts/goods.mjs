// Photographs the 3D shop products. Start `npm run dev` first, then: node scripts/goods.mjs [port] [slug ...]
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";
const [port = "3000", ...only] = process.argv.slice(2), all = ["cabin-case", "packing-cubes", "headphones", "neck-pillow", "flask", "adapter", "esim-asia", "esim-gulf", "esim-world"];
await mkdir("public/goods", { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11"] }), p = await b.newPage({ viewport: { width: 1200, height: 1100 }, reducedMotion: "reduce" });
p.on("pageerror", (e) => console.log("PAGE", e.message)); p.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 200)));
for (const slug of only.length ? only : all) { await p.goto(`http://localhost:${port}/shop/pictures?slug=${slug}`); await p.waitForFunction(() => window.shot, null, { timeout: 20000 }); await p.waitForTimeout(700); const url = await p.evaluate(() => window.shot()); await sharp(Buffer.from(url.split(",")[1], "base64")).resize(720, 720).webp({ quality: 86 }).toFile(`public/goods/${slug}.webp`); console.log(slug); }
await b.close();
