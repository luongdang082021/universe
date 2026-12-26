// Fits mean motion, mean anomaly at epoch and precession directions of the JPL mean elements
// (sources/jpl-sat/satellites.json) against Horizons vectors (sources/jpl-horizons/satellite-vectors.json), 1950-2050.
// The mean elements are rounded (e.g. Phobos period has 4 digits: 10^-4 relative = several orbits over 50 years),
// so the published periods alone cannot keep the phase. Writes the fit and its residuals back into satellites.json.
// Usage: node tools/fit-satellites.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";
import { satellitePosition } from "../web/src/ephemeris.js";

const satPath = join(root, "sources", "jpl-sat", "satellites.json");
const doc = JSON.parse(readFileSync(satPath, "utf8"));
const ref = JSON.parse(readFileSync(join(root, "sources", "jpl-horizons", "satellite-vectors.json"), "utf8")).satellites;
const unwrap = (a, prev) => a - 2 * Math.PI * Math.round((a - prev) / (2 * Math.PI));

function residuals(s, samples) {
  // angle between truth and model within the model's instantaneous orbital plane
  return samples.map(([jd, x, y, z]) => {
    const m = satellitePosition(s, jd), m2 = satellitePosition(s, jd + 1e-3);
    const v = m2.map((c, i) => c - m[i]);
    const nrm = [m[1] * v[2] - m[2] * v[1], m[2] * v[0] - m[0] * v[2], m[0] * v[1] - m[1] * v[0]];
    const nl = Math.hypot(...nrm), rl = Math.hypot(...m);
    const n = nrm.map((c) => c / nl), xh = m.map((c) => c / rl);
    const yh = [n[1] * xh[2] - n[2] * xh[1], n[2] * xh[0] - n[0] * xh[2], n[0] * xh[1] - n[1] * xh[0]];
    const t = [x, y, z];
    return Math.atan2(t[0] * yh[0] + t[1] * yh[1] + t[2] * yh[2], t[0] * xh[0] + t[1] * xh[1] + t[2] * xh[2]);
  });
}
function linfit(ts, ys) {
  const n = ts.length, mt = ts.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  let sxy = 0, sxx = 0;
  ts.forEach((t, i) => { sxy += (t - mt) * (ys[i] - my); sxx += (t - mt) ** 2; });
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mt };
}
function errors(s, samples) {
  let maxFrac = 0, sumSq = 0;
  for (const [jd, x, y, z] of samples) {
    const m = satellitePosition(s, jd);
    const d = Math.hypot(m[0] - x, m[1] - y, m[2] - z);
    maxFrac = Math.max(maxFrac, d / s.a_km);
    sumSq += (d / s.a_km) ** 2;
  }
  return { max_frac_a: maxFrac, rms_frac_a: Math.sqrt(sumSq / samples.length) };
}

// Fit window: the simulation is mostly used around the present, and several satellites have long-period resonant
// librations (Mimas ~70 yr, Hyperion, Triton) that a linear mean motion cannot follow over 100 years.
const WIN = [Date.parse("2000-01-01T00:00:00Z") / 86400000 + 2440587.5, Date.parse("2050-01-01T00:00:00Z") / 86400000 + 2440587.5];
const full = process.argv.includes("--full");

// Fits n (mean longitude rate) and M at epoch for fixed precession periods; returns the fitted copy and its errors.
function fitPhase(s0, samples) {
  const s = { ...s0 };
  const ts = samples.map((p) => p[0] - s.epoch_jd);
  for (let it = 0; it < 3; it++) {
    const r = residuals(s, samples);
    // coherent search for the rate error: the right value makes exp(i (r - dn t)) add up (the 300 d sampling aliases rates beyond +-0.6 deg/day)
    let bestDn = 0, bestC = -1;
    const span = it === 0 ? 0.6 : 0.02, stepDn = it === 0 ? 0.0004 : 0.00002;
    for (let dn = -span; dn <= span; dn += stepDn) {
      let c = 0, q = 0;
      for (let k = 0; k < r.length; k++) { const a = r[k] - ((dn * Math.PI) / 180) * ts[k]; c += Math.cos(a); q += Math.sin(a); }
      const coh = Math.hypot(c, q);
      if (coh > bestC) { bestC = coh; bestDn = dn; }
    }
    s.n_deg_day += bestDn;
    const r2 = residuals(s, samples);
    const un = [r2[0]];
    for (let i = 1; i < r2.length; i++) un.push(unwrap(r2[i], un[i - 1]));
    const { slope, intercept } = linfit(ts, un);
    s.n_deg_day += (slope * 180) / Math.PI;
    s.M_deg += (intercept * 180) / Math.PI;
  }
  return { s, e: errors(s, samples) };
}
// Physical default: precession rates as published, direction +-1 (the table gives magnitudes only). Only when that leaves an rms
// error above 5% of a (Triton, Mimas, Hyperion, Phoebe) scan signed multiples of each period (scale -2.5..2.5): an empirical fit
// for the fit window, not a measurement of the precession. Satellites that still stay above 5% are flagged in the corpus.
const SIGNS = [-1, 1];
const SCALES = []; for (let k = -2.5; k <= 2.5001; k += 0.25) SCALES.push(Number(k.toFixed(2)));
for (const [slug, s0] of Object.entries(doc.satellites)) {
  const all = ref[slug];
  const samples = full ? all : all.filter((p) => p[0] >= WIN[0] && p[0] <= WIN[1]);
  const base = { ...s0, papsis_yr: s0.papsis_yr_jpl ?? s0.papsis_yr, pnode_yr: s0.pnode_yr_jpl ?? s0.pnode_yr };
  const jpl = { papsis_yr: base.papsis_yr, pnode_yr: base.pnode_yr };
  let best = null;
  const trySet = (kn, ka) => {
    const s = { ...base, pnode_yr: jpl.pnode_yr ? jpl.pnode_yr / kn : jpl.pnode_yr, papsis_yr: jpl.papsis_yr ? jpl.papsis_yr / ka : jpl.papsis_yr };
    if ((jpl.pnode_yr && !kn) || (jpl.papsis_yr && !ka)) return;
    const f = fitPhase(s, samples);
    if (!best || f.e.rms_frac_a < best.e.rms_frac_a) best = { ...f, kn, ka };
  };
  for (const kn of jpl.pnode_yr ? SIGNS : [1]) for (const ka of jpl.papsis_yr ? SIGNS : [1]) trySet(kn, ka);
  if (best.e.rms_frac_a > 0.05) {
    for (const kn of jpl.pnode_yr ? SCALES : [1]) trySet(kn, best.ka);
    const kn0 = best.kn;
    for (const ka of jpl.papsis_yr ? SCALES : [1]) trySet(kn0, ka);
  }
  const { s, e } = best;
  Object.assign(doc.satellites[slug], {
    n_deg_day: s.n_deg_day, M_deg: ((s.M_deg % 360) + 360) % 360, papsis_yr_jpl: jpl.papsis_yr, pnode_yr_jpl: jpl.pnode_yr, papsis_yr: s.papsis_yr, pnode_yr: s.pnode_yr,
    fit: { span: full ? "1950-2050" : "2000-2050", samples: samples.length, node_rate_scale: best.kn, apsis_rate_scale: best.ka,
      rms_frac_a: Number(e.rms_frac_a.toPrecision(3)), max_frac_a: Number(e.max_frac_a.toPrecision(3)) },
  });
  console.log(`${slug.padEnd(10)} node x${best.kn} apsis x${best.ka}  rms ${(e.rms_frac_a * 100).toFixed(2)}% a  max ${(e.max_frac_a * 100).toFixed(2)}% a`);
}
writeFileSync(satPath, JSON.stringify(doc, null, 1) + "\n");
