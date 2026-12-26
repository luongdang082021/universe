// One command for "is everything still consistent?": validate -> sync-web -> build -> eval -> tests.
// Usage: node tools/check.mjs [--embed] [--web]
//   --embed  build with embeddings (hybrid gate; slow on a cold cache, seconds when cached)
//   --web    also run the production web build
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";

const embed = process.argv.includes("--embed"), web = process.argv.includes("--web");
const node = (...a) => [process.execPath, a];
const steps = [
  ["validate corpus", ...node("tools/validate.mjs")],
  ["golden ids", ...node("tools/golden.mjs", "check")],
  ["sync-web", ...node("tools/sync-web.mjs")],
  [`build${embed ? " + embed" : ""}`, ...node("tools/build.mjs", ...(embed ? ["--embed"] : []))],
  ["eval", ...node("tools/eval.mjs")],
  ["export-rag (web artefacts)", ...node("tools/export-rag.mjs")],
  ["unit + accuracy tests", ...node("--test", "web/src/")],
  ...(web ? [["web build", process.platform === "win32" ? "npm.cmd" : "npm", ["--prefix", "web", "run", "build"]], ["web size budget", process.execPath, ["tools/budget.mjs"]]] : []),
];
let failed = null;
for (const [name, cmd, args] of steps) {
  const t0 = Date.now();
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", shell: process.platform === "win32" && cmd.endsWith(".cmd") });
  const ok = r.status === 0;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name.padEnd(24)} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  if (!ok) { console.log((r.stdout + r.stderr).trim().split("\n").slice(-25).join("\n")); failed = name; break; }
}
console.log(failed ? `\ncheck FAILED at: ${failed}` : "\ncheck passed");
process.exit(failed ? 1 : 0);
