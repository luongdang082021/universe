import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./corpus.mjs";

export function loadBuild() {
  try {
    return {
      chunks: JSON.parse(readFileSync(join(root, "build", "chunks.json"), "utf8")),
      index: JSON.parse(readFileSync(join(root, "build", "bm25.json"), "utf8")),
    };
  } catch {
    console.error("build/ not found: run `npm run build` first");
    process.exit(1);
  }
}
