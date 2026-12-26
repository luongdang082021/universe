// Hybrid retrieval: BM25 + vector cosine fused with RRF. Falls back to BM25 only.
import { search } from "./bm25.mjs";
import { vecSearch, rrf } from "./vec.mjs";

// mode: "bm25" | "vec" | "hybrid" (default: hybrid if vectors exist)
export async function retrieve(build, query, { k = 5, allowed = null, mode = "hybrid" } = {}) {
  const useVec = build.vectors && mode !== "bm25";
  const useBm25 = mode !== "vec" || !build.vectors;
  const pool = k * 4;
  const lists = [];
  if (useBm25) lists.push(search(build.index, query, pool, allowed));
  if (useVec) {
    const { embed } = await import("./embed.mjs");
    const [q] = await embed([query], "query");
    lists.push(vecSearch(build.vectors.data, build.vectors.dim, q, pool, allowed));
  }
  return lists.length === 1 ? lists[0].slice(0, k) : rrf(lists, k);
}
