// Serializable BM25 index. Pure JS, no Node APIs: reusable in the browser.
const K1 = 1.5, B = 0.75;

// Fold diacritics (incl. đ) so queries typed without accents still match.
export function tokenize(s) {
  const t = s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
    .toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  // unigrams + bigrams (Vietnamese words are often multi-syllable)
  const out = t.slice();
  for (let i = 0; i + 1 < t.length; i++) out.push(`${t[i]}_${t[i + 1]}`);
  return out;
}

export function buildIndex(texts) {
  const postings = {}, dl = [];
  texts.forEach((text, i) => {
    const tf = new Map();
    const toks = tokenize(text);
    dl.push(toks.length);
    for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
    for (const [t, n] of tf) (postings[t] ??= []).push([i, n]);
  });
  const N = texts.length;
  return { N, avgdl: dl.reduce((a, b) => a + b, 0) / (N || 1), dl, postings };
}

// Returns [{ i, score }] sorted desc. `allowed` optionally filters chunk indexes.
export function search(index, query, k = 5, allowed = null) {
  const scores = new Map();
  for (const t of new Set(tokenize(query))) {
    const post = index.postings[t];
    if (!post) continue;
    const idf = Math.log(1 + (index.N - post.length + 0.5) / (post.length + 0.5));
    for (const [i, tf] of post) {
      if (allowed && !allowed.has(i)) continue;
      const norm = tf + K1 * (1 - B + (B * index.dl[i]) / index.avgdl);
      scores.set(i, (scores.get(i) ?? 0) + (idf * tf * (K1 + 1)) / norm);
    }
  }
  return [...scores].map(([i, score]) => ({ i, score })).sort((a, b) => b.score - a.score).slice(0, k);
}
