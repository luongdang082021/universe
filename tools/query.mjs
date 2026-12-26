// Usage: node tools/query.mjs "câu hỏi" [-k 5] [--lang vi] [--type body] [--mode bm25|vec|hybrid]
import { loadBuild } from "./lib/load-build.mjs";
import { retrieve } from "./lib/retrieve.mjs";

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : def; };
const k = Number(opt("-k", 5)), lang = opt("--lang", null), type = opt("--type", null), mode = opt("--mode", "hybrid");
const q = args.join(" ");
if (!q) { console.error('usage: node tools/query.mjs "query" [-k 5] [--lang vi] [--type body] [--mode bm25|vec|hybrid]'); process.exit(2); }

const build = loadBuild();
const allowed = lang || type
  ? new Set(build.chunks.flatMap((c, i) => ((!lang || c.lang === lang) && (!type || c.type === type) ? [i] : [])))
  : null;
for (const { i, score } of await retrieve(build, q, { k, allowed, mode })) {
  const c = build.chunks[i];
  console.log(`${score.toFixed(3).padStart(7)}  ${c.id}  [${c.heading}]`);
  console.log(`         ${c.text.replace(/\s+/g, " ").slice(0, 150)}...`);
}
