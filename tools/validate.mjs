// Validate every corpus document (see lib/validate-corpus.mjs).
import { validateCorpus } from "./lib/validate-corpus.mjs";

const { errors, docs } = validateCorpus();
if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\n${errors.length} error(s) in ${docs.length} parsed document(s)`);
  process.exit(1);
}
console.log(`OK: ${docs.length} document(s)`);
