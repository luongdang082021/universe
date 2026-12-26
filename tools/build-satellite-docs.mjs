// sources/jpl-sat/satellites.json (after tools/fit-satellites.mjs) -> corpus/bodies/<slug>.orbit.{vi,en}.md
// Usage: node tools/build-satellite-docs.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stringify } from "yaml";
import { root } from "./lib/corpus.mjs";
import { SATELLITES } from "./lib/satellites.mjs";

const doc = JSON.parse(readFileSync(join(root, "sources", "jpl-sat", "satellites.json"), "utf8"));
const G = 6.6743e-20; // km^3 kg^-1 s^-2
const NOT_SYNCHRONOUS = new Set(["hyperion", "phoebe", "nereid"]); // chaotic / faster / unknown: no spin is simulated
const PARENT_NAME = { earth: ["Trái Đất", "Earth"], mars: ["Sao Hỏa", "Mars"], jupiter: ["Sao Mộc", "Jupiter"], saturn: ["Sao Thổ", "Saturn"], uranus: ["Sao Thiên Vương", "Uranus"], neptune: ["Sao Hải Vương", "Neptune"] };
const tierOf = (rms) => (rms < 0.01 ? "A" : rms < 0.05 ? "B" : "C");
const r = (v, d = 6) => (v === null || v === undefined ? null : Number(Number(v).toPrecision(d)));

for (const meta of SATELLITES) {
  const s = doc.satellites[meta.slug];
  const sat = { frame: s.frame, epoch_jd: r(s.epoch_jd, 10), a_km: s.a_km, e: s.e, w_deg: r(s.w_deg), M_deg: r(s.M_deg, 8), i_deg: s.i_deg, node_deg: s.node_deg,
    n_deg_day: r(s.n_deg_day, 12), papsis_yr: r(s.papsis_yr), pnode_yr: r(s.pnode_yr), ...(s.frame === "laplace" ? { pole_ra_deg: s.pole_ra_deg, pole_dec_deg: s.pole_dec_deg } : {}) };
  const tier = tierOf(s.fit.rms_frac_a);
  const synchronous = !NOT_SYNCHRONOUS.has(meta.slug);
  const isMoon = meta.slug === "moon"; // the NASA fact-sheet document already carries the Moon's physical data
  const physical = isMoon ? {} : {
    diameter_km: r(2 * s.mean_radius_km, 5), mass_1e24_kg: r((s.gm_km3_s2 / G) / 1e24, 4), density_kg_m3: s.density_g_cm3 ? Math.round(s.density_g_cm3 * 1000) : null,
    distance_from_parent_1e6_km: r(s.a_km / 1e6, 5), orbital_period_days: r(s.period_days, 8), orbital_eccentricity: s.e, orbital_inclination_deg: s.i_deg,
  };
  const data = { ...physical, sat, sat_fit: { span: s.fit.span, rms_frac_a: s.fit.rms_frac_a, max_frac_a: s.fit.max_frac_a, tier }, synchronous_rotation: synchronous,
    ...(synchronous ? { rotation_period_h: r(s.period_days * 24, 8) } : {}) };
  for (const k of Object.keys(data)) if (data[k] === null) delete data[k];
  const [pvi, pen] = PARENT_NAME[meta.parent];
  const pct = (v) => (v * 100).toFixed(1);
  const tierVi = { A: "tốt (sai số trung bình dưới 1% bán kính quỹ đạo)", B: "khá (dưới 5%)", C: "thấp (từ 5% trở lên, pha quỹ đạo có thể lệch hàng chục độ)" }[tier];
  const tierEn = { A: "good (RMS error under 1% of the orbital radius)", B: "fair (under 5%)", C: "low (5% or more; the orbital phase can be off by tens of degrees)" }[tier];
  const vi = `# Quỹ đạo của ${meta.name.vi}\n\nQuỹ đạo của ${meta.name.vi} quanh ${pvi} theo yếu tố trung bình của JPL (bán trục lớn ${s.a_km.toLocaleString("en-US")} km, độ lệch tâm ${s.e}, chu kỳ ${s.period_days} ngày, độ nghiêng ${s.i_deg}° so với ${s.frame === "ecliptic" ? "mặt phẳng hoàng đạo" : s.pole_ra_deg ? "mặt phẳng Laplace/xích đạo của hành tinh" : "mặt phẳng tham chiếu"}). Yếu tố trung bình chỉ mô tả hình dạng và hướng quỹ đạo, JPL cảnh báo không dùng để tính lịch thiên văn: vị trí trong mô phỏng được hiệu chỉnh (tốc độ góc trung bình và tiến động) so với Horizons trong giai đoạn 2000-2050 và lệch trung bình ${pct(s.fit.rms_frac_a)}% bán kính quỹ đạo (tối đa ${pct(s.fit.max_frac_a)}%). Độ chính xác: ${tierVi}. ${synchronous ? "Mặt trăng được mô phỏng quay đồng bộ (luôn hướng một mặt về hành tinh)." : "Chuyển động tự quay không được mô phỏng."}`;
  const en = `# Orbit of ${meta.name.en}\n\nOrbit of ${meta.name.en} around ${pen} from JPL mean elements (semi-major axis ${s.a_km.toLocaleString("en-US")} km, eccentricity ${s.e}, period ${s.period_days} days, inclination ${s.i_deg}° to the ${s.frame === "ecliptic" ? "ecliptic" : "planet's Laplace/equatorial plane"}). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by ${pct(s.fit.rms_frac_a)}% of the orbital radius on average (max ${pct(s.fit.max_frac_a)}%). Accuracy: ${tierEn}. ${synchronous ? "The moon is simulated as tidally locked (always facing its planet)." : "Its spin is not simulated."}`;
  for (const [lang, text, title] of [["vi", vi, `Quỹ đạo của ${meta.name.vi}`], ["en", en, `Orbit of ${meta.name.en}`]]) {
    const fm = {
      id: `body.${meta.slug}.orbit`, type: "body", title, lang, tags: [...new Set([meta.slug, "moon", "orbit", "jpl", lang === "vi" ? "mặt trăng" : "satellite"])],
      updated: new Date().toLocaleDateString("sv-SE"), generated: true, kind: "moon", links: [`body.${meta.parent}`, `body.${meta.slug}`],
      source: [{ name: doc.source.name, url: doc.source.url, retrieved: doc.source.retrieved }],
      license: `Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons (${s.fit.span}).`, data,
    };
    writeFileSync(join(root, "corpus", "bodies", `${meta.slug}.orbit.${lang}.md`), `---\n${stringify(fm)}---\n\n${text}\n`);
  }
}
console.log(`wrote ${SATELLITES.length * 2} documents`);
