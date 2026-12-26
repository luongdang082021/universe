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

  const chunks = [];
  for (const s of sections) {
    let cur = [];
    const emit = () => {
      if (cur.length) chunks.push({ heading: s.heading, text: cur.join("\n\n") });
      cur = [];
    };
    for (const para of s.text.split(/\n{2,}/)) {
      if (cur.length && words(cur.join(" ")) + words(para) > MAX_WORDS) emit();
      cur.push(para);
    }
    emit();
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
    text: c.text,
  }));
}
