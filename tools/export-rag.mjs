// build/ -> web/public/rag/ : the static artefacts the browser RAG (Phase 5) will load.
//   manifest.json (model, dim, counts, sha1 of each file)  chunks.json  bm25.json  vectors.i8
// Vectors are optional: without them the site offers keyword (BM25) search only.
// Usage: node tools/export-rag.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";

const src = join(root, "build"), dst = join(root, "web", "public", "rag");
for (const f of ["chunks.json", "bm25.json"])
  if (!existsSync(join(src, f))) { console.error(`build/${f} missing: run \`npm run build\` first`); process.exit(1); }
const hasVectors = existsSync(join(src, "vectors.i8")) && existsSync(join(src, "vectors.json"));
mkdirSync(dst, { recursive: true });

const chunks = JSON.parse(readFileSync(join(src, "chunks.json"), "utf8"));
const vec = hasVectors ? JSON.parse(readFileSync(join(src, "vectors.json"), "utf8")) : null;
if (vec && vec.count !== chunks.length) { console.error(`vectors (${vec.count}) do not match chunks (${chunks.length}): rebuild with --embed`); process.exit(1); }

const files = {};
const put = (name, data) => {
  writeFileSync(join(dst, name), data);
  files[name] = { bytes: statSync(join(dst, name)).size, sha1: createHash("sha1").update(data).digest("hex") };
};
put("chunks.json", JSON.stringify(chunks));
put("bm25.json", readFileSync(join(src, "bm25.json")));
if (hasVectors) put("vectors.i8", readFileSync(join(src, "vectors.i8")));
else rmSync(join(dst, "vectors.i8"), { force: true }); // never leave vectors that do not match the chunks
const modelFile = vec && join(root, "node_modules", "@huggingface", "transformers", ".cache", vec.model, "onnx", "model_quantized.onnx");
const modelDownloadMB = modelFile && existsSync(modelFile) ? Math.round(statSync(modelFile).size / 1048576) : null;
writeFileSync(join(dst, "manifest.json"), JSON.stringify({
  modelDownloadMB,
  vectors: hasVectors, model: vec?.model ?? null, dim: vec?.dim ?? null, dtype: vec?.dtype ?? null, scale: vec?.scale ?? null, chunks: chunks.length,
  docs: new Set(chunks.map((c) => c.docId)).size, queryPrefix: "query: ", files,
}, null, 1) + "\n");
const mb = (n) => (n / 1048576).toFixed(2);
console.log(`exported ${chunks.length} chunks -> web/public/rag/ (${Object.entries(files).map(([k, v]) => `${k} ${mb(v.bytes)} MB`).join(", ")})`);
