// Manage plan / ADR / design documents so planning stays data in the corpus (ADR-0001).
//   node tools/plan.mjs new <plan|adr|design> "Title" [--lang vi|en] [--phase N] [--slug s] [--tags a,b] [--links id,id]
//   node tools/plan.mjs status <id> <draft|active|done|superseded>
//   node tools/plan.mjs list [--type plan|decision|design] [--status active]
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { stringify } from "yaml";
import { root, corpusDir } from "./lib/corpus.mjs";
import { validateCorpus } from "./lib/validate-corpus.mjs";

const [cmd, ...rest] = process.argv.slice(2);
const flags = {}, pos = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith("--")) flags[rest[i].slice(2)] = rest[++i];
  else pos.push(rest[i]);
}
const today = new Date().toLocaleDateString("sv-SE");
const fail = (m) => { console.error(m); process.exit(1); };
const slugify = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

if (cmd === "new") {
  const [kind, title] = pos;
  const KINDS = { plan: ["plans", "plan", "plan"], adr: ["decisions", "decision", "adr"], design: ["design", "design", "design"] };
  if (!KINDS[kind] || !title) fail('usage: plan new <plan|adr|design> "Title" [--lang vi|en] [--phase N] [--tags a,b] [--links id,id]');
  const [dir, type, prefix] = KINDS[kind];
  const lang = flags.lang ?? "vi";
  if (!["vi", "en"].includes(lang)) fail("--lang must be vi or en");
  const slug = flags.slug ?? slugify(title);
  if (!slug) fail("title produces an empty slug");
  let id, fileBase, heading = title;
  if (kind === "adr") {
    const nums = readdirSync(join(corpusDir, "decisions")).map((f) => f.match(/^adr-(\d{4})\./)?.[1]).filter(Boolean).map(Number);
    const n = String((nums.length ? Math.max(...nums) : 0) + 1).padStart(4, "0");
    id = `adr.${n}-${slug}`; fileBase = `adr-${n}`; heading = `ADR-${n}: ${title}`;
  } else {
    id = `${prefix}.${slug}`; fileBase = slug;
  }
  const file = join(corpusDir, dir, `${fileBase}.${lang}.md`);
  if (existsSync(file)) fail(`already exists: ${relative(root, file)}`);
  const fm = {
    id, type, title: kind === "adr" ? heading : title, lang,
    tags: (flags.tags ?? kind).split(",").map((s) => s.trim()).filter(Boolean),
    ...(flags.phase !== undefined ? { phase: Number(flags.phase) } : {}),
    updated: today,
    ...(type !== "design" ? { status: "draft" } : {}),
    ...(flags.links ? { links: flags.links.split(",").map((s) => s.trim()) } : {}),
  };
  const body = kind === "adr"
    ? `# ${heading}\n\n**Quyết định:** \n\n**Lý do:** \n\n**Hệ quả:** \n`
    : kind === "plan" ? `# ${title}\n\nMục tiêu: \n\nCổng (điều kiện hoàn thành): \n` : `# ${title}\n\n`;
  writeFileSync(file, `---\n${stringify(fm)}---\n\n${body}`);
  const { errors } = validateCorpus();
  const rel = relative(root, file);
  const mine = errors.filter((e) => e.startsWith(rel));
  console.log(`created ${rel} (id ${id})`);
  if (mine.length) { console.error(mine.join("\n")); process.exit(1); }
} else if (cmd === "status") {
  const [id, status] = pos;
  if (!id || !["draft", "active", "done", "superseded"].includes(status)) fail("usage: plan status <id> <draft|active|done|superseded>");
  const { docs } = validateCorpus();
  const hits = docs.filter((d) => d.fm.id === id);
  if (!hits.length) fail(`no document with id ${id}`);
  if (!hits.every((d) => ["plan", "decision"].includes(d.fm.type))) fail(`${id} is not a plan/decision (only those have a status)`);
  for (const { file } of hits) {
    let t = readFileSync(file, "utf8");
    t = t.replace(/^status:.*$/m, `status: ${status}`).replace(/^updated:.*$/m, `updated: ${today}`);
    writeFileSync(file, t);
    console.log(`${relative(root, file)}: status -> ${status}`);
  }
  const { errors } = validateCorpus();
  if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
} else if (cmd === "list") {
  const { docs } = validateCorpus();
  const rows = docs.filter((d) => ["plan", "decision", "design"].includes(d.fm.type) && (!flags.type || d.fm.type === flags.type) && (!flags.status || d.fm.status === flags.status))
    .sort((a, b) => a.fm.id.localeCompare(b.fm.id, undefined, { numeric: true }));
  for (const { fm } of rows) console.log(`${fm.type.padEnd(8)} ${(fm.status ?? "-").padEnd(10)} ${fm.lang}  ${fm.id.padEnd(36)} ${fm.title}`);
  console.log(`${rows.length} document(s)`);
} else {
  fail("usage: plan <new|status|list> ...  (see header of tools/plan.mjs)");
}
