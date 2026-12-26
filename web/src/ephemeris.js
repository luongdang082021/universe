// Keplerian ephemeris from the JPL "Approximate Positions of the Planets" Table 1 elements
// (valid 1800-2050 AD, mean ecliptic & equinox of J2000). Pure functions, no DOM.
// `elements` shape: { a:[v0,rate], e:[...], I:[...], L:[...], long_peri:[...], long_node:[...] }
// (angles in degrees, rates per Julian century) as exported in bodies.json -> data.elements.
const RAD = Math.PI / 180;
export const J2000 = 2451545.0;
export const VALID_FROM_JD = 2378496.5; // 1800-01-01
export const VALID_TO_JD = 2469807.5; // 2050-01-01
const at = (pair, T) => pair[0] + pair[1] * T;

export function jdFromDate(date) { return date.getTime() / 86400000 + 2440587.5; }
export function dateFromJd(jd) { return new Date((jd - 2440587.5) * 86400000); }
export function inValidRange(jd) { return jd >= VALID_FROM_JD && jd <= VALID_TO_JD; }

// Solve Kepler's equation E - e sin E = M (M in radians) by Newton iteration.
export function solveKepler(M, e) {
  M = ((M + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  // f(E) = E - e sin E - M is increasing on [-pi, pi] and changes sign there, so keep a bracket and
  // fall back to bisection whenever a Newton step leaves it (plain Newton diverges for e near 1, e.g. Halley 0.968).
  let lo = -Math.PI, hi = Math.PI;
  let E = e < 0.8 ? M : Math.sign(M || 1) * Math.PI;
  for (let i = 0; i < 100; i++) {
    const f = E - e * Math.sin(E) - M;
    if (f > 0) hi = E; else lo = E;
    let next = E - f / (1 - e * Math.cos(E));
    if (!(next > lo && next < hi)) next = (lo + hi) / 2;
    if (Math.abs(next - E) < 1e-14) { E = next; break; }
    E = next;
  }
  return E;
}

// Orbital elements at a Julian date, in radians / au.
export function elementsAt(elements, jd) {
  const T = (jd - J2000) / 36525;
  const a = at(elements.a, T), e = at(elements.e, T), I = at(elements.I, T) * RAD;
  const L = at(elements.L, T), peri = at(elements.long_peri, T), node = at(elements.long_node, T);
  return { a, e, I, node: node * RAD, omega: (peri - node) * RAD, M: (L - peri) * RAD };
}

// Heliocentric position (au) in the ecliptic J2000 frame, z toward the north ecliptic pole.
export function heliocentricPosition(elements, jd) {
  const { a, e, I, node, omega, M } = elementsAt(elements, jd);
  const E = solveKepler(M, e);
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cw = Math.cos(omega), sw = Math.sin(omega), cO = Math.cos(node), sO = Math.sin(node), cI = Math.cos(I), sI = Math.sin(I);
  return [
    (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    sw * sI * xp + cw * sI * yp,
  ];
}

// Points along the orbit ellipse at the elements of a given date (for drawing the path).
export function orbitPath(elements, jd, n = 256) {
  const { a, e, I, node, omega } = elementsAt(elements, jd);
  const cw = Math.cos(omega), sw = Math.sin(omega), cO = Math.cos(node), sO = Math.sin(node), cI = Math.cos(I), sI = Math.sin(I);
  return Array.from({ length: n }, (_, k) => {
    const E = (k / n) * 2 * Math.PI;
    const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
    return [
      (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
      (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
      sw * sI * xp + cw * sI * yp,
    ];
  });
}

// Simplified Moon: Keplerian ellipse around Earth from the fact-sheet values. The node/phase are
// ILLUSTRATIVE (not an ephemeris): only distance, eccentricity, inclination and period are real.
export function moonPosition({ a_au, e, incDeg, periodDays, phase0 = 0, nodeDeg = 0 }, jd) {
  const M = phase0 + (2 * Math.PI * (jd - J2000)) / periodDays;
  const E = solveKepler(M, e);
  const xp = a_au * (Math.cos(E) - e), yp = a_au * Math.sqrt(1 - e * e) * Math.sin(E);
  const I = incDeg * RAD, O = nodeDeg * RAD;
  return [
    Math.cos(O) * xp - Math.sin(O) * Math.cos(I) * yp,
    Math.sin(O) * xp + Math.cos(O) * Math.cos(I) * yp,
    Math.sin(I) * yp,
  ];
}

// ---- osculating two-body orbits (comets, asteroids): elements at an epoch, propagated with mean motion only.
// Accurate near the epoch; planetary perturbations are ignored (stated in the corpus docs).
const GAUSS_DEG_PER_DAY = 0.9856076686; // mean motion of a = 1 au (k * 180/pi)
function rotateToEcliptic(xp, yp, I, node, omega) {
  const cw = Math.cos(omega), sw = Math.sin(omega), cO = Math.cos(node), sO = Math.sin(node), cI = Math.cos(I), sI = Math.sin(I);
  return [
    (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    sw * sI * xp + cw * sI * yp,
  ];
}
export function meanMotionDegPerDay(a_au, period_days) { return period_days ? 360 / period_days : GAUSS_DEG_PER_DAY / Math.pow(a_au, 1.5); }

// o: { semi_major_axis_au, eccentricity, inclination_deg, node_deg, arg_perihelion_deg, mean_anomaly_deg, epoch_jd, period_days? }
export function osculatingPosition(o, jd) {
  const n = meanMotionDegPerDay(o.semi_major_axis_au, o.period_days);
  const M = (o.mean_anomaly_deg + n * (jd - o.epoch_jd)) * RAD;
  const E = solveKepler(M, o.eccentricity);
  const a = o.semi_major_axis_au, e = o.eccentricity;
  return rotateToEcliptic(a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E), o.inclination_deg * RAD, o.node_deg * RAD, o.arg_perihelion_deg * RAD);
}
export function osculatingPath(o, n = 512) {
  const a = o.semi_major_axis_au, e = o.eccentricity;
  return Array.from({ length: n }, (_, k) => {
    const E = (k / n) * 2 * Math.PI;
    return rotateToEcliptic(a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E), o.inclination_deg * RAD, o.node_deg * RAD, o.arg_perihelion_deg * RAD);
  });
}

// Many asteroids at once: rows of [a, e, i, node, argPeri, M0] (deg) at epochJd -> out = Float32Array(3 * rows.length), au.
export function propagateSample(rows, epochJd, jd, out) {
  const dt = jd - epochJd;
  for (let k = 0; k < rows.length; k++) {
    const [a, e, i, node, w, m0] = rows[k];
    const E = solveKepler((m0 + (GAUSS_DEG_PER_DAY / Math.pow(a, 1.5)) * dt) * RAD, e);
    const p = rotateToEcliptic(a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E), i * RAD, node * RAD, w * RAD);
    out[3 * k] = p[0]; out[3 * k + 1] = p[1]; out[3 * k + 2] = p[2];
  }
  return out;
}

// ---- planetary satellites (Phase 7): JPL "Planetary Satellite Mean Elements" at J2000 + precession rates.
// s: { a_km, e, w_deg, M_deg, i_deg, node_deg, n_deg_day (mean longitude rate), papsis_yr, pnode_yr, frame: "ecliptic" | "laplace", pole_ra_deg, pole_dec_deg,
//      }  papsis_yr / pnode_yr are SIGNED precession periods (fitted, see tools/fit-satellites.mjs and design.satellites)
// Returns the position (km) relative to the parent planet's centre, in the heliocentric ecliptic J2000 axes.
// Mean elements are NOT an ephemeris: errors are documented per satellite in design.satellites.
const OBLIQ_J2000 = 23.4392911 * RAD;
export function satellitePosition(s, jd, meanAnomalyRad = null) {
  const t = jd - (s.epoch_jd ?? J2000);
  // n_deg_day is the rate of the MEAN LONGITUDE (360 / sidereal period); the mean anomaly rate is that minus the apsis and node rates.
  const wRate = s.papsis_yr ? 360 / (365.25 * s.papsis_yr) : 0; // signed periods: negative = angle decreases
  const nodeRate = s.pnode_yr ? 360 / (365.25 * s.pnode_yr) : 0;
  const M = meanAnomalyRad ?? (s.M_deg + (s.n_deg_day - wRate - nodeRate) * t) * RAD;
  const w = (s.w_deg + wRate * t) * RAD;
  const node = (s.node_deg + nodeRate * t) * RAD;
  const E = solveKepler(M, s.e);
  const [x, y, z] = rotateToEcliptic(s.a_km * (Math.cos(E) - s.e), s.a_km * Math.sqrt(1 - s.e * s.e) * Math.sin(E), s.i_deg * RAD, node, w);
  if (s.frame === "ecliptic") return [x, y, z];
  // Laplace-plane frame -> ICRF equator: Rz(ra + 90°) Rx(90° - dec); then equator -> ecliptic: Rx(-obliquity)
  const a = (s.pole_ra_deg + 90) * RAD, b = (90 - s.pole_dec_deg) * RAD;
  const y1 = y * Math.cos(b) - z * Math.sin(b), z1 = y * Math.sin(b) + z * Math.cos(b);
  const x2 = x * Math.cos(a) - y1 * Math.sin(a), y2 = x * Math.sin(a) + y1 * Math.cos(a);
  return [x2, y2 * Math.cos(OBLIQ_J2000) + z1 * Math.sin(OBLIQ_J2000), -y2 * Math.sin(OBLIQ_J2000) + z1 * Math.cos(OBLIQ_J2000)];
}

// The satellite's current (mean) orbit as n points evenly spaced in mean anomaly, km, parent-relative ecliptic axes.
export function satellitePath(s, jd, n = 96) {
  return Array.from({ length: n }, (_, k) => satellitePosition(s, jd, (k / n) * 2 * Math.PI));
}
