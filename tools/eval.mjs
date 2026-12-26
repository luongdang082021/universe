// Golden-set retrieval eval: recall@k (doc level) and MRR. Exits 1 below threshold.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";
import { search } from "./lib/bm25.mjs";
import { loadBuild } from "./lib/load-build.mjs";

const golden = JSON.parse(readFileSync(join(root, "eval", "golden.json"), "utf8"));
const { chunks, index } = loadBuild();
const k = golden.k ?? 5;
let hits = 0, rr = 0;
for (const { q, expect } of golden.cases) {
  const docs = [];
  for (const { i } of search(index, q, k * 3)) if (!docs.includes(chunks[i].docId)) docs.push(chunks[i].docId);
  const top = docs.slice(0, k);
  const rank = top.findIndex((d) => expect.includes(d));
  if (rank >= 0) { hits++; rr += 1 / (rank + 1); } else console.log(`MISS  "${q}" expected ${expect.join("|")} got ${top.join(", ")}`);
}
const n = golden.cases.length, recall = hits / n;
console.log(`recall@${k} = ${recall.toFixed(2)} (${hits}/${n}), MRR = ${(rr / n).toFixed(2)}, threshold ${golden.threshold}`);
if (recall < golden.threshold) process.exit(1);
