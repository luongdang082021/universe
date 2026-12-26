// Static size budget for the production web build (web/dist vs web/budget.json).
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";

const dist = join(root, "web", "dist");
if (!existsSync(dist)) { console.error("web/dist missing: run `npm run web:build`"); process.exit(1); }
const budget = JSON.parse(readFileSync(join(root, "web", "budget.json"), "utf8"));
const files = (dir) => (existsSync(dir) ? readdirSync(dir).map((f) => join(dir, f)).filter((p) => statSync(p).isFile()) : []);
const gz = (ps) => ps.reduce((n, p) => n + gzipSync(readFileSync(p)).length, 0);
const size = (ps) => ps.reduce((n, p) => n + statSync(p).size, 0);

const assets = files(join(dist, "assets"));
const measured = {
  js_gzip_kb: gz(assets.filter((p) => p.endsWith(".js"))) / 1024,
  css_gzip_kb: gz(assets.filter((p) => p.endsWith(".css"))) / 1024,
  textures_mib: size(files(join(dist, "textures"))) / 1048576,
  data_kib: size(files(join(dist, "data"))) / 1024,
};
let bad = 0;
for (const [k, limit] of Object.entries(budget).filter(([k]) => !k.startsWith("_"))) {
  const v = measured[k], ok = v <= limit;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "OVER"} ${k.padEnd(14)} ${v.toFixed(1).padStart(8)} / ${limit}`);
}
if (existsSync(join(dist, "rag"))) console.log(`note: dist/rag (${(size(files(join(dist, "rag"))) / 1048576).toFixed(1)} MiB) is not loaded by the page yet (Phase 5); delete web/public/rag before deploying`);
process.exit(bad ? 1 : 0);
