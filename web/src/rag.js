// Browser RAG client. Retrieval code is shared with the Node tools (tools/lib), so what the
// golden-set eval measures is what the page runs. No LLM: results are corpus passages with sources.
import { retrieve } from "../../tools/lib/retrieve.mjs";

const CONTENT_TYPES = new Set(["body", "concept", "mission"]);

// Fetch the static artefacts written by `npm run export-rag`. Returns null if the page was built without them.
export async function loadRag(base, fetchFn = fetch) {
  const mres = await fetchFn(`${base}rag/manifest.json`);
  if (!mres.ok) return null;
  const manifest = await mres.json();
  const get = async (name) => {
    const r = await fetchFn(`${base}rag/${name}`);
    if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
    return r;
  };
  const [chunks, index] = await Promise.all([get("chunks.json").then((r) => r.json()), get("bm25.json").then((r) => r.json())]);
  const rag = { manifest, chunks, index, vectors: null, embedQuery: null, semantic: false };
  if (manifest.vectors) rag.vectorsFile = async () => new Int8Array(await (await get("vectors.i8")).arrayBuffer());
  return rag;
}

// Opt-in semantic search: downloads the embedding model (~118 MB, cached by the browser) and the vectors.
// onProgress receives a 0..1 fraction (best effort).
export async function enableSemantic(rag, onProgress = () => {}) {
  if (!rag.manifest.vectors) throw new Error("this build has no vectors");
  const { pipeline, env } = await import("@huggingface/transformers");
  env.allowLocalModels = false;
  // Serve the ONNX runtime from our own origin instead of a third-party CDN (privacy). Dynamic ?url imports are Vite-only, so they stay out of module load (Node tests).
  const [{ default: ortMjs }, { default: ortWasm }] = await Promise.all([
    import("../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.mjs?url"),
    import("../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.wasm?url"),
  ]);
  env.backends.onnx.wasm.wasmPaths = { mjs: new URL(ortMjs, document.baseURI).href, wasm: new URL(ortWasm, document.baseURI).href };
  const files = new Map();
  const extractor = await pipeline("feature-extraction", rag.manifest.model, {
    dtype: rag.manifest.dtype === "int8" ? "q8" : "fp32",
    progress_callback: (p) => {
      if (p.status === "progress" && p.file) {
        files.set(p.file, p.progress / 100);
        let sum = 0; for (const v of files.values()) sum += v;
        onProgress(Math.min(1, sum / Math.max(files.size, 1)));
      }
    },
  });
  const data = await rag.vectorsFile();
  if (data.length !== rag.chunks.length * rag.manifest.dim) throw new Error("vectors do not match chunks");
  rag.vectors = { dim: rag.manifest.dim, data };
  rag.embedQuery = async (text) => Float32Array.from((await extractor(`${rag.manifest.queryPrefix}${text}`, { pooling: "mean", normalize: true })).data);
  rag.semantic = true;
  onProgress(1);
}

// -> [{ chunk, score }], at most `perDoc` passages per document, `k` in total.
export async function ask(rag, text, { k = 5, lang = null, includeProject = false, perDoc = 2 } = {}) {
  const allowed = new Set();
  rag.chunks.forEach((c, i) => {
    if ((!lang || c.lang === lang) && (includeProject || CONTENT_TYPES.has(c.type))) allowed.add(i);
  });
  const hits = await retrieve(rag, text, { k: k * 4, allowed });
  const perDocCount = new Map(), out = [];
  for (const { i, score } of hits) {
    const c = rag.chunks[i];
    const n = perDocCount.get(c.docId) ?? 0;
    if (n >= perDoc) continue;
    perDocCount.set(c.docId, n + 1);
    out.push({ chunk: c, score });
    if (out.length === k) break;
  }
  return out;
}

// body.mars | body.mars.about | body.halley-comet.orbit -> "mars"; anything else -> null
export function bodySlug(docId) {
  const m = docId.match(/^body\.(.+?)(?:\.(?:about|orbit|sample))?$/);
  return m ? m[1] : null;
}

// Short narrative description for a body from its Wikipedia-derived document, or null.
export function describe(rag, slug, lang, maxChars = 520) {
  const wiki = (docId) => rag.chunks.find((c) => c.docId === docId && c.lang === lang && /^Wikipedia/.test(c.source?.[0]?.name ?? ""));
  const c = wiki(`body.${slug}.about`) ?? wiki(`body.${slug}`);
  if (!c) return null;
  const text = c.text.replace(/\s*---\s*(Nguồn|Source)\s*:[\s\S]*$/i, "").replace(/\s+/g, " ").trim();
  let cut = text.slice(0, maxChars);
  if (text.length > maxChars) cut = cut.replace(/[^.!?]*$/, "").trim() || cut;
  return { text: cut + (cut.length < text.length ? " …" : ""), source: c.source[0], license: c.license, docId: c.docId };
}
