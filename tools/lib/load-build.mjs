import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { root } from "./corpus.mjs";

export function loadBuild() {
  const dir = join(root, "build");
  if (!existsSync(join(dir, "chunks.json"))) {
    console.error("build/ not found: run `npm run build` first");
    process.exit(1);
  }
  const json = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
  const b = { chunks: json("chunks.json"), index: json("bm25.json"), vectors: null };
  if (existsSync(join(dir, "vectors.i8"))) {
    const meta = json("vectors.json");
    const raw = readFileSync(join(dir, "vectors.i8"));
    b.vectors = { ...meta, data: new Int8Array(raw.buffer, raw.byteOffset, raw.byteLength) };
  }
  // Node-side query embedder (loads the model lazily on first use); the browser supplies its own.
  if (b.vectors) b.embedQuery = async (q) => (await (await import("./embed.mjs")).embed([q], "query"))[0];
  return b;
}
