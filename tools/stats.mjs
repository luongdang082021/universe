// Corpus health report. Exit 1 only with --strict and a finding that should be fixed.
// Usage: node tools/stats.mjs [--strict]
import { validateCorpus } from "./lib/validate-corpus.mjs";
import { chunkDoc } from "./lib/chunk.mjs";

const { errors, docs } = validateCorpus();
if (errors.length) { console.error(errors.join("\n")); console.error("fix validation errors first"); process.exit(1); }
const count = (arr, f) => arr.reduce((m, x) => ((m[f(x)] = (m[f(x)] ?? 0) + 1), m), {});
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const table = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join("  ");

console.log(`documents: ${docs.length}   unique ids: ${new Set(docs.map((d) => d.fm.id)).size}`);
console.log(`by type : ${table(count(docs, (d) => d.fm.type))}`);
console.log(`by lang : ${table(count(docs, (d) => d.fm.lang))}`);
console.log(`origin  : generated=${docs.filter((d) => d.fm.generated).length}  hand-written=${docs.filter((d) => !d.fm.generated).length}`);

// language parity: content types should exist in both languages (plans/decisions/design are vi-only so far)
const langs = {};
for (const d of docs) (langs[d.fm.id] ??= { type: d.fm.type, set: new Set() }).set.add(d.fm.lang);
const unpaired = Object.entries(langs).filter(([, v]) => v.set.size < 2);
const contentUnpaired = unpaired.filter(([, v]) => ["body", "concept", "mission"].includes(v.type));
console.log(`language pairs missing: ${unpaired.length} (content docs: ${contentUnpaired.length}${contentUnpaired.length ? " -> " + contentUnpaired.map(([id]) => id).join(", ") : ""})`);

// chunks
const chunks = docs.flatMap((d) => chunkDoc(d));
const sizes = chunks.map((c) => words(c.text)).sort((a, b) => a - b);
const q = (p) => sizes[Math.floor((sizes.length - 1) * p)];
console.log(`chunks  : ${chunks.length}   words/chunk min=${sizes[0]} p50=${q(0.5)} p90=${q(0.9)} max=${sizes.at(-1)}   tiny(<15 words)=${sizes.filter((s) => s < 15).length}`);
console.log(`total words: ${chunks.reduce((n, c) => n + words(c.text), 0).toLocaleString("en-US")}`);

// provenance
const lic = count(docs.filter((d) => d.fm.license), (d) => d.fm.license.split(/[;(]/)[0].trim());
console.log(`licenses: ${table(lic)}`);

// link graph: planning documents must be reachable (ADR-0001: plans live in the corpus)
const inbound = new Set(docs.flatMap((d) => d.fm.links ?? []));
const orphans = docs.filter((d) => ["plan", "decision", "design"].includes(d.fm.type) && !inbound.has(d.fm.id) && d.fm.id !== "plan.roadmap");
console.log(`unlinked plan/decision/design docs: ${orphans.length}${orphans.length ? " -> " + [...new Set(orphans.map((d) => d.fm.id))].join(", ") : ""}`);

// stale status
const open = docs.filter((d) => ["plan", "decision"].includes(d.fm.type) && d.fm.status === "draft");
console.log(`draft plans/decisions: ${open.length}${open.length ? " -> " + open.map((d) => d.fm.id).join(", ") : ""}`);
if (process.argv.includes("--strict") && (orphans.length || contentUnpaired.length)) process.exit(1);
