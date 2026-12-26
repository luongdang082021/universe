// corpus -> web/public/data/bodies.json (+ copied data files) for the simulation.
// The web never hard-codes physical data. Merge rules:
//   body.<slug>          names (and `data` when present, e.g. NASA planets)
//   body.<slug>.orbit    extra `data` merged into <slug> (small-body orbits)
//   body.<slug>.sample   extra `data` merged into <slug>; `data.file` is copied next to bodies.json
//   body.<slug>.about    narrative only: ignored here
import { writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, basename } from "node:path";
import { root, corpusDir, walk, readDoc } from "./lib/corpus.mjs";

const bodies = new Map();
const entry = (slug) => {
  if (!bodies.has(slug)) bodies.set(slug, { id: `body.${slug}`, slug, kind: null, parent: null, name: {}, data: {}, source: [], license: null });
  return bodies.get(slug);
};
const files = new Set();
for (const file of walk(join(corpusDir, "bodies"))) {
  const d = readDoc(file);
  if (d.error) throw new Error(`${file}: ${d.error}`);
  const { fm } = d;
  const full = fm.id.replace(/^body\./, "");
  if (full.endsWith(".about")) continue;
  const m = full.match(/^(.*)\.(orbit|sample)$/);
  const slug = m ? m[1] : full;
  const e = entry(slug);
  if (!m) { // the base doc names the body
    e.name[fm.lang] = fm.title.replace(/\s*\(.*\)$/, "");
    e.kind ??= fm.kind;
  }
  if (fm.data) {
    Object.assign(e.data, fm.data);
    e.kind = fm.kind ?? e.kind;
    if (!e.source.length) { e.source = fm.source ?? []; e.license = fm.license ?? null; }
    if (fm.data.file) files.add(fm.data.file);
    if (!e.parent && fm.kind === "moon") e.parent = (fm.links ?? [])[0]?.replace(/^body\./, "") ?? null;
  }
}
const out = [...bodies.values()].filter((b) => Object.keys(b.data).length).sort((a, b) => a.slug.localeCompare(b.slug));
const dir = join(root, "web", "public", "data");
mkdirSync(dir, { recursive: true });
for (const b of out) if (b.data.file) b.data.file = basename(b.data.file);
for (const f of files) copyFileSync(join(root, f), join(dir, basename(f)));
writeFileSync(join(dir, "bodies.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`exported ${out.length} bodies (${out.map((b) => b.slug).join(", ")}), ${files.size} data file(s) -> web/public/data/`);
