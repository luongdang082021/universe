// corpus -> web/public/data/bodies.json (physical data for the simulation).
// Only docs with a `data` block (NASA-generated) are exported; the web never hard-codes physical data.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { root, corpusDir, walk, readDoc } from "./lib/corpus.mjs";

const bodies = new Map();
for (const file of walk(join(corpusDir, "bodies"))) {
  const d = readDoc(file);
  if (d.error) throw new Error(`${file}: ${d.error}`);
  const { fm } = d;
  if (!fm.data) continue;
  const slug = fm.id.replace(/^body\./, "");
  const b = bodies.get(slug) ?? { id: fm.id, slug, kind: fm.kind, parent: null, name: {}, data: fm.data, source: fm.source, license: fm.license };
  b.name[fm.lang] = fm.title.replace(/\s*\(.*\)$/, "");
  b.parent = fm.kind === "moon" ? (fm.links ?? [])[0]?.replace(/^body\./, "") ?? null : null;
  bodies.set(slug, b);
}
const out = [...bodies.values()].sort((a, b) => a.slug.localeCompare(b.slug));
const dir = join(root, "web", "public", "data");
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "bodies.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`exported ${out.length} bodies -> web/public/data/bodies.json`);
