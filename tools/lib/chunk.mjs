// Split a document body into chunks by heading; long sections split by paragraph.
const MAX_WORDS = 300;
const words = (s) => s.split(/\s+/).filter(Boolean).length;

export function chunkDoc({ fm, body }) {
  const sections = [];
  let path = [], buf = [];
  const flush = () => {
    const text = buf.join("\n").trim();
    if (text) sections.push({ heading: path.join(" > "), text });
    buf = [];
  };
  for (const line of body.split("\n")) {
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      flush();
      path = path.slice(0, h[1].length - 1);
      path[h[1].length - 1] = h[2].trim();
    } else buf.push(line);
  }
  flush();

  // Wikipedia plain text separates paragraphs with single newlines, and some lines are very long:
  // split on lines, then on sentences for oversize lines, then pack units up to MAX_WORDS.
  const units = (text) => text.split(/\n+/).flatMap((line) => {
    if (words(line) <= MAX_WORDS) return [line];
    const out = [];
    let cur = [];
    for (const s of line.split(/(?<=[.!?])\s+/)) {
      if (cur.length && words(cur.join(" ")) + words(s) > MAX_WORDS) { out.push(cur.join(" ")); cur = []; }
      cur.push(s);
    }
    if (cur.length) out.push(cur.join(" "));
    return out;
  });
  const chunks = [];
  for (const s of sections) {
    let cur = [];
    const start = chunks.length;
    const emit = () => {
      if (cur.length) chunks.push({ heading: s.heading, text: cur.join("\n") });
      cur = [];
    };
    for (const u of units(s.text)) {
      if (cur.length && words(cur.join(" ")) + words(u) > MAX_WORDS) emit();
      cur.push(u);
    }
    emit();
    // fold a tiny trailing chunk of this section into its predecessor
    const n = chunks.length;
    if (n - start >= 2 && words(chunks[n - 1].text) < 40) { chunks[n - 2].text += "\n" + chunks[n - 1].text; chunks.pop(); }
  }
  return chunks.map((c, i) => ({
    id: `${fm.id}#${i}`,
    docId: fm.id,
    lang: fm.lang,
    type: fm.type,
    title: fm.title,
    heading: c.heading,
    tags: fm.tags,
    source: fm.source ?? null,
    license: fm.license ?? null,
    text: c.text,
  }));
}
