// Fetches the photos listed in scripts/photos.list.json from Wikimedia Commons, makes WebP sizes,
// and writes lib/photos.json with alt text and credits. Already finished photos are skipped.
// Run: node scripts/photos.mjs [key ...]
import fs from "fs";
import sharp from "sharp";
const list = JSON.parse(fs.readFileSync("scripts/photos.list.json", "utf8")), out = "lib/photos.json";
const db = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : {}, UA = { "User-Agent": "photo-fetch/1.0 (script)" };
const strip = (s) => (s || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const get = async (u) => { for (let k = 0; k < 6; k++) { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(20000) }); if (r.ok) return r; } catch {} await new Promise((r) => setTimeout(r, 4000 * (k + 1))); } throw new Error("no answer: " + u.slice(0, 90)); };
const only = process.argv.slice(2), jobs = Object.entries(list).filter(([k]) => (only.length ? only.includes(k) : !db[k]));
await Promise.all([1].map(async () => {
  while (jobs.length) {
    const [key, it] = jobs.shift();
    try {
      const j = await (await get("https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({ action: "query", format: "json", titles: "File:" + it.file, prop: "imageinfo", iiprop: "url|size|extmetadata", iiextmetadatafilter: "LicenseShortName|LicenseUrl|Artist", iiurlwidth: String(it.wide ? 3840 : 1920) }))).json();
      const i = Object.values(j.query.pages)[0].imageinfo[0], m = i.extmetadata;
      const raw = Buffer.from(await (await get(i.thumburl)).arrayBuffer());
      const meta = await sharp(raw).metadata();
      let img = sharp(raw).rotate();
      if (it.crop) { const [x, y, w, h] = it.crop; img = img.extract({ left: Math.round(x * meta.width), top: Math.round(y * meta.height), width: Math.round(w * meta.width), height: Math.round(h * meta.height) }); }
      const buf = await img.toBuffer(), { width: W, height: H } = await sharp(buf).metadata();
      const sizes = [...new Set([480, 960, 1600, ...(it.wide ? [2560] : [])].map((s) => Math.min(s, W)))];
      for (const s of sizes) await sharp(buf).resize(s).modulate({ saturation: it.sat ?? 1, brightness: it.bright ?? 1 }).webp({ quality: s > 1200 ? 74 : 78, effort: 5 }).toFile(`public/photos/${key}-${s}.webp`);
      const { dominant: d } = await sharp(buf).resize(80).stats(), tiny = await sharp(buf).resize(20).webp({ quality: 40 }).toBuffer();
      db[key] = { w: W, h: H, sizes, tone: "#" + [d.r, d.g, d.b].map((v) => v.toString(16).padStart(2, "0")).join(""), tiny: "data:image/webp;base64," + tiny.toString("base64"), alt: it.alt, title: it.file.replace(/\.\w+$/, ""), by: strip(m.Artist?.value).slice(0, 80) || "Unknown", lic: m.LicenseShortName.value, licUrl: m.LicenseUrl?.value ?? "", page: i.descriptionurl };
      fs.writeFileSync(out, JSON.stringify(db, null, 1)); console.log(key, W + "x" + H, db[key].lic, "|", db[key].by);
    } catch (e) { console.log("FAILED", key, e.message); }
  }
}));
