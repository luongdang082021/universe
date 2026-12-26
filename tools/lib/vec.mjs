// Flat (exact) vector index over int8-quantized, L2-normalized embeddings.
// Pure JS, browser-reusable. At our scale (<= ~20k chunks x 384 dims) brute force
// takes a few ms, so no ANN / vector DB is needed (see adr.0004-vector-search).
export const SCALE = 127;

export function quantize(vec) {
  const out = new Int8Array(vec.length);
  for (let i = 0; i < vec.length; i++) out[i] = Math.max(-127, Math.min(127, Math.round(vec[i] * SCALE)));
  return out;
}

// vectors: Int8Array of count*dim (row-major). query: Float32Array|number[] (normalized).
export function vecSearch(vectors, dim, query, k = 10, allowed = null) {
  const count = vectors.length / dim, res = [];
  for (let i = 0; i < count; i++) {
    if (allowed && !allowed.has(i)) continue;
    let s = 0;
    const o = i * dim;
    for (let j = 0; j < dim; j++) s += vectors[o + j] * query[j];
    res.push({ i, score: s / SCALE });
  }
  return res.sort((a, b) => b.score - a.score).slice(0, k);
}

// Reciprocal Rank Fusion of ranked lists of { i, score }. Robust to score-scale mismatch.
export function rrf(lists, k = 10, c = 60) {
  const s = new Map();
  for (const list of lists) list.forEach(({ i }, r) => s.set(i, (s.get(i) ?? 0) + 1 / (c + r + 1)));
  return [...s].map(([i, score]) => ({ i, score })).sort((a, b) => b.score - a.score).slice(0, k);
}
