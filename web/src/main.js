import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { STR } from "./i18n.js";
import { SPEEDS, AU_KM, radiusToScene, moonDistanceToScene, scenePosition, trueRadius, spinAngle, formatValue } from "./model.js";
import { J2000, jdFromDate, dateFromJd, inValidRange, heliocentricPosition, orbitPath, moonPosition } from "./ephemeris.js";

// Placeholder surface colours (design, not physical data). Phase 4 replaces them with textures.
const COLORS = {
  sun: 0xffd27a, mercury: 0xa8a29e, venus: 0xe3c07e, earth: 0x4f8fe0, moon: 0xb9b9b9, mars: 0xc1583a,
  jupiter: 0xd9b08c, saturn: 0xe6d29a, uranus: 0x8fd6e0, neptune: 0x4a63d8,
};

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let lang = params.get("lang") === "en" ? "en" : "vi";
let mode = params.get("scale") === "true" ? "true" : "compressed";
const t = () => STR[lang];

// ---------- scene
const stage = $("stage");
const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
stage.appendChild(renderer.domElement);
const labelRenderer = new CSS2DRenderer();
labelRenderer.domElement.style.cssText = "position:fixed;inset:0;pointer-events:none";
document.body.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.01, 60000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

scene.add(new THREE.AmbientLight(0xffffff, 0.35));
scene.add(new THREE.PointLight(0xffffff, 3.2, 0, 0));

// decorative starfield (not data)
{
  const n = 1500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(30000 + Math.random() * 8000);
    pos.set([v.x, v.y, v.z], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false })));
}

// ---------- data -> objects
const bodies = []; // { data, slug, pivot, mesh, el, isSun, isMoon, orbitLine }
const pickables = [];
let markers = null; // screen-size dots used in true-scale mode
const MOON_PHASE0 = 0.6, MOON_NODE_DEG = 100; // illustrative (see design.scale-and-motion)

function build(list) {
  const shown = list.filter((b) => b.kind === "star" || (b.kind === "planet" && b.data.elements) || b.slug === "moon")
    .sort((a, b) => (a.data.distance_from_sun_1e6_km ?? 0) - (b.data.distance_from_sun_1e6_km ?? 0));
  for (const b of shown) {
    const d = b.data, isSun = b.kind === "star", isMoon = b.kind === "moon";
    const diameterKm = isSun ? d.radius_km * 2 : d.diameter_km;
    const color = COLORS[b.slug] ?? 0xcccccc;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 48, 32),
      isSun ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshStandardMaterial({ color, roughness: 0.9 }),
    );
    const tilt = new THREE.Group(); // axial tilt (obliquity as given by the fact sheet)
    tilt.rotation.z = THREE.MathUtils.degToRad(d.obliquity_deg ?? 0);
    tilt.add(mesh);
    const pivot = new THREE.Group();
    pivot.add(tilt);
    scene.add(pivot);
    const el = document.createElement("div");
    el.className = "label";
    pivot.add(new CSS2DObject(el));

    const entry = { data: b, slug: b.slug, pivot, mesh, el, isSun, isMoon, diameterKm, radiusScene: 1, orbitLine: null };
    if (d.elements) {
      entry.orbitLine = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x3a4766 }));
      scene.add(entry.orbitLine);
    }
    mesh.userData.entry = entry;
    pickables.push(mesh);
    bodies.push(entry);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(bodies.length * 3), 3));
  markers = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffe9a8, size: 5, sizeAttenuation: false, depthTest: false }));
  markers.frustumCulled = false;
  scene.add(markers);
}
const bodyOf = (slug) => bodies.find((b) => b.slug === slug);

// ---------- state & UI
let jd = params.get("date") ? jdFromDate(new Date(params.get("date") + "T00:00:00Z")) : jdFromDate(new Date());
let playing = true, speedIdx = 2, selected = null;

function applyMode() {
  const isTrue = mode === "true";
  markers.visible = isTrue;
  for (const b of bodies) {
    const r = isTrue ? Math.max(trueRadius(b.diameterKm / 2), 1e-4) : radiusToScene(b.diameterKm, b.data.kind);
    b.mesh.scale.setScalar(r);
    b.radiusScene = r;
    if (b.orbitLine) {
      const pts = orbitPath(b.data.data.elements, jd).map((p) => new THREE.Vector3(...scenePosition(p, mode)));
      b.orbitLine.geometry.setFromPoints(pts);
    }
  }
  controls.minDistance = isTrue ? 0.05 : 3;
  controls.maxDistance = isTrue ? 12000 : 600;
  camera.position.set(0, isTrue ? 250 : 90, isTrue ? 450 : 150);
  controls.target.set(0, 0, 0);
  if (selected) select(selected);
  renderStatic();
}

function renderStatic() {
  $("title").textContent = t().title;
  $("scale-note").textContent = t().scaleNote[mode];
  $("scale").textContent = t().scaleBtn[mode];
  $("hint").textContent = t().hint;
  $("speed-label").textContent = t().speed;
  $("play").textContent = playing ? t().pause : t().play;
  $("now").textContent = t().now;
  $("lang").textContent = lang === "vi" ? "EN" : "VI";
  $("speed-out").textContent = `${SPEEDS[speedIdx].toLocaleString("en-US")} ${t().daysPerSec}`;
  document.documentElement.lang = lang;
  for (const b of bodies) b.el.textContent = b.data.name[lang];
  renderInfo();
}

function renderInfo() {
  const panel = $("info");
  if (!selected) { panel.hidden = true; return; }
  const b = selected.data, d = b.data;
  const rows = Object.entries(t().fields).filter(([k]) => d[k] !== undefined)
    .map(([k, [label, unit]]) => `<dt>${label}</dt><dd>${formatValue(d[k])}${unit ? " " + unit : ""}</dd>`).join("");
  const src = (b.source ?? [])[0];
  panel.hidden = false;
  panel.innerHTML = `<h2></h2><div class="kind">${t().kind[b.kind] ?? b.kind}</div><dl>${rows}</dl>
    <div class="src" id="live"></div>${selected.isMoon ? `<div class="src">${t().moonNote}</div>` : ""}
    <div class="src">${t().source}: <a href="${src?.url ?? "#"}" target="_blank" rel="noopener" style="color:inherit">${src?.name ?? ""}</a></div>`;
  panel.querySelector("h2").textContent = b.name[lang];
}

function select(entry) {
  if (selected) selected.el.classList.remove("selected");
  selected = entry;
  if (entry) {
    entry.el.classList.add("selected");
    if (mode === "true") controls.minDistance = Math.max(entry.radiusScene * 1.5, 0.01);
  }
  renderInfo();
}

$("play").onclick = () => { playing = !playing; renderStatic(); };
$("speed").oninput = (e) => { speedIdx = Number(e.target.value); renderStatic(); };
$("lang").onclick = () => { lang = lang === "vi" ? "en" : "vi"; renderStatic(); };
$("scale").onclick = () => { mode = mode === "true" ? "compressed" : "true"; applyMode(); };
$("now").onclick = () => { jd = jdFromDate(new Date()); applyMode(); };

// click (not drag) to pick
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null;
renderer.domElement.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
renderer.domElement.addEventListener("pointerup", (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  let hit = ray.intersectObjects(pickables)[0]?.object.userData.entry ?? null;
  if (!hit && mode === "true") { // bodies are sub-pixel at true scale: pick the nearest marker on screen
    let best = 14;
    for (const b of bodies) {
      const p = b.pivot.position.clone().project(camera);
      if (p.z > 1) continue;
      const dpx = Math.hypot(((p.x - ndc.x) * innerWidth) / 2, ((p.y - ndc.y) * innerHeight) / 2);
      if (dpx < best) { best = dpx; hit = b; }
    }
  }
  select(hit);
});

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  labelRenderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

// ---------- loop
const clock = new THREE.Clock();
const follow = new THREE.Vector3();
const helio = {}; // slug -> heliocentric ecliptic position (au) for the live readout

function updatePositions() {
  for (const b of bodies) {
    if (b.isSun || b.isMoon) continue; // the Moon is placed relative to Earth below
    const p = heliocentricPosition(b.data.data.elements, jd);
    helio[b.slug] = p;
    b.pivot.position.set(...scenePosition(p, mode));
  }
  const moon = bodyOf("moon"), earth = bodyOf("earth");
  if (moon && earth) {
    const m = moon.data.data;
    const off = moonPosition({
      a_au: (m.distance_from_parent_1e6_km * 1e6) / AU_KM, e: m.orbital_eccentricity,
      incDeg: m.orbital_inclination_deg, periodDays: m.orbital_period_days, phase0: MOON_PHASE0, nodeDeg: MOON_NODE_DEG,
    }, jd);
    const len = Math.hypot(...off);
    const k = mode === "true" ? 100 : moonDistanceToScene(earth.radiusScene, (len * AU_KM) / 1e6) / len;
    const e = earth.pivot.position;
    moon.pivot.position.set(e.x + off[0] * k, e.y + off[2] * k, e.z - off[1] * k);
  }
  const mp = markers.geometry.attributes.position;
  bodies.forEach((b, i) => mp.setXYZ(i, b.pivot.position.x, b.pivot.position.y, b.pivot.position.z));
  mp.needsUpdate = true;
}

function frame() {
  const dt = Math.min(clock.getDelta(), 0.1);
  if (playing) jd += dt * SPEEDS[speedIdx];
  updatePositions();
  for (const b of bodies) {
    const rot = b.data.data.rotation_period_h;
    if (rot) b.mesh.rotation.y = spinAngle(rot, jd - J2000);
  }
  if (selected) { // keep the camera target on the selected body as it moves
    selected.pivot.getWorldPosition(follow);
    const delta = follow.clone().sub(controls.target);
    controls.target.add(delta.multiplyScalar(mode === "true" ? 1 : 0.12));
    camera.position.add(delta);
    const live = $("live");
    if (live && helio[selected.slug]) live.textContent = `${t().live}: ${Math.hypot(...helio[selected.slug]).toFixed(3)} au`;
  }
  const ok = inValidRange(jd);
  $("clock").textContent = `${t().date}: ${dateFromJd(jd).toISOString().slice(0, 10)}${ok ? "" : ` ⚠ ${t().outOfRange}`}`;
  $("clock").style.color = ok ? "" : "#ff8a7a";
  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// ---------- boot
async function boot() {
  $("status").textContent = t().loading;
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}data/bodies.json`);
    if (!res.ok) throw new Error(res.status);
    build(await res.json());
    $("status").textContent = "";
    applyMode();
    updatePositions();
    const want = params.get("select"); // deep link, e.g. ?select=mars
    if (want) select(bodies.find((b) => b.slug === want) ?? null);
    frame();
  } catch (e) {
    console.error(e);
    $("status").textContent = t().loadError;
  }
}
boot();
