// Manage eval/golden.json.
//   node tools/golden.mjs add "question" id1[,id2]   add a case (ids must exist in the corpus; shows current rank)
//   node tools/golden.mjs check                       every expected id must still exist
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";
import { validateCorpus } from "./lib/validate-corpus.mjs";

const path = join(root, "eval", "golden.json");
const golden = JSON.parse(readFileSync(path, "utf8"));
const { docs } = validateCorpus();
const ids = new Set(docs.map((d) => d.fm.id));
const [cmd, q, expectArg] = process.argv.slice(2);

if (cmd === "check") {
  const bad = golden.cases.flatMap((c) => c.expect.filter((e) => !ids.has(e)).map((e) => `"${c.q}" expects unknown id ${e}`));
  if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
  console.log(`OK: ${golden.cases.length} cases, all expected ids exist`);
} else if (cmd === "add" && q && expectArg) {
  const expect = expectArg.split(",").map((s) => s.trim());
  const unknown = expect.filter((e) => !ids.has(e));
  if (unknown.length) { console.error(`unknown id(s): ${unknown.join(", ")}`); process.exit(1); }
  if (golden.cases.some((c) => c.q === q)) { console.error("question already in the golden set"); process.exit(1); }
  golden.cases.push({ q, expect });
  writeFileSync(path, JSON.stringify(golden, null, 2) + "\n");
  console.log(`added (${golden.cases.length} cases). Run \`npm run eval\` to see how retrieval does.`);
} else {
  console.error('usage: golden add "question" id[,id] | golden check');
  process.exit(2);
}
