// corpus/ -> build/chunks.json + build/bm25.json
import { mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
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
  // Cache by sha1(model + text): unchanged chunks are never re-embedded (rebuilds take seconds, not minutes).
  const cachePath = join(out, "embed-cache.json");
  const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, "utf8")) : {};
  const texts = chunks.map((c) => `${c.title}. ${c.heading}\n${c.text}`);
  const keys = texts.map((t) => createHash("sha1").update(`${MODEL}\n${t}`).digest("hex"));
  const missing = [...new Set(keys.filter((k) => !cache[k]))];
  if (missing.length) {
    const byKey = new Map(keys.map((k, i) => [k, texts[i]]));
    const vecs = await embed(missing.map((k) => byKey.get(k)), "passage");
    missing.forEach((k, i) => { cache[k] = Buffer.from(quantize(vecs[i]).buffer).toString("base64"); });
    const live = new Set(keys); // prune entries no chunk uses anymore
    for (const k of Object.keys(cache)) if (!live.has(k)) delete cache[k];
    writeFileSync(cachePath, JSON.stringify(cache));
  }
  console.log(`embeddings: ${keys.length - missing.length} cached, ${missing.length} computed`);
  const buf = new Int8Array(chunks.length * DIM);
  keys.forEach((k, i) => { const v = Buffer.from(cache[k], "base64"); buf.set(new Int8Array(v.buffer, v.byteOffset, DIM), i * DIM); });
  writeFileSync(join(out, "vectors.i8"), buf);
  writeFileSync(join(out, "vectors.json"), JSON.stringify({ model: MODEL, dim: DIM, count: chunks.length, dtype: "int8", scale: 127 }));
  console.log(`embedded ${chunks.length} chunks (${DIM}d int8, ${(buf.length / 1024).toFixed(0)} KiB) -> build/vectors.i8`);
}
