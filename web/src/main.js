import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { STR } from "./i18n.js";
import { SPEEDS, distanceToScene, radiusToScene, orbitAngle, orbitPosition, spinAngle, formatValue } from "./model.js";

// Placeholder surface colours (design, not physical data). Phase 4 replaces them with textures.
const COLORS = {
  sun: 0xffd27a, mercury: 0xa8a29e, venus: 0xe3c07e, earth: 0x4f8fe0, mars: 0xc1583a,
  jupiter: 0xd9b08c, saturn: 0xe6d29a, uranus: 0x8fd6e0, neptune: 0x4a63d8,
};

const $ = (id) => document.getElementById(id);
let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "vi";
const t = () => STR[lang];

// ---------- scene
const stage = $("stage");
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
stage.appendChild(renderer.domElement);
const labelRenderer = new CSS2DRenderer();
labelRenderer.domElement.style.cssText = "position:fixed;inset:0;pointer-events:none";
document.body.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 5000);
camera.position.set(0, 90, 150);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 3;
controls.maxDistance = 600;

scene.add(new THREE.AmbientLight(0xffffff, 0.35));
const sunLight = new THREE.PointLight(0xffffff, 3.2, 0, 0);
scene.add(sunLight);

// decorative starfield (not data)
{
  const n = 1500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(1500 + Math.random() * 400);
    pos.set([v.x, v.y, v.z], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false })));
}

// ---------- data -> objects
const bodies = []; // { data, pivot, mesh, label, radius, orbitR, angle0 }
const pickables = [];

function build(list) {
  const shown = list.filter((b) => b.kind === "star" || b.kind === "planet")
    .sort((a, b) => (a.data.distance_from_sun_1e6_km ?? 0) - (b.data.distance_from_sun_1e6_km ?? 0));
  shown.forEach((b, i) => {
    const d = b.data;
    const isSun = b.kind === "star";
    const radius = radiusToScene(isSun ? d.radius_km * 2 : d.diameter_km, b.kind);
    const color = COLORS[b.slug] ?? 0xcccccc;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 48, 32),
      isSun ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshStandardMaterial({ color, roughness: 0.9 }),
    );
    const tilt = new THREE.Group(); // axial tilt
    tilt.rotation.z = THREE.MathUtils.degToRad(d.obliquity_deg ?? 0);
    tilt.add(mesh);
    const pivot = new THREE.Group();
    pivot.add(tilt);
    scene.add(pivot);

    const el = document.createElement("div");
    el.className = "label";
    const label = new CSS2DObject(el);
    pivot.add(label);

    const entry = { data: b, pivot, mesh, label, el, radius, isSun };
    if (!isSun) {
      entry.orbitR = distanceToScene(d.distance_from_sun_1e6_km);
      entry.angle0 = i * 0.9; // illustrative start phase, see model.js
      const pts = Array.from({ length: 256 }, (_, k) => {
        const a = (k / 256) * Math.PI * 2;
        return new THREE.Vector3(entry.orbitR * Math.cos(a), 0, -entry.orbitR * Math.sin(a));
      });
      scene.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3a4766 })));
    }
    mesh.userData.entry = entry;
    pickables.push(mesh);
    bodies.push(entry);
  });
}

// ---------- state & UI
let simDays = 0, playing = true, speedIdx = 2, selected = null;

function renderStatic() {
  $("title").textContent = t().title;
  $("scale-note").textContent = t().scaleNote;
  $("hint").textContent = t().hint;
  $("speed-label").textContent = t().speed;
  $("play").textContent = playing ? t().pause : t().play;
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
    <div class="src">${t().source}: <a href="${src?.url ?? "#"}" target="_blank" rel="noopener" style="color:inherit">${src?.name ?? ""}</a></div>`;
  panel.querySelector("h2").textContent = b.name[lang];
}

function select(entry) {
  if (selected) selected.el.classList.remove("selected");
  selected = entry;
  if (entry) entry.el.classList.add("selected");
  renderInfo();
}

$("play").onclick = () => { playing = !playing; renderStatic(); };
$("speed").oninput = (e) => { speedIdx = Number(e.target.value); renderStatic(); };
$("lang").onclick = () => { lang = lang === "vi" ? "en" : "vi"; renderStatic(); };

// click (not drag) to pick
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null;
renderer.domElement.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
renderer.domElement.addEventListener("pointerup", (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(pickables)[0];
  select(hit ? hit.object.userData.entry : null);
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
function frame() {
  const dt = Math.min(clock.getDelta(), 0.1);
  if (playing) simDays += dt * SPEEDS[speedIdx];
  for (const b of bodies) {
    if (!b.isSun) {
      const p = orbitPosition(b.orbitR, orbitAngle(b.angle0, b.data.data.orbital_period_days, simDays));
      b.pivot.position.set(p.x, 0, p.z);
    }
    const rot = b.data.data.rotation_period_h;
    if (rot) b.mesh.rotation.y = spinAngle(rot, simDays);
  }
  if (selected) { // keep the camera target on the selected body as it moves
    selected.pivot.getWorldPosition(follow);
    const delta = follow.clone().sub(controls.target);
    controls.target.add(delta.multiplyScalar(0.12));
    camera.position.add(delta);
  }
  $("clock").textContent = `${t().date}: ${(simDays / 365.25).toFixed(2)} ${lang === "vi" ? "năm" : "years"} (${Math.floor(simDays).toLocaleString("en-US")} ${t().day})`;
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
  renderStatic();
  const want = new URLSearchParams(location.search).get("select"); // deep link, e.g. ?select=mars
  if (want) select(bodies.find((b) => b.data.slug === want) ?? null);
  frame();
} catch (e) {
  console.error(e);
  $("status").textContent = t().loadError;
}
}
boot();
