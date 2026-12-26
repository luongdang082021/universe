// Golden-set retrieval eval: recall@k (doc level) and MRR for bm25 / vec / hybrid.
// Gate: the best-available default mode (hybrid if vectors exist) must meet `threshold`.
// Usage: node tools/eval.mjs [--verbose]
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";
import { loadBuild } from "./lib/load-build.mjs";
import { retrieve } from "./lib/retrieve.mjs";

const golden = JSON.parse(readFileSync(join(root, "eval", "golden.json"), "utf8"));
const build = loadBuild();
const k = golden.k ?? 5, verbose = process.argv.includes("--verbose");
const modes = build.vectors ? ["bm25", "vec", "hybrid"] : ["bm25"];

const results = {};
for (const mode of modes) {
  let hits = 0, rr = 0;
  for (const { q, expect } of golden.cases) {
    const docs = [];
    for (const { i } of await retrieve(build, q, { k: k * 3, mode })) {
      const d = build.chunks[i].docId;
      if (!docs.includes(d)) docs.push(d);
    }
    const top = docs.slice(0, k), rank = top.findIndex((d) => expect.includes(d));
    if (rank >= 0) { hits++; rr += 1 / (rank + 1); }
    else if (verbose || mode === modes.at(-1)) console.log(`MISS [${mode}] "${q}" expected ${expect.join("|")} got ${top.join(", ")}`);
  }
  const n = golden.cases.length;
  results[mode] = { recall: hits / n, mrr: rr / n };
  console.log(`${mode.padEnd(6)} recall@${k} = ${(hits / n).toFixed(2)} (${hits}/${n})  MRR = ${(rr / n).toFixed(2)}`);
}
const gate = results[modes.at(-1)].recall;
console.log(`gate (${modes.at(-1)}): ${gate.toFixed(2)} vs threshold ${golden.threshold}`);
if (gate < golden.threshold) process.exit(1);
