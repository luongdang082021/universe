// corpus/ -> build/chunks.json + build/bm25.json
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root, corpusDir, walk, readDoc } from "./lib/corpus.mjs";
import { chunkDoc } from "./lib/chunk.mjs";
import { buildIndex } from "./lib/bm25.mjs";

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
