import test from "node:test";
import assert from "node:assert/strict";
import { scenePositionInto, scenePosition, distanceToScene, radiusToScene, satelliteDistanceToScene, tidalLockYaw, compressedPosition, truePosition, trueRadius, spinAngle, formatValue, AU_KM } from "./model.js";

test("distance mapping is monotonic and anchored at Mercury's mean distance", () => {
  assert.equal(distanceToScene(57.9), 12);
  assert.ok(distanceToScene(4515) > distanceToScene(1432));
});
test("radius: larger planets are larger, sun is fixed", () => {
  assert.ok(radiusToScene(142984, "planet") > radiusToScene(12756, "planet"));
  assert.equal(radiusToScene(1391400, "star"), 5);
});
test("compressed position preserves direction and compresses length", () => {
  const p = [1.2, 0.5, 0.1];
  const [sx, sy, sz] = compressedPosition(p);
  const r = Math.hypot(...p);
  assert.ok(Math.abs(sx / Math.hypot(sx, sy, sz) - p[0] / r) < 1e-12);
  assert.ok(Math.abs(Math.hypot(sx, sy, sz) - distanceToScene((r * AU_KM) / 1e6)) < 1e-9);
});
test("ecliptic north maps to scene +Y", () => {
  const [, y] = truePosition([0, 0, 1]);
  assert.ok(y > 0);
});
test("true scale is linear in au", () => {
  assert.ok(Math.abs(Math.hypot(...truePosition([2, 0, 0])) - 200) < 1e-9);
  assert.ok(Math.abs(trueRadius(AU_KM) - 100) < 1e-9);
});
test("moon stays outside its parent in compressed mode", () => {
  assert.ok(satelliteDistanceToScene(1.1, 0.363) > 1.1 + radiusToScene(3475, "moon"));
});
test("retrograde spin has the opposite sign", () => {
  assert.ok(spinAngle(-5832.5, 10) < 0);
  assert.ok(spinAngle(23.9, 10) > 0);
});
test("formatValue", () => {
  assert.equal(formatValue(142984), "142,984");
  assert.equal(formatValue(0.642), "0.642");
});
test("scenePositionInto agrees with scenePosition in both modes", () => {
  const p = [1.3, -2.1, 0.4], out = new Float32Array(3);
  for (const mode of ["true", "compressed"]) {
    scenePositionInto(...p, mode, out, 0);
    scenePosition(p, mode).forEach((v, i) => assert.ok(Math.abs(out[i] - v) < 1e-4, mode));
  }
});

import { SPEEDS, DEFAULT_SPEED_IDX, speedParts } from "./model.js";
test("speeds: ascending, real time first, labels use natural units", () => {
  assert.equal(SPEEDS[0], 1);
  assert.ok(SPEEDS.every((v, i) => i === 0 || v > SPEEDS[i - 1]));
  assert.equal(SPEEDS[DEFAULT_SPEED_IDX], 86400);
  assert.deepEqual(speedParts(1), { value: 1, unit: "x" });
  assert.deepEqual(speedParts(60), { value: 1, unit: "min" });
  assert.deepEqual(speedParts(21600), { value: 6, unit: "h" });
  assert.deepEqual(speedParts(604800), { value: 7, unit: "d" });
  assert.deepEqual(speedParts(315576000), { value: 10, unit: "y" });
});

test("satellite distance: clears the parent, keeps the real order, Phobos stays outside Mars", () => {
  const R = 2;
  const d = [0.009, 0.023, 0.4218, 0.6711, 1.0704, 1.8827].map((x) => satelliteDistanceToScene(R, x));
  for (let i = 1; i < d.length; i++) assert.ok(d[i] > d[i - 1]);
  assert.ok(d[0] >= 1.6 * R);
});
test("tidal lock yaw turns local +X toward the parent", () => {
  for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1], [0.6, -0.8]]) {
    const th = tidalLockYaw(dx, dz); // rotation about +Y maps local +X to (cos th, 0, -sin th)
    assert.ok(Math.abs(Math.cos(th) - dx / Math.hypot(dx, dz)) < 1e-12 && Math.abs(-Math.sin(th) - dz / Math.hypot(dx, dz)) < 1e-12);
  }
});
