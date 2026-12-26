// Download planet textures (Solar System Scope, CC BY 4.0, based on NASA imagery) into
// web/public/textures/ and write the attribution as corpus docs (concept.texture-credits, vi/en).
// Usage: node tools/ingest-textures.mjs [--refresh]   (existing files are kept unless --refresh)
import { writeFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { stringify } from "yaml";
import { root } from "./lib/corpus.mjs";

const PAGE = "https://www.solarsystemscope.com/textures/";
const FILES = {
  sun: "2k_sun.jpg", mercury: "2k_mercury.jpg", venus: "2k_venus_atmosphere.jpg", earth: "2k_earth_daymap.jpg",
  "earth-clouds": "2k_earth_clouds.jpg", moon: "2k_moon.jpg", mars: "2k_mars.jpg", jupiter: "2k_jupiter.jpg",
  saturn: "2k_saturn.jpg", "saturn-ring": "2k_saturn_ring_alpha.png", uranus: "2k_uranus.jpg", neptune: "2k_neptune.jpg",
  "milky-way": "2k_stars_milky_way.jpg",
};
const dir = join(root, "web", "public", "textures");
mkdirSync(dir, { recursive: true });
const refresh = process.argv.includes("--refresh");
const manifest = {};
for (const [key, file] of Object.entries(FILES)) {
  const p = join(dir, file);
  if (refresh || !existsSync(p)) {
    const res = await fetch(`${PAGE}download/${file}`, { headers: { "User-Agent": "universe-corpus-builder/0.1" } });
    if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 10000) throw new Error(`${file}: suspiciously small (${buf.length} bytes)`);
    writeFileSync(p, buf);
    await new Promise((r) => setTimeout(r, 800));
  }
  const data = readFileSync(p);
  manifest[key] = { file, bytes: statSync(p).size, sha1: createHash("sha1").update(data).digest("hex") };
}
const today = new Date().toLocaleDateString("sv-SE");
mkdirSync(join(root, "sources", "textures"), { recursive: true });
writeFileSync(join(root, "sources", "textures", "manifest.json"), JSON.stringify({
  source: { name: "Solar System Scope textures", url: PAGE, retrieved: today },
  license: "CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/); based on NASA elevation and imagery data",
  resolution: "2k", files: manifest,
}, null, 1) + "\n");

const rows = Object.entries(manifest).map(([k, v]) => `- \`${v.file}\` (${(v.bytes / 1024).toFixed(0)} KiB)`).join("\n");
const text = {
  vi: { title: "Ghi công texture", body: "Texture bề mặt các thiên thể trong mô phỏng lấy từ bộ Solar System Scope, giấy phép CC BY 4.0, dựa trên dữ liệu độ cao và ảnh của NASA (Messenger, Viking, Cassini, Hubble, Blue Marble). Chúng được dùng nguyên bản độ phân giải 2k, có thể đã được tinh chỉnh màu bởi tác giả bộ texture. Texture Sao Kim là ảnh tầng mây, không phải bề mặt. Texture các thiên thể khác hành tinh chính trong bộ gốc là hư cấu nên không dùng.", files: "Tệp" },
  en: { title: "Texture credits", body: "Surface textures in the simulation come from the Solar System Scope pack, licensed CC BY 4.0, based on NASA elevation and imagery data (Messenger, Viking, Cassini, Hubble, Blue Marble). They are used as-is at 2k resolution and may have been colour-tuned by the pack's authors. The Venus texture is the cloud layer, not the surface. The pack's textures for other bodies are fictional and are not used.", files: "Files" },
};
for (const lang of ["vi", "en"]) {
  const fm = {
    id: "concept.texture-credits", type: "concept", title: text[lang].title, lang,
    tags: ["texture", "credits", "license", "attribution", "solar-system-scope"], updated: today, generated: true,
    source: [{ name: "Solar System Scope textures", url: PAGE, retrieved: today }],
    license: "CC BY 4.0; based on NASA elevation and imagery data",
  };
  writeFileSync(join(root, "corpus", "concepts", `texture-credits.${lang}.md`), `---\n${stringify(fm)}---\n\n# ${text[lang].title}\n\n${text[lang].body}\n\n## ${text[lang].files}\n\n${rows}\n`);
}
const total = Object.values(manifest).reduce((n, v) => n + v.bytes, 0);
console.log(`${Object.keys(manifest).length} textures, ${(total / 1048576).toFixed(1)} MiB -> web/public/textures/`);
