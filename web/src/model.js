// Pure simulation model: no DOM, no three.js. Unit-tested in model.test.js.
// All physical inputs come from bodies.json (generated from the corpus).

export const TAU = Math.PI * 2;

// COMPRESSED scale (Phase 2 only). Real distances/sizes differ by orders of magnitude, so both
// are compressed and the UI must say so (design.principles #3). True scale arrives in Phase 3.
const MERCURY_DIST = 57.9; // 10^6 km, reference point of the distance mapping
export function distanceToScene(distance1e6km) {
  return 12 * Math.sqrt(distance1e6km / MERCURY_DIST);
}
export function radiusToScene(diameterKm, kind) {
  if (kind === "star") return 5; // the Sun at compressed scale would swallow the inner planets
  return 0.35 * Math.pow(diameterKm / 1000, 0.45);
}

// Circular orbit (eccentricity arrives with Kepler in Phase 3). Counter-clockwise seen from +Y.
// angle0 is an ILLUSTRATIVE start phase, not an ephemeris position (Phase 3 replaces it).
export function orbitAngle(angle0, periodDays, tDays) {
  return angle0 + (TAU * tDays) / periodDays;
}
export function orbitPosition(radius, angle) {
  return { x: radius * Math.cos(angle), z: -radius * Math.sin(angle) };
}

// Negative rotation period in the data means retrograde spin; sign carries through.
export function spinAngle(rotationPeriodH, tDays) {
  return (TAU * tDays * 24) / rotationPeriodH;
}

export const SPEEDS = [1, 10, 30, 365, 3650]; // simulated days per real second

export function formatValue(v, digits = 3) {
  if (typeof v !== "number") return String(v);
  return Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("en-US") : String(Number(v.toPrecision(digits)));
}
