// Accuracy gate (Phase 3): our Kepler model vs JPL Horizons reference vectors, offline.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { heliocentricPosition, solveKepler, inValidRange, moonPosition, osculatingPosition, osculatingPath, propagateSample } from "./ephemeris.js";

const load = (p) => JSON.parse(readFileSync(new URL(`../../sources/${p}`, import.meta.url), "utf8"));
const elems = load("jpl-ssd/elements.json");
const ref = load("jpl-horizons/reference-vectors.json");
const norm = (v) => Math.hypot(...v);
const ARCSEC = Math.PI / 180 / 3600;
const lon = (v) => Math.atan2(v[1], v[0]);
const angDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

test("Kepler solver satisfies E - e sin E = M", () => {
  for (const e of [0, 0.0167, 0.2056, 0.6, 0.95])
    for (const M of [-3, -1, 0, 0.5, 2, 3.1]) {
      const E = solveKepler(M, e);
      assert.ok(Math.abs(E - e * Math.sin(E) - M) < 1e-10, `e=${e} M=${M}`);
    }
});

// Gate: longitude error <= max(2 x JPL nominal, 100") and radial error < 0.5%.
// Measured errors (see design.ephemeris-accuracy) are below JPL's nominal values for the inner planets
// and Jupiter, about equal for Saturn (611" vs 600"), and above them for Uranus (77") and Neptune (45"),
// still far below anything visible in the simulation.
for (const [slug, rows] of Object.entries(ref.planets)) {
  test(`${slug}: position agrees with Horizons within tolerance`, () => {
    const tol = Math.max(2 * elems.nominal_longitude_error_arcsec[slug], 100) * ARCSEC;
    for (const r of rows) {
      const date = ref.epochs.find((e) => Math.abs(e.jd - r.jd) < 1e-3).date;
      assert.ok(inValidRange(r.jd), `epoch ${date} outside table validity`);
      const p = heliocentricPosition(elems.planets[slug], r.jd);
      const dLon = angDiff(lon(p), lon(r.xyz_au));
      const dRad = Math.abs(norm(p) - norm(r.xyz_au)) / norm(r.xyz_au);
      assert.ok(dLon <= tol, `${slug} ${date}: longitude error ${(dLon / ARCSEC).toFixed(1)}" > ${(tol / ARCSEC).toFixed(0)}"`);
      assert.ok(dRad < 0.005, `${slug} ${date}: radial error ${(dRad * 100).toFixed(3)}%`);
    }
  });
}

test("Moon stays within its apsides", () => {
  const m = { a_au: 0.384e6 / 149597870.7, e: 0.055, incDeg: 5.1, periodDays: 27.3 };
  for (let d = 0; d < 60; d += 3) {
    const r = norm(moonPosition(m, 2451545 + d));
    assert.ok(r >= m.a_au * (1 - m.e) * 0.999 && r <= m.a_au * (1 + m.e) * 1.001);
  }
});

// ---- small bodies, from the corpus-generated JPL SBDB data (sources/jpl-sbdb)
const halleyDoc = readFileSync(new URL("../../corpus/bodies/halley-comet.orbit.en.md", import.meta.url), "utf8");
const halley = Object.fromEntries([...halleyDoc.matchAll(/^  (\w+): ([-\d.e]+)$/gm)].map((m) => [m[1], Number(m[2])]));
const halleyElems = { semi_major_axis_au: halley.semi_major_axis_au, eccentricity: halley.eccentricity, inclination_deg: halley.inclination_deg, node_deg: halley.node_deg, arg_perihelion_deg: halley.arg_perihelion_deg, mean_anomaly_deg: halley.mean_anomaly_deg, epoch_jd: halley.epoch_jd, period_days: halley.period_days };

test("Halley: distance equals the perihelion distance at the perihelion time, aphelion distance half a period later", () => {
  assert.ok(Math.abs(norm(osculatingPosition(halleyElems, halley.perihelion_time_jd)) - halley.perihelion_au) < 1e-3);
  const Q = halley.semi_major_axis_au * (1 + halley.eccentricity);
  assert.ok(Math.abs(norm(osculatingPosition(halleyElems, halley.perihelion_time_jd + halley.period_days / 2)) - Q) < 0.05);
});
test("Halley: perihelion in Feb 1986 (JD 2446470) matches the known 1986 passage", () => {
  assert.ok(Math.abs(halley.perihelion_time_jd - 2446469.97) < 0.1);
});
test("osculating path stays on the ellipse (r between q and Q)", () => {
  const q = halley.semi_major_axis_au * (1 - halley.eccentricity), Q = halley.semi_major_axis_au * (1 + halley.eccentricity);
  for (const p of osculatingPath(halleyElems, 64)) { const r = norm(p); assert.ok(r >= q * 0.999 && r <= Q * 1.001); }
});
test("belt sample: every asteroid stays between its perihelion and aphelion", () => {
  const sample = JSON.parse(readFileSync(new URL("../../sources/jpl-sbdb/main-belt-sample.json", import.meta.url), "utf8"));
  const out = propagateSample(sample.rows, sample.epoch_jd, sample.epoch_jd + 5000, new Float32Array(3 * sample.rows.length));
  sample.rows.forEach(([a, e], k) => {
    const r = Math.hypot(out[3 * k], out[3 * k + 1], out[3 * k + 2]);
    assert.ok(r >= a * (1 - e) - 1e-3 && r <= a * (1 + e) + 1e-3, `asteroid ${k}`);
  });
  assert.equal(sample.rows.length, 1500);
});

test("Kepler solver converges for any mean anomaly, including e near 1", () => {
  for (const e of [0, 0.2, 0.7, 0.9, 0.968, 0.99]) {
    for (let k = 0; k <= 720; k++) {
      const M = (k / 720) * 4 * Math.PI - 2 * Math.PI;
      const E = solveKepler(M, e);
      const Mw = ((M + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      assert.ok(Math.abs(E - e * Math.sin(E) - Mw) < 1e-10, `e=${e} M=${M}`);
    }
  }
});

test("Halley moves continuously: one-second steps are tiny at any date (regression: Newton diverged)", () => {
  const o = halleyElems;
  for (const jd0 of [2446000, 2455000, 2461371, 2466000, 2470000]) {
    let prev = null, max = 0;
    for (let i = 0; i < 2000; i++) {
      const p = osculatingPosition(o, jd0 + i / 86400);
      if (prev) max = Math.max(max, Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]));
      prev = p;
    }
    assert.ok(max < 1e-6, `jd ${jd0}: max 1-s step ${max} au`); // < ~150 km per second
  }
});

// ---- Phase 7: satellites vs JPL Horizons (offline reference, 2000-2050, vectors relative to the parent planet)
import { satellitePosition } from "./ephemeris.js";
const sats = load("jpl-sat/satellites.json").satellites;
const satRef = load("jpl-horizons/satellite-vectors.json").satellites;
const WIN = [Date.parse("2000-01-01T00:00:00Z") / 86400000 + 2440587.5, Date.parse("2050-01-01T00:00:00Z") / 86400000 + 2440587.5];
for (const [slug, s] of Object.entries(sats)) {
  test(`satellite ${slug}: within the documented error against Horizons (2000-2050)`, () => {
    let max = 0;
    for (const [jd, x, y, z] of satRef[slug].filter((p) => p[0] >= WIN[0] && p[0] <= WIN[1])) {
      const m = satellitePosition(s, jd);
      max = Math.max(max, Math.hypot(m[0] - x, m[1] - y, m[2] - z) / s.a_km);
    }
    assert.ok(max <= s.fit.max_frac_a * 1.05 + 1e-4, `${slug}: ${max} vs documented ${s.fit.max_frac_a}`);
    if (s.fit.rms_frac_a < 0.05) assert.ok(max < 0.08, `${slug}: ${max}`); // tiers A/B stay within 8% of the orbital radius
  });
}
test("satellites: the orbit radius stays within a(1-e)..a(1+e) and the period matches the mean motion", () => {
  for (const [slug, s] of Object.entries(sats)) {
    for (let k = 0; k < 50; k++) {
      const r = Math.hypot(...satellitePosition(s, 2460000 + k * 7.3));
      assert.ok(r >= s.a_km * (1 - s.e) * 0.999 && r <= s.a_km * (1 + s.e) * 1.001, `${slug} r=${r}`);
    }
  }
});
