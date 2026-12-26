import test from "node:test";
import assert from "node:assert/strict";
import { TAU, distanceToScene, radiusToScene, orbitAngle, orbitPosition, spinAngle, formatValue } from "./model.js";

test("distance mapping is monotonic and anchored at Mercury", () => {
  assert.equal(distanceToScene(57.9), 12);
  assert.ok(distanceToScene(4515) > distanceToScene(1432));
});
test("radius: larger planets are larger, sun is fixed", () => {
  assert.ok(radiusToScene(142984, "planet") > radiusToScene(12756, "planet"));
  assert.equal(radiusToScene(1391400, "star"), 5);
});
test("one full period returns to the start angle", () => {
  assert.ok(Math.abs(orbitAngle(0.3, 365.2, 365.2) - (0.3 + TAU)) < 1e-12);
});
test("orbit position lies on the circle", () => {
  const p = orbitPosition(10, 1.1);
  assert.ok(Math.abs(Math.hypot(p.x, p.z) - 10) < 1e-12);
});
test("retrograde spin has the opposite sign", () => {
  assert.ok(spinAngle(-5832.5, 10) < 0);
  assert.ok(spinAngle(23.9, 10) > 0);
});
test("formatValue", () => {
  assert.equal(formatValue(142984), "142,984");
  assert.equal(formatValue(0.642), "0.642");
});
