// Usage: node tools/query.mjs "câu hỏi" [-k 5] [--lang vi] [--type body]
import { search } from "./lib/bm25.mjs";
import { loadBuild } from "./lib/load-build.mjs";

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : def; };
const k = Number(opt("-k", 5)), lang = opt("--lang", null), type = opt("--type", null);
const q = args.join(" ");
if (!q) { console.error('usage: node tools/query.mjs "query" [-k 5] [--lang vi] [--type body]'); process.exit(2); }

const { chunks, index } = loadBuild();
const allowed = lang || type
  ? new Set(chunks.flatMap((c, i) => ((!lang || c.lang === lang) && (!type || c.type === type) ? [i] : [])))
  : null;
for (const { i, score } of search(index, q, k, allowed)) {
  const c = chunks[i];
  console.log(`${score.toFixed(2).padStart(6)}  ${c.id}  [${c.heading}]`);
  console.log(`        ${c.text.replace(/\s+/g, " ").slice(0, 160)}...`);
}
