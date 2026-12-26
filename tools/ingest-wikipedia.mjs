// Wikipedia -> corpus docs (vi/en), driven by sources/wikipedia/topics.json.
// Usage: node tools/ingest-wikipedia.mjs [--only slug,slug] [--cap 2500]
// Text is CC BY-SA 4.0: every doc records article URL, revision id and license.
// Docs carry `generated: true`; a doc without it is hand-written and never overwritten.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { stringify as yamlStringify } from "yaml";
import { root, readDoc } from "./lib/corpus.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const only = opt("--only", null)?.split(",");
const CAP = Number(opt("--cap", 2500)); // max words kept per article (cut at a section boundary)
const today = new Date().toLocaleDateString("sv-SE");
const UA = "universe-corpus-builder/0.1 (static Solar System simulation project; polite sequential fetch)";
const SKIP = {
  en: ["references", "external links", "see also", "further reading", "notes", "bibliography", "sources", "citations", "footnotes", "gallery"],
  vi: ["tham khảo", "liên kết ngoài", "xem thêm", "đọc thêm", "chú thích", "ghi chú", "thư mục", "nguồn", "thư viện ảnh"],
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(lang, title) {
  const u = new URL(`https://${lang}.wikipedia.org/w/api.php`);
  u.search = new URLSearchParams({
    action: "query", format: "json", formatversion: "2", redirects: "1", titles: title,
    prop: "extracts|revisions|langlinks", explaintext: "1", exsectionformat: "wiki",
    rvprop: "ids", lllang: lang === "en" ? "vi" : "en", lllimit: "5",
  });
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(u, { headers: { "User-Agent": UA } });
    if (res.ok) {
      const page = (await res.json()).query?.pages?.[0];
      if (!page || page.missing) return null;
      return { title: page.title, extract: page.extract ?? "", revid: page.revisions?.[0]?.revid, link: page.langlinks?.[0]?.title ?? null };
    }
    console.warn(`  HTTP ${res.status} for ${lang}:${title}, retry ${attempt + 1}`);
    await wait(3000 * (attempt + 1) ** 2);
  }
  throw new Error(`${lang}:${title} HTTP failure`);
}

// Remove {\displaystyle ...} LaTeX blocks (nested braces) left by explaintext.
function stripMath(s) {
  for (;;) {
    const a = s.indexOf("{\\displaystyle");
    if (a < 0) return s;
    let d = 0, i = a;
    for (; i < s.length; i++) { if (s[i] === "{") d++; else if (s[i] === "}" && --d === 0) break; }
    s = s.slice(0, a) + s.slice(i + 1);
  }
}

// extract "== H ==" markup -> [{ level, heading, text }]; drop unwanted sections; cap words.
function toMarkdown(extract, lang) {
  const text = stripMath(extract).replace(/\r/g, "").replace(/[ \t]+\n/g, "\n");
  const parts = [{ level: 1, heading: null, text: "" }];
  for (const line of text.split("\n")) {
    const h = line.match(/^(={2,6})\s*(.+?)\s*\1\s*$/);
    if (h) parts.push({ level: h[1].length, heading: h[2], text: "" });
    else parts.at(-1).text += line + "\n";
  }
  const out = [];
  let words = 0, truncated = false, skipLevel = 0;
  for (const p of parts) {
    if (skipLevel && p.level > skipLevel) continue;
    skipLevel = 0;
    if (p.heading && SKIP[lang].includes(p.heading.toLowerCase())) { skipLevel = p.level; continue; }
    const body = p.text.replace(/\n{3,}/g, "\n\n").trim();
    if (!body && !p.heading) continue;
    const w = body.split(/\s+/).filter(Boolean).length;
    if (words > 0 && words + w > CAP) { truncated = true; break; }
    words += w;
    if (p.heading) out.push(`${"#".repeat(Math.min(p.level, 6))} ${p.heading}`);
    if (body) out.push(body);
  }
  return { md: out.join("\n\n"), truncated };
}

const LIC = {
  en: "CC BY-SA 4.0 (Wikipedia contributors); text excerpted from the article, see source URL and revision for attribution and history",
  vi: "CC BY-SA 4.0 (những người đóng góp cho Wikipedia); văn bản trích từ bài viết, xem URL và phiên bản nguồn để biết ghi công và lịch sử",
};
const NOTE = {
  en: (u, r, t) => `Source: [Wikipedia](${u}), revision ${r}, licensed CC BY-SA 4.0. Auto-ingested by \`tools/ingest-wikipedia.mjs\`${t ? "; abridged to the first sections" : ""}. Not edited by hand.`,
  vi: (u, r, t) => `Nguồn: [Wikipedia](${u}), phiên bản ${r}, giấy phép CC BY-SA 4.0. Nạp tự động bởi \`tools/ingest-wikipedia.mjs\`${t ? "; đã rút gọn, chỉ giữ các phần đầu" : ""}. Không sửa tay.`,
};

const { topics } = JSON.parse(readFileSync(join(root, "sources", "wikipedia", "topics.json"), "utf8"));
const dirOf = { body: "bodies", concept: "concepts", mission: "missions" };
let written = 0, skipped = 0, missing = 0, failed = 0;

for (const t of topics) {
  if (only && !only.includes(t.slug)) continue;
  let en, vi = null;
  try {
    en = await api("en", t.title);
    await wait(1500);
    if (en?.link) vi = await api("vi", en.link);
    await wait(1500);
  } catch (e) { console.warn(`FAILED ${t.slug}: ${e.message} (re-run with --only ${t.slug})`); failed++; continue; }
  if (!en) { console.warn(`MISSING en: ${t.title}`); missing++; continue; }
  const pages = { en, vi };
  const titles = { en: en.title, vi: vi?.title ?? null };
  for (const lang of ["en", "vi"]) {
    const pg = pages[lang];
    if (!pg || !pg.extract.trim()) { if (lang === "vi") console.warn(`no vi article: ${t.title}`); continue; }
    const { md, truncated } = toMarkdown(pg.extract, lang);
    const id = t.about ? `body.${t.slug}.about` : `${t.type}.${t.slug}`;
    const file = join(root, "corpus", dirOf[t.type], `${t.about ? t.slug + ".about" : t.slug}.${lang}.md`);
    if (existsSync(file) && readDoc(file).fm?.generated !== true) { console.warn(`skip hand-written ${file}`); skipped++; continue; }
    const url = `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(pg.title.replace(/ /g, "_"))}`;
    const fm = {
      id, type: t.type, title: pg.title, lang,
      tags: [...new Set([t.slug, t.kind, titles.en.toLowerCase(), titles.vi?.toLowerCase(), "wikipedia"].filter(Boolean))],
      updated: today, generated: true,
      ...(t.kind ? { kind: t.kind } : {}),
      ...(t.about ? { links: [`body.${t.slug}`] } : t.links ? { links: t.links } : {}),
      source: [{ name: `Wikipedia (${lang}): ${pg.title}`, url, retrieved: today, revision: pg.revid }],
      license: LIC[lang],
    };
    writeFileSync(file, `---\n${yamlStringify(fm)}---\n\n# ${pg.title}\n\n${md}\n\n---\n\n${NOTE[lang](url, pg.revid, truncated)}\n`);
    written++;
  }
  console.log(`ok ${t.slug}`);
}
console.log(`wrote ${written} docs, skipped ${skipped}, missing ${missing}, failed ${failed}`);
