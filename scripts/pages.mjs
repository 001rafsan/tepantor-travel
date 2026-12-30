// Writes the whole site out as plain files into the folder "out", ready for GitHub Pages: node scripts/pages.mjs
// It uses the .next folder, so stop "npm run dev" first. OWNER and REPO can be given if the site moves to another address.
import { spawnSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
const owner = process.env.OWNER ?? "001rafsan", repo = process.env.REPO ?? "tepantor-travel", ts = fs.readFileSync("tsconfig.json");
fs.rmSync("out", { recursive: true, force: true });
const r = spawnSync("node", ["node_modules/next/dist/bin/next", "build"], { stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_BASE: "/" + repo, NEXT_PUBLIC_SITE: `https://${owner}.github.io/${repo}` } });
fs.writeFileSync("tsconfig.json", ts);
if (r.status) process.exit(r.status);
fs.rmSync("out/shop/pictures", { recursive: true, force: true }); // only used while developing
fs.writeFileSync("out/.nojekyll", "");
const n = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? n(path.join(d, e.name)) : e.name === "index.html" ? 1 : 0), 0); console.log(n("out"), "pages in out");
