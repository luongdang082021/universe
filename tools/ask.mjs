// Retrieval with citations: the same shape the web Q&A box (Phase 5) will show. No LLM (ADR-0002).
// Usage: node tools/ask.mjs "question" [-k 4] [--lang vi|en] [--mode bm25|vec|hybrid] [--json]
import { loadBuild } from "./lib/load-build.mjs";
import { retrieve } from "./lib/retrieve.mjs";

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return false; args.splice(i, 1); return true; };
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : d; };
const asJson = flag("--json");
const k = Number(opt("-k", 4)), lang = opt("--lang", null), mode = opt("--mode", "hybrid");
const q = args.join(" ");
if (!q) { console.error('usage: node tools/ask.mjs "question" [-k 4] [--lang vi|en] [--mode bm25|vec|hybrid] [--json]'); process.exit(2); }

const build = loadBuild();
const allowed = lang ? new Set(build.chunks.flatMap((c, i) => (c.lang === lang ? [i] : []))) : null;
const hits = await retrieve(build, q, { k, allowed, mode });
const results = hits.map(({ i, score }, n) => {
  const c = build.chunks[i];
  return { rank: n + 1, score: Number(score.toFixed(4)), chunk: c.id, doc: c.docId, title: c.title, heading: c.heading, text: c.text, source: c.source?.[0] ?? null, license: c.license };
});
if (asJson) { console.log(JSON.stringify(results, null, 1)); process.exit(0); }
for (const r of results) {
  console.log(`[${r.rank}] ${r.title}${r.heading && r.heading !== r.title ? ` > ${r.heading.split(" > ").slice(1).join(" > ")}` : ""}   (${r.chunk}, score ${r.score})`);
  console.log(`    ${r.text.replace(/\s+/g, " ").slice(0, 280)}${r.text.length > 280 ? "…" : ""}`);
}
const seen = new Set();
console.log("\nSources:");
for (const r of results) {
  if (seen.has(r.doc)) continue;
  seen.add(r.doc);
  console.log(` - ${r.doc}: ${r.source ? `${r.source.name} <${r.source.url}>` : "corpus-internal document"}${r.license ? ` [${r.license.slice(0, 60)}]` : ""}`);
}
