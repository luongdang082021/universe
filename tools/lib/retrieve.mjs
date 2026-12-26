// Hybrid retrieval: BM25 + vector cosine fused with RRF. Falls back to BM25 only.
// Pure JS and environment-agnostic: the Node tools and the browser app share this code.
// `build` = { chunks, index, vectors: { dim, data: Int8Array } | null, embedQuery?: async (text) => Float32Array }
import { search } from "./bm25.mjs";
import { vecSearch, rrf } from "./vec.mjs";

// mode: "bm25" | "vec" | "hybrid" (default: hybrid when vectors and an embedder exist, else bm25)
export async function retrieve(build, query, { k = 5, allowed = null, mode = "hybrid" } = {}) {
  const canVec = Boolean(build.vectors && build.embedQuery);
  if (mode !== "bm25" && !canVec && mode === "vec") throw new Error("vector search needs build.vectors and build.embedQuery");
  const useVec = canVec && mode !== "bm25";
  const useBm25 = mode !== "vec";
  const pool = k * 4;
  const lists = [];
  if (useBm25) lists.push(search(build.index, query, pool, allowed));
  if (useVec) {
    const q = await build.embedQuery(query);
    lists.push(vecSearch(build.vectors.data, build.vectors.dim, q, pool, allowed));
  }
  return lists.length === 1 ? lists[0].slice(0, k) : rrf(lists, k);
}
