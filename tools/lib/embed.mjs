// Node-side embedding with the same model the browser will use (transformers.js).
// multilingual-e5-small: 384-d, handles Vietnamese; needs "query: " / "passage: " prefixes.
export const MODEL = "Xenova/multilingual-e5-small";
export const DIM = 384;
let pipe;
async function getPipe() {
  if (!pipe) {
    const { pipeline } = await import("@huggingface/transformers");
    pipe = await pipeline("feature-extraction", MODEL, { dtype: "q8" });
  }
  return pipe;
}
export async function embed(texts, kind) {
  const p = await getPipe();
  const out = [];
  for (const t of texts) {
    const r = await p(`${kind}: ${t}`, { pooling: "mean", normalize: true });
    out.push(Float32Array.from(r.data));
  }
  return out;
}
