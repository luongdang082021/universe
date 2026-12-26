// JPL Small-Body Database -> real orbit data for Phase 4 visuals:
//   * Halley's Comet (1P) osculating elements        -> corpus doc body.halley-comet.orbit
//   * 1500 main-belt asteroids (a 2.1-3.3 au) sample -> corpus doc body.asteroid-belt.sample (+ sources/jpl-sbdb/main-belt-sample.json)
// Usage: node tools/ingest-small-bodies.mjs [--offline]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { stringify } from "yaml";
import { root } from "./lib/corpus.mjs";

const dir = join(root, "sources", "jpl-sbdb");
mkdirSync(dir, { recursive: true });
const UA = { "User-Agent": "universe-corpus-builder/0.1" };
const today = new Date().toLocaleDateString("sv-SE");
const offline = process.argv.includes("--offline");
const SBDB = "https://ssd-api.jpl.nasa.gov/sbdb.api", QUERY = "https://ssd-api.jpl.nasa.gov/sbdb_query.api";
const SAMPLE = 1500;

if (!offline) {
  const h = new URL(SBDB);
  h.search = new URLSearchParams({ sstr: "1P", "full-prec": "1" });
  const hr = await fetch(h, { headers: UA });
  if (!hr.ok) throw new Error(`SBDB 1P: HTTP ${hr.status}`);
  writeFileSync(join(dir, "halley.json"), JSON.stringify(await hr.json()) + "\n");
  const q = new URL(QUERY);
  q.search = new URLSearchParams({ fields: "a,e,i,om,w,ma,epoch", "sb-kind": "a", "full-prec": "1", limit: String(SAMPLE), "sb-cdata": JSON.stringify({ AND: ["a|RG|2.1|3.3"] }) });
  const qr = await fetch(q, { headers: UA });
  if (!qr.ok) throw new Error(`SBDB query: HTTP ${qr.status}`);
  writeFileSync(join(dir, "main-belt-raw.json"), JSON.stringify(await qr.json()) + "\n");
  writeFileSync(join(dir, "meta.json"), JSON.stringify({ retrieved: today }) + "\n");
}
const retrieved = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8")).retrieved;

// ---- Halley
const hj = JSON.parse(readFileSync(join(dir, "halley.json"), "utf8"));
const el = Object.fromEntries(hj.orbit.elements.map((e) => [e.name, Number(e.value)]));
const epoch = Number(hj.orbit.epoch);
for (const k of ["e", "a", "q", "i", "om", "w", "ma", "per", "tp"]) if (!Number.isFinite(el[k])) throw new Error(`Halley: missing ${k}`);
if (!Number.isFinite(epoch)) throw new Error("Halley: missing epoch");
const halley = {
  epoch_jd: epoch, eccentricity: el.e, semi_major_axis_au: el.a, perihelion_au: el.q, inclination_deg: el.i,
  node_deg: el.om, arg_perihelion_deg: el.w, mean_anomaly_deg: el.ma, period_days: el.per, perihelion_time_jd: el.tp,
};

// ---- belt sample (rounded to keep the file small; 1e-4 au / 1e-3 deg is far below visual precision)
const raw = JSON.parse(readFileSync(join(dir, "main-belt-raw.json"), "utf8"));
const r5 = (v) => Math.round(Number(v) * 1e5) / 1e5;
const rows = raw.data.map((r) => r.slice(0, 6).map(r5));
const epochs = new Set(raw.data.map((r) => r[6]));
if (epochs.size !== 1) throw new Error(`belt sample has ${epochs.size} different epochs`);
const beltEpoch = Number([...epochs][0]);
writeFileSync(join(dir, "main-belt-sample.json"), JSON.stringify({ epoch_jd: beltEpoch, columns: ["a_au", "e", "i_deg", "node_deg", "arg_perihelion_deg", "mean_anomaly_deg"], rows }) + "\n");

const src = [{ name: "NASA/JPL Small-Body Database (SBDB) API", url: "https://ssd-api.jpl.nasa.gov/doc/sbdb.html", retrieved }];
const license = "Public domain (NASA/JPL-Caltech)";
const write = (file, fm, body) => writeFileSync(join(root, "corpus", "bodies", file), `---\n${stringify(fm)}---\n\n${body}\n`);
const T = {
  vi: {
    h: "Quỹ đạo sao chổi Halley (1P)", hb: (d) => `Yếu tố quỹ đạo thật của sao chổi Halley (1P/Halley) tại thời điểm tham chiếu JD ${d.epoch_jd} (nguồn: JPL SBDB). Độ lệch tâm ${d.eccentricity}, bán kính quỹ đạo lớn ${d.semi_major_axis_au} au, cận điểm ${d.perihelion_au} au, độ nghiêng ${d.inclination_deg}° (quỹ đạo nghịch hành, ngược chiều các hành tinh), chu kỳ ${d.period_days} ngày. Mô phỏng truyền các yếu tố này bằng chuyển động Kepler hai vật thể, không tính nhiễu loạn của các hành tinh.`,
    b: "Mẫu tiểu hành tinh vành đai chính", bb: (n, e) => `${n} tiểu hành tinh có bán kính quỹ đạo lớn từ 2,1 đến 3,3 au, lấy từ JPL SBDB (các thiên thể đánh số thấp nhất trong khoảng đó), yếu tố quỹ đạo tại thời điểm tham chiếu JD ${e}. Dùng để vẽ vành đai tiểu hành tinh bằng vị trí thật. Đây là một mẫu, không phải toàn bộ vành đai (hơn một triệu thiên thể).`,
  },
  en: {
    h: "Halley's Comet (1P) orbit", hb: (d) => `Real orbital elements of Halley's Comet (1P/Halley) at reference epoch JD ${d.epoch_jd} (source: JPL SBDB). Eccentricity ${d.eccentricity}, semi-major axis ${d.semi_major_axis_au} au, perihelion ${d.perihelion_au} au, inclination ${d.inclination_deg}° (retrograde orbit, opposite to the planets), period ${d.period_days} days. The simulation propagates these elements with two-body Kepler motion, without planetary perturbations.`,
    b: "Main-belt asteroid sample", bb: (n, e) => `${n} asteroids with semi-major axis between 2.1 and 3.3 au from JPL SBDB (the lowest-numbered objects in that range), orbital elements at reference epoch JD ${e}. Used to draw the asteroid belt from real positions. This is a sample, not the whole belt (over a million objects).`,
  },
};
for (const lang of ["vi", "en"]) {
  write(`halley-comet.orbit.${lang}.md`, {
    id: "body.halley-comet.orbit", type: "body", title: T[lang].h, lang, tags: ["halley", "comet", "orbit", "sbdb", "sao chổi"], updated: today, generated: true,
    kind: "comet", links: ["body.halley-comet"], source: src, license, data: halley,
  }, `# ${T[lang].h}\n\n${T[lang].hb(halley)}`);
  write(`asteroid-belt.sample.${lang}.md`, {
    id: "body.asteroid-belt.sample", type: "body", title: T[lang].b, lang, tags: ["asteroid", "belt", "sample", "sbdb", "tiểu hành tinh"], updated: today, generated: true,
    kind: "region", links: ["body.asteroid-belt"], source: src, license,
    data: { count: rows.length, epoch_jd: beltEpoch, columns: ["a_au", "e", "i_deg", "node_deg", "arg_perihelion_deg", "mean_anomaly_deg"], file: "sources/jpl-sbdb/main-belt-sample.json" },
  }, `# ${T[lang].b}\n\n${T[lang].bb(rows.length, beltEpoch)}`);
}
console.log(`Halley (e=${halley.eccentricity}, a=${halley.semi_major_axis_au} au), belt sample ${rows.length} rows -> corpus/bodies + sources/jpl-sbdb/`);
