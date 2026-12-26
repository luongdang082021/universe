// Validate every corpus document: frontmatter schema, filename convention,
// unique (id, lang), and that every `links` entry resolves to an existing id.
import { readFileSync } from "node:fs";
import { join, basename, relative } from "node:path";
import Ajv from "ajv";
import { root, corpusDir, walk, readDoc } from "./lib/corpus.mjs";

const schema = JSON.parse(readFileSync(join(root, "schema", "doc.schema.json"), "utf8"));
const validateSchema = new Ajv({ allErrors: true }).compile(schema);

const errors = [];
const docs = [];
const err = (file, msg) => errors.push(`${relative(root, file)}: ${msg}`);

for (const file of walk(corpusDir)) {
  const d = readDoc(file);
  if (d.error) { err(file, d.error); continue; }
  const fm = d.fm;
  if (!validateSchema(fm)) {
    for (const e of validateSchema.errors) err(file, `${e.instancePath || "/"} ${e.message}`);
    continue;
  }
  if (!basename(file).endsWith(`.${fm.lang}.md`)) err(file, `filename must end with .${fm.lang}.md`);
  docs.push({ file, fm });
}

const seen = new Map();
for (const { file, fm } of docs) {
  const key = `${fm.id}|${fm.lang}`;
  if (seen.has(key)) err(file, `duplicate id+lang (${fm.id}/${fm.lang}) also in ${relative(root, seen.get(key))}`);
  else seen.set(key, file);
}
const ids = new Set(docs.map((d) => d.fm.id));
for (const { file, fm } of docs)
  for (const l of fm.links ?? []) if (!ids.has(l)) err(file, `broken link: ${l}`);

if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\n${errors.length} error(s) in ${docs.length} parsed document(s)`);
  process.exit(1);
}
console.log(`OK: ${docs.length} document(s)`);
