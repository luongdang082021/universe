// NASA NSSDCA Planetary Fact Sheet -> corpus/bodies/*.{vi,en}.md (generated docs).
// Usage: node tools/ingest-nasa.mjs [--offline]
//   default: fetch pages and refresh snapshots in sources/nasa-nssdca/
//   --offline: use the committed snapshots (reproducible)
// Generated docs carry `generated: true`; a doc without it is hand-written and never overwritten.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { root, readDoc } from "./lib/corpus.mjs";

const BASE = "https://nssdc.gsfc.nasa.gov/planetary/factsheet/";
const PAGES = { "planetary-factsheet.html": "", "sunfact.html": "sunfact.html", "satringfact.html": "satringfact.html" };
const offline = process.argv.includes("--offline");
const srcDir = join(root, "sources", "nasa-nssdca");
const today = new Date().toLocaleDateString("sv-SE"); // local YYYY-MM-DD
const metaPath = join(srcDir, "meta.json");

mkdirSync(srcDir, { recursive: true });
if (!offline) writeFileSync(metaPath, JSON.stringify({ retrieved: today, note: "Snapshots of NASA NSSDCA fact sheets; refreshed by tools/ingest-nasa.mjs without --offline" }) + "\n");
const retrieved = JSON.parse(readFileSync(metaPath, "utf8")).retrieved;
const html = {};
for (const [file, path] of Object.entries(PAGES)) {
  const p = join(srcDir, file);
  if (!offline) {
    const res = await fetch(BASE + path);
    if (!res.ok) throw new Error(`${BASE + path}: HTTP ${res.status}`);
    writeFileSync(p, await res.text());
  }
  html[file] = readFileSync(p, "utf8");
}

const clean = (s) => s.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const rowsOf = (t) =>
  [...t.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) =>
    [...r[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => clean(c[1])));
const val = (s) => {
  const x = s.replace(/\*$/, "").replace(/,/g, "");
  return x !== "" && !isNaN(Number(x)) ? Number(x) : s.replace(/\*$/, "");
};

// ---- planets table: row label -> 10 columns (Mercury..Pluto)
const rows = rowsOf(html["planetary-factsheet.html"]);
const header = rows[0].slice(1).map((s) => s.toLowerCase());
const FIELDS = [
  ["Mass", "mass_1e24_kg", "Khối lượng", "Mass", "× 10^24 kg"],
  ["Diameter", "diameter_km", "Đường kính", "Diameter", "km"],
  ["Density", "density_kg_m3", "Khối lượng riêng", "Density", "kg/m³"],
  ["Gravity", "gravity_m_s2", "Gia tốc trọng trường", "Surface gravity", "m/s²"],
  ["Escape Velocity", "escape_velocity_km_s", "Vận tốc thoát", "Escape velocity", "km/s"],
  ["Rotation Period", "rotation_period_h", "Chu kỳ tự quay (âm = quay ngược)", "Rotation period (negative = retrograde)", "giờ|hours"],
  ["Length of Day", "length_of_day_h", "Độ dài một ngày (mặt trời)", "Length of solar day", "giờ|hours"],
  ["Distance from Sun", "distance_from_sun_1e6_km", "Khoảng cách trung bình tới Mặt Trời", "Mean distance from the Sun", "× 10^6 km"],
  ["Perihelion", "perihelion_1e6_km", "Cận điểm quỹ đạo", "Perihelion", "× 10^6 km"],
  ["Aphelion", "aphelion_1e6_km", "Viễn điểm quỹ đạo", "Aphelion", "× 10^6 km"],
  ["Orbital Period", "orbital_period_days", "Chu kỳ quỹ đạo", "Orbital period", "ngày|days"],
  ["Orbital Velocity", "orbital_velocity_km_s", "Vận tốc quỹ đạo", "Orbital velocity", "km/s"],
  ["Orbital Inclination", "orbital_inclination_deg", "Độ nghiêng quỹ đạo", "Orbital inclination", "độ|degrees"],
  ["Orbital Eccentricity", "orbital_eccentricity", "Độ lệch tâm quỹ đạo", "Orbital eccentricity", ""],
  ["Obliquity to Orbit", "obliquity_deg", "Độ nghiêng trục", "Axial tilt (obliquity)", "độ|degrees"],
  ["Mean Temperature", "mean_temperature_c", "Nhiệt độ trung bình", "Mean temperature", "°C"],
  ["Surface Pressure", "surface_pressure_bar", "Áp suất bề mặt", "Surface pressure", "bar"],
  ["Number of Moons", "moons", "Số mặt trăng", "Number of moons", ""],
  ["Ring System?", "ring_system", "Có hệ vành", "Has ring system", ""],
  ["Global Magnetic Field?", "magnetic_field", "Có từ trường toàn cầu", "Has global magnetic field", ""],
];
const MOON_PARENT_KEYS = new Set(["distance_from_sun_1e6_km", "perihelion_1e6_km", "aphelion_1e6_km"]);

const NAMES = {
  sun: { vi: "Mặt Trời", en: "Sun", kind: "star" },
  mercury: { vi: "Sao Thủy", en: "Mercury", kind: "planet" },
  venus: { vi: "Sao Kim", en: "Venus", kind: "planet" },
  earth: { vi: "Trái Đất", en: "Earth", kind: "planet" },
  moon: { vi: "Mặt Trăng", en: "Moon", kind: "moon", parent: "earth" },
  mars: { vi: "Sao Hỏa", en: "Mars", kind: "planet" },
  jupiter: { vi: "Sao Mộc", en: "Jupiter", kind: "planet" },
  saturn: { vi: "Sao Thổ", en: "Saturn", kind: "planet" },
  uranus: { vi: "Sao Thiên Vương", en: "Uranus", kind: "planet" },
  neptune: { vi: "Sao Hải Vương", en: "Neptune", kind: "planet" },
  pluto: { vi: "Sao Diêm Vương", en: "Pluto", kind: "dwarf-planet" },
};
const KIND = {
  star: { vi: "ngôi sao", en: "star" },
  planet: { vi: "hành tinh", en: "planet" },
  moon: { vi: "vệ tinh tự nhiên", en: "natural satellite" },
  "dwarf-planet": { vi: "hành tinh lùn", en: "dwarf planet" },
};

const bodies = {}; // slug -> { data }
header.forEach((h, col) => {
  const slug = h.trim();
  if (!NAMES[slug]) throw new Error(`unexpected column "${h}"`);
  const data = {};
  for (const [label, key] of FIELDS) {
    const r = rows.find((x) => x[0].startsWith(label));
    if (!r) throw new Error(`missing row ${label}`);
    const raw = r[col + 1];
    const k = slug === "moon" && MOON_PARENT_KEYS.has(key) ? key.replace("distance_from_sun", "distance_from_parent").replace("perihelion", "perigee").replace("aphelion", "apogee") : key;
    data[k] = val(raw);
  }
  bodies[slug] = { data };
});

// ---- Sun (separate page)
const sunRows = rowsOf(html["sunfact.html"]);
const sr = (label) => {
  const r = sunRows.find((x) => x[0].startsWith(label));
  if (!r) throw new Error(`sun: missing ${label}`);
  return val(r[1]);
};
const SUN_FIELDS = [
  ["Mass", "mass_1e24_kg", "Khối lượng", "Mass", "× 10^24 kg"],
  ["Volumetric mean radius", "radius_km", "Bán kính trung bình", "Mean radius", "km"],
  ["Mean density", "density_kg_m3", "Khối lượng riêng trung bình", "Mean density", "kg/m³"],
  ["Surface gravity", "gravity_m_s2", "Gia tốc trọng trường bề mặt", "Surface gravity", "m/s²"],
  ["Escape velocity", "escape_velocity_km_s", "Vận tốc thoát", "Escape velocity", "km/s"],
  ["Absolute magnitude", "absolute_magnitude", "Cấp sao tuyệt đối", "Absolute magnitude", ""],
  ["Luminosity", "luminosity_1e24_j_s", "Độ sáng (công suất bức xạ)", "Luminosity", "× 10^24 J/s"],
  ["Spectral type", "spectral_type", "Kiểu phổ", "Spectral type", ""],
  ["Sidereal rotation period", "rotation_period_h", "Chu kỳ tự quay (xích đạo)", "Sidereal rotation period", "giờ|hours"],
  ["Obliquity to ecliptic", "obliquity_deg", "Độ nghiêng trục so với hoàng đạo", "Obliquity to ecliptic", "độ|degrees"],
];
bodies.sun = { data: Object.fromEntries(SUN_FIELDS.map(([l, k]) => [k, sr(l)])) };

// ---- Saturn rings (satringfact.html): edge radii used by the web to place the ring texture
{
  const rr = rowsOf(html["satringfact.html"]);
  const edge = (label) => { const r = rr.find((x) => x[0] === label); if (!r) throw new Error(`rings: missing ${label}`); return val(r[1]); };
  bodies.saturn.data.rings = {
    d_inner_km: edge("D inner edge"), c_inner_km: edge("C inner edge"), b_inner_km: edge("B inner edge"),
    b_outer_km: edge("B outer edge"), a_inner_km: edge("A inner edge"), a_outer_km: edge("A outer edge"), f_ring_km: edge("F ring"),
  };
}

// ---- JPL Keplerian elements (Table 1), merged into data.elements for the 8 planets
const jpl = JSON.parse(readFileSync(join(root, "sources", "jpl-ssd", "elements.json"), "utf8"));
for (const [slug, el] of Object.entries(jpl.planets)) bodies[slug].data.elements = el;

// ---- render
const unit = (u, lang) => (u.includes("|") ? u.split("|")[lang === "vi" ? 0 : 1] : u);
const yn = (v, lang) => (v === "Yes" ? (lang === "vi" ? "Có" : "Yes") : v === "No" ? (lang === "vi" ? "Không" : "No") : v);
const num = (v) => (typeof v === "number" ? v.toLocaleString("en-US", { maximumFractionDigits: 6 }) : v);

function render(slug, lang) {
  const n = NAMES[slug], { data } = bodies[slug];
  const fields = slug === "sun" ? SUN_FIELDS : FIELDS;
  const parentName = n.parent ? NAMES[n.parent][lang] : null;
  const line = ([, key, vi, en, u]) => {
    let k = key;
    if (n.kind === "moon" && MOON_PARENT_KEYS.has(key)) k = key.replace("distance_from_sun", "distance_from_parent").replace("perihelion", "perigee").replace("aphelion", "apogee");
    let label = lang === "vi" ? vi : en;
    if (k !== key) label = label.replace(lang === "vi" ? "Mặt Trời" : "the Sun", parentName).replace(lang === "vi" ? "Cận điểm" : "Perihelion", lang === "vi" ? "Cận điểm (so với " + parentName + ")" : "Perigee").replace(lang === "vi" ? "Viễn điểm" : "Aphelion", lang === "vi" ? "Viễn điểm (so với " + parentName + ")" : "Apogee");
    const v = data[k];
    const text = ["ring_system", "magnetic_field"].includes(key) ? yn(v, lang) : num(v);
    return `- ${label}: ${text}${unit(u, lang) ? " " + unit(u, lang) : ""}`;
  };
  const kind = KIND[n.kind][lang];
  const intro = lang === "vi"
    ? `${n.vi} (${n.en}) là ${kind}${parentName ? ` của ${parentName}` : n.kind === "star" ? " ở trung tâm Hệ Mặt Trời" : " trong Hệ Mặt Trời"}. Các số liệu dưới đây lấy từ NASA Planetary Fact Sheet.`
    : `${n.en} is a ${kind}${parentName ? ` of ${parentName}` : n.kind === "star" ? " at the center of the Solar System" : " in the Solar System"}. Figures below are from the NASA Planetary Fact Sheet.`;
  const H = lang === "vi" ? ["Số liệu", "Ghi chú nguồn"] : ["Data", "Source notes"];
  const note = lang === "vi"
    ? "Dữ liệu sinh tự động bởi `tools/ingest-nasa.mjs` từ bản chụp trong `sources/nasa-nssdca/`; không sửa tay (sẽ bị ghi đè). Đại lượng quỹ đạo của Mặt Trăng tính so với Trái Đất. Chu kỳ tự quay âm nghĩa là quay ngược chiều."
    : "Auto-generated by `tools/ingest-nasa.mjs` from the snapshot in `sources/nasa-nssdca/`; do not edit by hand (it will be overwritten). The Moon's orbital quantities are relative to Earth. A negative rotation period means retrograde rotation.";
  const el = data.elements;
  const ELN = { a: ["a (bán kính quỹ đạo lớn)", "a (semi-major axis)", "au"], e: ["e (độ lệch tâm)", "e (eccentricity)", ""], I: ["I (độ nghiêng quỹ đạo)", "I (inclination)", "°"], L: ["L (kinh độ trung bình)", "L (mean longitude)", "°"], long_peri: ["ϖ (kinh độ cận điểm)", "ϖ (longitude of perihelion)", "°"], long_node: ["Ω (kinh độ điểm mọc)", "Ω (longitude of ascending node)", "°"] };
  const elSection = el ? `\n## ${lang === "vi" ? "Yếu tố quỹ đạo Kepler (J2000)" : "Keplerian orbital elements (J2000)"}\n\n${lang === "vi" ? "Giá trị tại J2000 và tốc độ thay đổi theo thế kỷ Julian; hợp lệ 1800-2050 (JPL SSD, Table 1). Hệ quy chiếu: hoàng đạo và xuân phân trung bình J2000." + (slug === "earth" ? " Với Trái Đất, đây là tâm khối Trái Đất-Mặt Trăng." : "") : "Value at J2000 and rate per Julian century; valid 1800-2050 (JPL SSD, Table 1). Frame: mean ecliptic and equinox of J2000." + (slug === "earth" ? " For Earth these are the Earth-Moon barycenter elements." : "")}\n\n${Object.entries(ELN).map(([k, [v, e, u]]) => `- ${lang === "vi" ? v : e}: ${el[k][0]}${u ? " " + u : ""} (${lang === "vi" ? "tốc độ" : "rate"} ${el[k][1]}${u ? " " + u : ""}/${lang === "vi" ? "thế kỷ" : "century"})`).join("\n")}\n` : "";
  const rg = data.rings;
  const ringSection = rg ? `\n## ${lang === "vi" ? "Hệ vành (bán kính tính từ tâm)" : "Ring system (radii from the planet's center)"}\n\n${[["D", rg.d_inner_km, null], ["C", rg.c_inner_km, rg.b_inner_km], ["B", rg.b_inner_km, rg.b_outer_km], ["A", rg.a_inner_km, rg.a_outer_km]].map(([n, i, o]) => `- ${lang === "vi" ? "Vành" : "Ring"} ${n}: ${num(i)}${o ? ` - ${num(o)}` : ""} km`).join("\n")}\n- ${lang === "vi" ? "Mép trong vành D / mép ngoài vành A" : "D ring inner edge / A ring outer edge"}: ${num(rg.d_inner_km)} / ${num(rg.a_outer_km)} km\n- ${lang === "vi" ? "Vành F" : "F ring"}: ${num(rg.f_ring_km)} km\n` : "";
  const links = slug === "sun" ? Object.keys(NAMES).filter((s) => s !== "sun" && s !== "moon").map((s) => `body.${s}`)
    : [n.parent ? `body.${n.parent}` : "body.sun", ...(slug === "earth" ? ["body.moon"] : [])];
  const fm = {
    id: `body.${slug}`, type: "body", title: n[lang], lang,
    tags: [n.kind, slug, n.vi.toLowerCase(), n.en.toLowerCase(), "solar-system"].filter((v, i, a) => a.indexOf(v) === i),
    updated: today, generated: true, kind: n.kind, links,
    source: [{ name: "NASA NSSDCA Planetary Fact Sheet", url: BASE + (slug === "sun" ? "sunfact.html" : ""), retrieved }, ...(data.elements ? [{ name: jpl.source.name, url: jpl.source.url, retrieved: jpl.source.retrieved }] : [])],
    license: "Public domain (NASA). Credit: NASA/NSSDCA, Dr. David R. Williams" + (data.elements ? "; NASA/JPL-Caltech" : ""),
    data,
  };
  return `---\n${yamlStringify(fm)}---\n\n# ${n[lang]}\n\n${intro}\n\n## ${H[0]}\n\n${fields.map(line).join("\n")}\n${elSection}${ringSection}\n## ${H[1]}\n\n${note}\n`;
}


// ---- comparison doc (rankings answer "which planet has the largest/hottest/..." queries)
const PLANETS = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"];
const RANKS = [
  ["diameter_km", "đường kính", "diameter", "km", "lớn nhất", "nhỏ nhất", "largest", "smallest"],
  ["mass_1e24_kg", "khối lượng", "mass", "× 10^24 kg", "nặng nhất", "nhẹ nhất", "most massive", "least massive"],
  ["density_kg_m3", "khối lượng riêng", "density", "kg/m³", "đặc nhất", "thưa nhất", "densest", "least dense"],
  ["gravity_m_s2", "gia tốc trọng trường bề mặt", "surface gravity", "m/s²", "mạnh nhất", "yếu nhất", "strongest", "weakest"],
  ["escape_velocity_km_s", "vận tốc thoát", "escape velocity", "km/s", "cao nhất", "thấp nhất", "highest", "lowest"],
  ["distance_from_sun_1e6_km", "khoảng cách tới Mặt Trời", "distance from the Sun", "× 10^6 km", "xa nhất", "gần nhất", "farthest", "closest"],
  ["orbital_period_days", "chu kỳ quỹ đạo (độ dài một năm)", "orbital period (length of year)", "ngày|days", "dài nhất", "ngắn nhất", "longest", "shortest"],
  ["rotation_period_h", "chu kỳ tự quay (giá trị tuyệt đối)", "rotation period (absolute value)", "giờ|hours", "chậm nhất", "nhanh nhất", "slowest", "fastest"],
  ["mean_temperature_c", "nhiệt độ trung bình", "mean temperature", "°C", "nóng nhất", "lạnh nhất", "hottest", "coldest"],
  ["moons", "số mặt trăng", "number of moons", "", "nhiều nhất", "ít nhất", "most", "fewest"],
];
function renderComparison(lang) {
  const sec = RANKS.map(([key, vi, en, u, hiVi, loVi, hiEn, loEn]) => {
    const abs = key === "rotation_period_h";
    const list = PLANETS.map((p) => ({ p, v: bodies[p].data[key] })).sort((a, b) => (abs ? Math.abs(b.v) - Math.abs(a.v) : b.v - a.v));
    const f = (x) => `${NAMES[x.p][lang]} (${num(x.v)}${unit(u, lang) ? " " + unit(u, lang) : ""})`;
    const hi = list[0], lo = list[list.length - 1];
    const label = lang === "vi" ? vi : en;
    const head = lang === "vi"
      ? `Hành tinh có ${label} ${hiVi}: ${f(hi)}. Hành tinh có ${label} ${loVi}: ${f(lo)}.`
      : `Planet with the ${hiEn} ${label}: ${f(hi)}. Planet with the ${loEn} ${label}: ${f(lo)}.`;
    return `## ${lang === "vi" ? "Xếp hạng theo" : "Ranked by"} ${label}\n\n${head}\n\n${list.map((x, i) => `${i + 1}. ${f(x)}`).join("\n")}\n`;
  });
  const retro = ["venus", "uranus", "pluto"].filter((s) => bodies[s].data.rotation_period_h < 0);
  const retroSec = lang === "vi"
    ? `## Quay ngược chiều (nghịch hành)\n\nCác thiên thể quay quanh trục theo chiều ngược lại so với phần lớn: ${retro.map((s) => NAMES[s].vi).join(", ")} (chu kỳ tự quay âm trong số liệu NASA).\n`
    : `## Retrograde rotation\n\nBodies that rotate in the opposite direction to most others: ${retro.map((s) => NAMES[s].en).join(", ")} (negative rotation period in the NASA data).\n`;
  const title = lang === "vi" ? "So sánh các hành tinh" : "Planet comparison";
  const intro = lang === "vi"
    ? "Bảng xếp hạng 8 hành tinh (không gồm Mặt Trăng, Sao Diêm Vương) tính từ số liệu NASA Planetary Fact Sheet, dùng để trả lời câu hỏi so sánh như hành tinh nào lớn nhất, nóng nhất, nhiều mặt trăng nhất."
    : "Rankings of the 8 planets (excluding the Moon and Pluto) computed from the NASA Planetary Fact Sheet, for comparison questions such as which planet is the largest, hottest or has the most moons.";
  const fm = {
    id: "concept.planet-comparison", type: "concept", title, lang,
    tags: ["comparison", "ranking", "planets", "so sánh", "xếp hạng"],
    updated: today, generated: true, links: PLANETS.map((p) => `body.${p}`),
    source: [{ name: "NASA NSSDCA Planetary Fact Sheet (derived rankings)", url: BASE, retrieved }],
    license: "Public domain (NASA). Credit: NASA/NSSDCA, Dr. David R. Williams",
  };
  return `---\n${yamlStringify(fm)}---\n\n# ${title}\n\n${intro}\n\n${sec.join("\n")}\n${retroSec}`;
}

import { stringify as yamlStringify } from "yaml";
let written = 0, skipped = 0;
for (const slug of Object.keys(NAMES)) {
  for (const lang of ["vi", "en"]) {
    const file = join(root, "corpus", "bodies", `${slug}.${lang}.md`);
    if (existsSync(file) && readDoc(file).fm?.generated !== true) { console.warn(`skip hand-written ${file}`); skipped++; continue; }
    writeFileSync(file, render(slug, lang));
    written++;
  }
}
for (const lang of ["vi", "en"]) {
  mkdirSync(join(root, "corpus", "concepts"), { recursive: true });
  const file = join(root, "corpus", "concepts", `planet-comparison.${lang}.md`);
  if (existsSync(file) && readDoc(file).fm?.generated !== true) { skipped++; continue; }
  writeFileSync(file, renderComparison(lang));
  written++;
}
console.log(`wrote ${written} docs, skipped ${skipped}`);
