// corpus/ -> build/chunks.json + build/bm25.json
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { root, corpusDir, walk, readDoc } from "./lib/corpus.mjs";
import { chunkDoc } from "./lib/chunk.mjs";
import { buildIndex } from "./lib/bm25.mjs";
import { quantize } from "./lib/vec.mjs";

const chunks = [];
for (const file of walk(corpusDir)) {
  const d = readDoc(file);
  if (d.error) { console.error(`${file}: ${d.error} (run npm run validate)`); process.exit(1); }
  chunks.push(...chunkDoc(d));
}
const index = buildIndex(chunks.map((c) => `${c.title} ${c.heading} ${c.tags.join(" ")} ${c.text}`));
const out = join(root, "build");
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "chunks.json"), JSON.stringify(chunks));
writeFileSync(join(out, "bm25.json"), JSON.stringify(index));
console.log(`built ${chunks.length} chunks, ${Object.keys(index.postings).length} terms -> build/`);

// Vectors from an earlier build no longer match these chunks: drop them (retrieval falls back to BM25).
if (!process.argv.includes("--embed")) for (const f of ["vectors.i8", "vectors.json"]) rmSync(join(out, f), { force: true });

// Optional: --embed also computes vectors (downloads the model on first use).
if (process.argv.includes("--embed")) {
  const { embed, MODEL, DIM } = await import("./lib/embed.mjs");
  const vecs = await embed(chunks.map((c) => `${c.title}. ${c.heading}\n${c.text}`), "passage");
  const buf = new Int8Array(chunks.length * DIM);
  vecs.forEach((v, i) => buf.set(quantize(v), i * DIM));
  writeFileSync(join(out, "vectors.i8"), buf);
  writeFileSync(join(out, "vectors.json"), JSON.stringify({ model: MODEL, dim: DIM, count: chunks.length, dtype: "int8", scale: 127 }));
  console.log(`embedded ${chunks.length} chunks (${DIM}d int8, ${(buf.length / 1024).toFixed(0)} KiB) -> build/vectors.i8`);
}
