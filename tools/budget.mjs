// Static size budget for the production web build (web/dist vs web/budget.json).
// Entry JS = scripts referenced by index.html (blocks first paint); lazy JS/wasm/rag are fetched on demand.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join, basename } from "node:path";
import { root } from "./lib/corpus.mjs";

const dist = join(root, "web", "dist");
if (!existsSync(dist)) { console.error("web/dist missing: run `npm run web:build`"); process.exit(1); }
const budget = JSON.parse(readFileSync(join(root, "web", "budget.json"), "utf8"));
const files = (dir) => (existsSync(dir) ? readdirSync(dir).map((f) => join(dir, f)).filter((p) => statSync(p).isFile()) : []);
const gz = (ps) => ps.reduce((n, p) => n + gzipSync(readFileSync(p)).length, 0);
const size = (ps) => ps.reduce((n, p) => n + statSync(p).size, 0);

const html = readFileSync(join(dist, "index.html"), "utf8");
const entryNames = new Set([...html.matchAll(/(?:src|href)="[^"]*?([^/"]+\.(?:js|css))"/g)].map((m) => m[1]));
const assets = files(join(dist, "assets"));
const isEntry = (p) => entryNames.has(basename(p));
const js = assets.filter((p) => p.endsWith(".js"));
const measured = {
  entry_js_gzip_kb: gz(js.filter(isEntry)) / 1024,
  lazy_js_gzip_kb: gz(js.filter((p) => !isEntry(p))) / 1024,
  css_gzip_kb: gz(assets.filter((p) => p.endsWith(".css"))) / 1024,
  wasm_mib: size(assets.filter((p) => p.endsWith(".wasm"))) / 1048576,
  textures_mib: size(files(join(dist, "textures"))) / 1048576,
  data_kib: size(files(join(dist, "data"))) / 1024,
  rag_mib: size(files(join(dist, "rag"))) / 1048576,
};
let bad = 0;
for (const [k, limit] of Object.entries(budget).filter(([k]) => !k.startsWith("_"))) {
  const v = measured[k];
  if (v === undefined) { console.error(`unknown budget key ${k}`); bad++; continue; }
  const ok = v <= limit;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "OVER"} ${k.padEnd(18)} ${v.toFixed(1).padStart(8)} / ${limit}`);
}
process.exit(bad ? 1 : 0);
