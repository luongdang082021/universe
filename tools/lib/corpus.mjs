// Shared corpus loading: walk corpus/, split frontmatter from body.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

export const root = join(fileURLToPath(import.meta.url), "..", "..", "..");
export const corpusDir = join(root, "corpus");

export function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (name.endsWith(".md")) yield p;
  }
}

// Returns { file, fm, body } or { file, error }.
export function readDoc(file) {
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { file, error: "missing YAML frontmatter" };
  try {
    return { file, fm: parse(m[1]), body: text.slice(m[0].length) };
  } catch (e) {
    return { file, error: `invalid YAML: ${e.message}` };
  }
}
