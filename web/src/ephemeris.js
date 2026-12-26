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
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 30; i++) {
    const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= d;
    if (Math.abs(d) < 1e-13) break;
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
