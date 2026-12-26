// Pure simulation model: no DOM, no three.js. Unit-tested in model.test.js.
// All physical inputs come from bodies.json (generated from the corpus).

export const TAU = Math.PI * 2;
export const AU_KM = 149597870.7;
export const TRUE_UNITS_PER_AU = 100;

// ---- two scale modes (design.scale-and-motion). The UI must always state which one is active.
// COMPRESSED: distance is compressed radially (direction preserved); sizes are compressed too.
const MERCURY_DIST = 57.9; // 10^6 km, reference point of the distance mapping
export function distanceToScene(distance1e6km) {
  return 12 * Math.sqrt(distance1e6km / MERCURY_DIST);
}
export function radiusToScene(diameterKm, kind) {
  if (kind === "star") return 5; // the Sun at compressed scale would swallow the inner planets
  return 0.35 * Math.pow(diameterKm / 1000, 0.45);
}
// Satellite distance from its parent's centre in compressed mode: always clear of the parent (>= 1.6 parent radii, which also clears
// Saturn's rings at 2.3 R only for the moons beyond Mimas) and growing with the square root of the real distance, so the order is kept.
export function satelliteDistanceToScene(parentRadiusScene, distance1e6km) {
  return parentRadiusScene * (1.6 + 3.5 * Math.sqrt(distance1e6km / 0.384));
}

// Heliocentric ecliptic vector (au) -> scene-space vector [x, y, z] (three.js: +Y up = ecliptic north).
const toScene = ([x, y, z]) => [x, z, -y];
export function compressedPosition(p) {
  const r = Math.hypot(...p);
  if (r === 0) return [0, 0, 0];
  return toScene(p.map((v) => (v / r) * distanceToScene((r * AU_KM) / 1e6)));
}
export function truePosition(p) {
  return toScene(p.map((v) => v * TRUE_UNITS_PER_AU));
}
export function scenePosition(p, mode) {
  return mode === "true" ? truePosition(p) : compressedPosition(p);
}
// Allocation-free variant for thousands of points: writes the scene position of au vector (x, y, z) into out[o..o+2].
export function scenePositionInto(x, y, z, mode, out, o) {
  let k = TRUE_UNITS_PER_AU;
  if (mode !== "true") {
    const r = Math.hypot(x, y, z);
    k = r === 0 ? 0 : distanceToScene((r * AU_KM) / 1e6) / r;
  }
  out[o] = x * k; out[o + 1] = z * k; out[o + 2] = -y * k;
}
export function trueRadius(radiusKm) {
  return (radiusKm / AU_KM) * TRUE_UNITS_PER_AU;
}

// Negative rotation period in the data means retrograde spin; sign carries through.
export function spinAngle(rotationPeriodH, tDays) {
  return (TAU * tDays * 24) / rotationPeriodH;
}

// Simulated seconds per real second; 1 = real time. Default index 4 = 1 day/s.
export const SPEEDS = [1, 60, 3600, 21600, 86400, 604800, 2592000, 31557600, 315576000];
export const DEFAULT_SPEED_IDX = 4;

// -> { value, unit } with unit in "x"|"s"|"min"|"h"|"d"|"y": the largest unit that gives a value >= 1 (1 = real time).
export function speedParts(simSecPerSec) {
  if (simSecPerSec === 1) return { value: 1, unit: "x" };
  const units = [["y", 31557600], ["d", 86400], ["h", 3600], ["min", 60], ["s", 1]];
  for (const [unit, sec] of units) if (simSecPerSec >= sec) return { value: simSecPerSec / sec, unit };
  return { value: simSecPerSec, unit: "s" };
}

export function formatValue(v, digits = 3) {
  if (typeof v !== "number") return String(v);
  return Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("en-US") : String(Number(v.toPrecision(digits)));
}

// Direction a tidally locked body must face: yaw (rotation about +Y) that turns the sphere's local +X toward `toParent` (scene axes, y up).
export function tidalLockYaw(toParentX, toParentZ) {
  return Math.atan2(-toParentZ, toParentX);
}
