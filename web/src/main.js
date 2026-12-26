import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { STR } from "./i18n.js";
import { loadRag, enableSemantic, ask, bodySlug, describe } from "./rag.js";
import { SPEEDS, DEFAULT_SPEED_IDX, speedParts, AU_KM, radiusToScene, satelliteDistanceToScene, tidalLockYaw, scenePosition, scenePositionInto, trueRadius, spinAngle, formatValue } from "./model.js";
import { J2000, jdFromDate, dateFromJd, inValidRange, heliocentricPosition, orbitPath, satellitePosition, satellitePath, osculatingPosition, osculatingPath, propagateSample } from "./ephemeris.js";

const BASE = import.meta.env.BASE_URL;
// Visual-only configuration (not physical data): texture files, fallback colours, atmosphere rim colours.
const TEXTURES = {
  sun: "2k_sun.jpg", mercury: "2k_mercury.jpg", venus: "2k_venus_atmosphere.jpg", earth: "2k_earth_daymap.jpg", moon: "2k_moon.jpg",
  mars: "2k_mars.jpg", jupiter: "2k_jupiter.jpg", saturn: "2k_saturn.jpg", uranus: "2k_uranus.jpg", neptune: "2k_neptune.jpg",
};
// Colours of moons without a texture: ILLUSTRATIVE (mean albedo tint), not measured surface maps.
const MOON_COLORS = {
  phobos: 0x8a7f78, deimos: 0x9a8f86, io: 0xe0c85a, europa: 0xd8cdb8, ganymede: 0x9c9488, callisto: 0x6b625a, amalthea: 0xa8553a,
  mimas: 0xc4c4c4, enceladus: 0xf2f4f6, tethys: 0xe0e0e0, dione: 0xd2d2d2, rhea: 0xcfcfcf, titan: 0xd9a24a, hyperion: 0xb59a7a, iapetus: 0x9a8f80, phoebe: 0x504c48,
  ariel: 0xbcbcbc, umbriel: 0x7c7c7c, titania: 0xa8a29a, oberon: 0x938c84, miranda: 0xb0b0b0, triton: 0xe3d3c8, nereid: 0x9c9c9c, proteus: 0x7e7e7e,
};
const COLORS = {
  sun: 0xffd27a, mercury: 0xa8a29e, venus: 0xe3c07e, earth: 0x4f8fe0, moon: 0xb9b9b9, mars: 0xc1583a,
  jupiter: 0xd9b08c, saturn: 0xe6d29a, uranus: 0x8fd6e0, neptune: 0x4a63d8,
};
const ATMOSPHERE = { earth: 0x5fa0ff, venus: 0xffd9a0, mars: 0xd9825a, uranus: 0x9fe8f0, neptune: 0x6f8cff };

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let lang = params.get("lang") === "en" ? "en" : "vi";
let mode = params.get("scale") === "true" ? "true" : "compressed";
let fxOn = params.get("fx") !== "0";
const t = () => STR[lang];

// ---------- renderer, scene, post-processing
const stage = $("stage");
// Phase 6: weaker devices get a lower pixel ratio; users who ask for less motion start paused.
const coarse = matchMedia("(pointer: coarse)").matches;
const MAX_DPR = coarse ? 1.5 : 2;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_DPR));
stage.appendChild(renderer.domElement);
const labelRenderer = new CSS2DRenderer();
labelRenderer.domElement.style.cssText = "position:fixed;inset:0;pointer-events:none";
document.body.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.01, 60000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 1.0, 0.7, 0.85); // strength, radius, threshold: only the Sun exceeds it
composer.addPass(bloom);
composer.addPass(new OutputPass());

scene.add(new THREE.AmbientLight(0xffffff, 0.35));
scene.add(new THREE.PointLight(0xffffff, 3.2, 0, 0));

// signal for tools/screenshot.mjs: every texture requested so far has loaded
THREE.DefaultLoadingManager.onLoad = () => { document.body.dataset.ready = "1"; };
const loader = new THREE.TextureLoader();
const tex = (file, srgb = true) => {
  const tx = loader.load(`${BASE}textures/${file}`);
  if (srgb) tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};

// Milky Way backdrop (decorative)
scene.add(Object.assign(new THREE.Mesh(
  new THREE.SphereGeometry(40000, 48, 24),
  new THREE.MeshBasicMaterial({ map: tex("2k_stars_milky_way.jpg"), side: THREE.BackSide, color: 0x777777, depthWrite: false }),
), { renderOrder: -1 }));

// Fresnel rim glow. The shader must include the log-depth chunks or it would mis-sort against log-depth meshes.
function atmosphereMaterial(color) {
  return new THREE.ShaderMaterial({
    uniforms: { glow: { value: new THREE.Color(color) } },
    vertexShader: `#include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vN; varying vec3 vV;
      void main() { vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 glow; varying vec3 vN; varying vec3 vV;
      void main() {
        #include <logdepthbuf_fragment>
        float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 3.0);
        gl_FragColor = vec4(glow * f, f);
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
}

// ---------- data -> objects
const bodies = []; // { data, slug, pivot, mesh, el, isSun, isMoon, isComet, orbitLine, extras }
const pickables = [];
let markers = null, cometDot = null, belt = null, beltRows = null, beltEpoch = 0, tail = null;
const FIT_WINDOW = [2451544.5, 2469807.5]; // 2000-01-01 .. 2050-01-01: the range the satellite mean elements were tuned for

function build(list, sample) {
  const wanted = (b) => b.kind === "star" || (b.kind === "planet" && b.data.elements) || (b.kind === "moon" && b.data.sat) || (b.kind === "comet" && b.data.semi_major_axis_au);
  const shown = list.filter(wanted).sort((a, b) => (a.data.distance_from_sun_1e6_km ?? 0) - (b.data.distance_from_sun_1e6_km ?? 0));
  for (const b of shown) {
    const d = b.data, isSun = b.kind === "star", isMoon = b.kind === "moon", isComet = b.kind === "comet";
    const diameterKm = isSun ? d.radius_km * 2 : isComet ? 1 : d.diameter_km;
    const color = COLORS[b.slug] ?? MOON_COLORS[b.slug] ?? 0xcccccc;
    const map = TEXTURES[b.slug] ? tex(TEXTURES[b.slug]) : null;
    const mat = isSun ? new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.35, 1.2, 1.0) })
      : new THREE.MeshStandardMaterial({ map, color: map ? 0xffffff : color, roughness: 0.9 });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), mat);
    const tilt = new THREE.Group(); // axial tilt (obliquity as given by the fact sheet)
    tilt.rotation.z = THREE.MathUtils.degToRad(d.obliquity_deg ?? 0);
    tilt.add(mesh);
    const pivot = new THREE.Group();
    pivot.add(tilt);
    scene.add(pivot);
    const el = document.createElement("div");
    el.className = "label";
    pivot.add(new CSS2DObject(el));

    const entry = { data: b, slug: b.slug, parentSlug: b.parent, pivot, mesh, el, isSun, isMoon, isComet, diameterKm, radiusScene: 1, orbitLine: null, extras: [], clouds: null };

    // decorations scale with the body: { obj, factor }
    if (ATMOSPHERE[b.slug]) {
      const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), atmosphereMaterial(ATMOSPHERE[b.slug]));
      tilt.add(shell); entry.extras.push({ obj: shell, factor: 1.07 });
    }
    if (b.slug === "earth") {
      const clouds = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, alphaMap: tex("2k_earth_clouds.jpg", false), transparent: true, opacity: 0.85, depthWrite: false }));
      tilt.add(clouds); entry.extras.push({ obj: clouds, factor: 1.012 }); entry.clouds = clouds;
    }
    if (b.slug === "saturn" && d.rings) {
      const R = diameterKm / 2, inner = d.rings.c_inner_km / R, outer = d.rings.a_outer_km / R; // texture spans C inner edge .. A outer edge (approximation)
      const g = new THREE.RingGeometry(inner, outer, 192, 1);
      const uv = g.attributes.uv, pos = g.attributes.position;
      for (let k = 0; k < pos.count; k++) uv.setXY(k, (Math.hypot(pos.getX(k), pos.getY(k)) - inner) / (outer - inner), 0.5);
      const ring = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex("2k_saturn_ring_alpha.png"), color: 0xd8d0c0, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; // equatorial plane
      tilt.add(ring); entry.extras.push({ obj: ring, factor: 1 });
    }
    if (isComet) { // tail: illustrative, points away from the Sun
      tail = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)]),
        new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      tail.geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array([0.75, 0.9, 1, 0, 0, 0]), 3));
      tail.frustumCulled = false;
      pivot.add(tail);
    }
    if (isMoon) { // orbit drawn parent-relative every frame while the moon is visible (the orbit precesses and the parent moves)
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(96 * 3), 3));
      entry.moonLine = new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: 0x55658a, transparent: true, opacity: 0.8 }));
      entry.moonLine.frustumCulled = false;
      scene.add(entry.moonLine);
    }
    if (d.elements || isComet) {
      entry.orbitLine = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: isComet ? 0x4a7a9a : 0x3a4766 }));
      scene.add(entry.orbitLine);
    }
    mesh.userData.entry = entry;
    pickables.push(mesh);
    bodies.push(entry);
  }
  const dots = (n, color, size) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, sizeAttenuation: false, depthTest: false, transparent: true }));
    p.frustumCulled = false;
    scene.add(p);
    return p;
  };
  markers = dots(bodies.length, 0xb8aa80, 5); // true-scale markers (planets are sub-pixel there)
  cometDot = dots(1, 0xbfe8ff, 6);
  if (sample) {
    beltRows = sample.rows; beltEpoch = sample.epoch_jd;
    belt = dots(sample.rows.length, 0x9a958c, 1.6);
    belt.material.depthTest = true; belt.material.opacity = 0.9;
  }
}
const bodyOf = (slug) => bodies.find((b) => b.slug === slug);

// ---------- state & UI
let jd = params.get("date") ? jdFromDate(new Date(params.get("date") + "T00:00:00Z")) : jdFromDate(new Date());
let playing = !reducedMotion, speedIdx = DEFAULT_SPEED_IDX, selected = null, followLocked = false;
let rag = null, ragLoading = null, lastAsk = null; // browser RAG state (loaded lazily)
const orbitOf = (b) => (b.isComet ? osculatingPath(b.data.data, 720) : orbitPath(b.data.data.elements, jd));

function applyMode() {
  const isTrue = mode === "true";
  markers.visible = isTrue;
  for (const b of bodies) {
    const r = b.isComet ? (isTrue ? 1e-4 : 0.05) : isTrue ? Math.max(trueRadius(b.diameterKm / 2), 1e-4) : radiusToScene(b.diameterKm, b.data.kind);
    b.mesh.scale.setScalar(r);
    b.radiusScene = r;
    for (const { obj, factor } of b.extras) obj.scale.setScalar(r * factor);
    if (b.orbitLine) b.orbitLine.geometry.setFromPoints(orbitOf(b).map((p) => new THREE.Vector3(...scenePosition(p, mode))));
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
  $("fx").textContent = t().fx[fxOn];
  $("fx").setAttribute("aria-pressed", String(fxOn));
  $("play").setAttribute("aria-pressed", String(!playing));
  $("hint").textContent = t().hint;
  $("speed-label").textContent = t().speed;
  $("play").textContent = playing ? t().pause : t().play;
  $("now").textContent = t().now;
  $("lang").textContent = lang === "vi" ? "EN" : "VI";
  $("speed").max = String(SPEEDS.length - 1);
  $("speed").value = String(speedIdx);
  const sp = speedParts(SPEEDS[speedIdx]);
  $("speed-out").textContent = sp.unit === "x" ? t().realTime : `${sp.value.toLocaleString("en-US", { maximumFractionDigits: 1 })} ${sp.value === 1 ? t().units[sp.unit][0] : t().units[sp.unit][1]}${t().perSec}`;
  $("credits").textContent = t().credits(beltRows?.length ?? 0);
  $("ask-toggle").textContent = t().ask.toggle;
  $("ask-q").placeholder = t().ask.placeholder;
  $("ask-go").textContent = t().ask.go;
  $("ask-proj-l").textContent = t().ask.includeProject;
  renderAskChrome();
  if (lastAsk) runAsk(lastAsk);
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
  const tier = d.sat_fit?.tier;
  const note = selected.isMoon ? `${t().moonNote}. ${t().moonAccuracy[tier] ?? ""}` : selected.isComet ? t().cometNote : "";
  panel.hidden = false;
  panel.innerHTML = `<h2></h2><div class="kind">${t().kind[b.kind] ?? b.kind}</div><dl>${rows}</dl>
    <div class="src" id="live"></div>${note ? `<div class="src">${note}</div>` : ""}
    <div class="src">${t().source}: <a href="${src?.url ?? "#"}" target="_blank" rel="noopener" style="color:inherit">${src?.name ?? ""}</a></div>`;
  panel.querySelector("h2").textContent = b.name[lang];
  const kids = bodies.filter((x) => x.isMoon && x.parentSlug === selected.slug);
  if (kids.length) { // moons of this planet: buttons to fly to each
    const box = document.createElement("div");
    box.className = "moons";
    const h = document.createElement("div");
    h.className = "src";
    h.textContent = `${t().moonsOf} (${kids.length})`;
    box.append(h);
    for (const k of kids) {
      const btn = document.createElement("button");
      btn.textContent = k.data.name[lang];
      btn.onclick = () => focusBody(k);
      box.append(btn);
    }
    panel.append(box);
  }
  addDescription(panel, selected);
}

// Narrative description from the Wikipedia-derived corpus document (needs the RAG data; loaded on demand).
function addDescription(panel, entry) {
  if (!rag) { ensureRag().then(() => { if (selected === entry) renderInfo(); }); return; }
  const d = describe(rag, entry.slug, lang);
  if (!d) return;
  const p = document.createElement("p");
  p.className = "desc";
  p.textContent = d.text; // textContent: corpus text is never injected as HTML
  const s = document.createElement("div");
  s.className = "desc-src";
  const a = document.createElement("a");
  a.href = d.source.url; a.target = "_blank"; a.rel = "noopener"; a.textContent = d.source.name;
  s.append(`${t().ask.about} · `, a, ` · CC BY-SA 4.0`);
  const more = document.createElement("button");
  more.className = "ask-more";
  more.textContent = t().ask.askMore;
  more.onclick = () => { openAsk(); $("ask-q").value = entry.data.name[lang]; $("ask-q").focus(); };
  panel.append(p, s, more);
}

function select(entry) {
  if (selected) selected.el.classList.remove("selected");
  selected = entry;
  followLocked = false; // glide toward the new target first, then stay locked on it
  if (entry) {
    entry.el.classList.add("selected");
    if (mode === "true") controls.minDistance = Math.max(entry.radiusScene * 1.5, 0.01);
  }
  renderInfo();
}

$("play").onclick = () => { playing = !playing; renderStatic(); };
$("speed").oninput = (e) => { speedIdx = Number(e.target.value); renderStatic(); };
$("lang").onclick = () => { lang = lang === "vi" ? "en" : "vi"; renderStatic(); };
$("fx").onclick = () => { fxOn = !fxOn; renderStatic(); };
$("scale").onclick = () => { mode = mode === "true" ? "compressed" : "true"; applyMode(); };
$("now").onclick = () => { jd = jdFromDate(new Date()); applyMode(); };

// ---------- Q&A (browser RAG, ADR-0008)
function ensureRag() {
  ragLoading ??= loadRag(BASE).then((r) => { rag = r ?? false; renderAskChrome(); return rag; }).catch((e) => { console.error(e); rag = false; renderAskChrome(); return false; });
  return ragLoading;
}
function openAsk() { $("ask").hidden = false; $("ask-toggle").setAttribute("aria-expanded", "true"); setTimeout(() => $("ask-q").focus(), 0); ensureRag(); renderAskChrome(); }
function renderAskChrome() {
  const A = t().ask;
  const status = rag === null ? (ragLoading ? A.loadingRag : "") : rag === false ? A.noRag : rag.semantic ? A.modeSemantic : A.modeKeyword;
  $("ask-mode").textContent = status;
  $("ask-sem-row").hidden = !(rag && rag.manifest.vectors && !rag.semantic);
  if (!$("ask-sem").disabled) $("ask-sem").textContent = A.enableSemantic(rag?.manifest?.modelDownloadMB ?? 120);
}
function focusBody(entry) {
  select(entry);
  entry.pivot.getWorldPosition(follow);
  const dir = camera.position.clone().sub(follow).normalize();
  controls.target.copy(follow);
  camera.position.copy(follow).addScaledVector(dir, mode === "true" ? Math.max(entry.radiusScene * 8, 0.02) : Math.max(entry.radiusScene * 6, 4));
  followLocked = true;
}
async function runAsk(q) {
  lastAsk = q;
  const box = $("ask-results");
  if (!(await ensureRag())) { box.textContent = ""; return; }
  const res = await ask(rag, q, { k: 5, lang, includeProject: $("ask-proj").checked });
  box.replaceChildren();
  if (!res.length) { const d = document.createElement("div"); d.className = "empty"; d.textContent = t().ask.noResults; box.append(d); return; }
  const hint = document.createElement("div");
  hint.className = "where";
  hint.textContent = t().ask.hint;
  box.append(hint);
  for (const { chunk: c } of res) {
    const art = document.createElement("article");
    const h = document.createElement("h3"), where = document.createElement("div"), p = document.createElement("p"), meta = document.createElement("div");
    h.textContent = c.title;
    where.className = "where";
    where.textContent = `${t().ask.type[c.type] ?? c.type}${c.heading.includes(">") ? " · " + c.heading.split(" > ").slice(1).join(" > ") : ""}`;
    const text = c.text.replace(/\s*---\s*(Nguồn|Source)\s*:[\s\S]*$/i, "").replace(/\s+/g, " ").trim(); // drop the attribution trailer: source/license are shown as structured fields
    p.textContent = text.length > 360 ? text.slice(0, 360).replace(/\s\S*$/, "") + " …" : text;
    meta.className = "meta";
    const src = c.source?.[0];
    if (src) {
      const a = document.createElement("a");
      a.href = src.url; a.target = "_blank"; a.rel = "noopener"; a.textContent = src.name;
      meta.append(`${t().ask.source}: `, a);
      if (c.license) meta.append(` · ${c.license.split(/[;(]/)[0].trim()}`);
    }
    const entry = bodies.find((b) => b.slug === bodySlug(c.docId));
    if (entry) {
      const go = document.createElement("button");
      go.textContent = t().ask.showOnModel;
      go.onclick = () => focusBody(entry);
      meta.append(go);
    }
    art.append(h, where, p, meta);
    box.append(art);
  }
}
function closeAsk() { $("ask").hidden = true; $("ask-toggle").setAttribute("aria-expanded", "false"); $("ask-toggle").focus(); }
$("ask-toggle").onclick = () => { if ($("ask").hidden) openAsk(); else closeAsk(); };
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("ask").hidden) closeAsk();
  else if (selected && !$("info").hidden) { $("info").hidden = true; selected = null; }
});
$("ask-form").onsubmit = (e) => { e.preventDefault(); const q = $("ask-q").value.trim(); if (q) runAsk(q); };
$("ask-proj").onchange = () => { if (lastAsk) runAsk(lastAsk); };
$("ask-sem").onclick = async () => {
  const btn = $("ask-sem"), prog = $("ask-prog");
  btn.disabled = true; btn.textContent = t().ask.loadingModel; prog.hidden = false;
  try {
    await enableSemantic(rag, (f) => { prog.value = f; });
  } catch (e) {
    console.error(e);
    $("ask-mode").textContent = t().ask.semanticError;
    btn.disabled = false;
    prog.hidden = true;
    renderAskChrome();
    return;
  }
  prog.hidden = true;
  btn.disabled = false;
  renderAskChrome();
  if (lastAsk) runAsk(lastAsk);
};

// click (not drag) to pick
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null;
renderer.domElement.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
renderer.domElement.addEventListener("pointerup", (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  let hit = ray.intersectObjects(pickables).map((h) => h.object.userData.entry).find((en) => en.pivot.visible) ?? null;
  if (!hit) { // sub-pixel bodies (true scale, comet): pick the nearest marker on screen
    let best = 14;
    for (const b of bodies) {
      if ((mode !== "true" && !b.isComet) || !b.pivot.visible) continue;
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
  composer.setPixelRatio(Math.min(devicePixelRatio, MAX_DPR));
  composer.setSize(innerWidth, innerHeight);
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
let beltAu = null;
const sunDir = new THREE.Vector3();

const moonVec = new THREE.Vector3();
function updatePositions() {
  for (const b of bodies) {
    if (b.isSun || b.isMoon) continue; // moons are placed relative to their planet below
    const p = b.isComet ? osculatingPosition(b.data.data, jd) : heliocentricPosition(b.data.data.elements, jd);
    helio[b.slug] = p;
    b.pivot.position.set(...scenePosition(p, mode));
  }
  // satellites: parent-relative mean-element positions (km, ecliptic) -> scene offset
    for (const b of bodies) {
    if (!b.isMoon) continue;
    const parent = bodyOf(b.parentSlug);
    if (!parent) continue;
    const off = satellitePosition(b.data.data.sat, jd);
    const len = Math.hypot(...off);
    const k = mode === "true" ? 100 / AU_KM : satelliteDistanceToScene(parent.radiusScene, b.data.data.distance_from_parent_1e6_km ?? b.data.data.sat.a_km / 1e6) / len;
    b.offsetScale = k;
    const pp = parent.pivot.position;
    b.pivot.position.set(pp.x + off[0] * k, pp.y + off[2] * k, pp.z - off[1] * k);
    if (b.data.data.synchronous_rotation) { // tidal lock: the same face toward the planet
      moonVec.copy(pp).sub(b.pivot.position);
      b.mesh.rotation.y = tidalLockYaw(moonVec.x, moonVec.z);
    }
  }
  // moons are shown only near their planet (or when they, their planet or a sibling is selected): 25 labels would bury the planets
  const focusParent = selected ? (selected.isMoon ? selected.parentSlug : selected.slug) : null;
  for (const b of bodies) {
    if (!b.isMoon) continue;
    const parent = bodyOf(b.parentSlug);
    const near = parent && camera.position.distanceTo(parent.pivot.position) < Math.max(8 * parent.radiusScene, 12);
    const vis = Boolean(parent) && (near || focusParent === b.parentSlug);
    b.pivot.visible = vis;
    b.moonLine.visible = vis;
    if (vis) {
      const arr = b.moonLine.geometry.attributes.position.array, pp = parent.pivot.position;
      satellitePath(b.data.data.sat, jd, 96).forEach((p, j) => {
        arr[3 * j] = pp.x + p[0] * b.offsetScale; arr[3 * j + 1] = pp.y + p[2] * b.offsetScale; arr[3 * j + 2] = pp.z - p[1] * b.offsetScale;
      });
      b.moonLine.geometry.attributes.position.needsUpdate = true;
    }
  }
  const mp = markers.geometry.attributes.position;
  bodies.forEach((b, i) => {
    const q = b.isMoon && !b.pivot.visible ? bodyOf(b.parentSlug)?.pivot.position ?? b.pivot.position : b.pivot.position; // hidden moons: dot sits on the planet
    mp.setXYZ(i, q.x, q.y, q.z);
  });
  mp.needsUpdate = true;

  const comet = bodies.find((b) => b.isComet);
  if (comet) {
    const cp = comet.pivot.position;
    cometDot.geometry.attributes.position.setXYZ(0, cp.x, cp.y, cp.z);
    cometDot.geometry.attributes.position.needsUpdate = true;
    const rAu = Math.hypot(...helio[comet.slug]);
    const len = Math.max(0, 3 - rAu) * (mode === "true" ? 25 : 7); // illustrative: longer the closer to the Sun
    sunDir.copy(cp).normalize();
    const tp = tail.geometry.attributes.position;
    tp.setXYZ(1, sunDir.x * len, sunDir.y * len, sunDir.z * len);
    tp.needsUpdate = true;
    tail.visible = len > 0;
  }
  if (belt) {
    beltAu = propagateSample(beltRows, beltEpoch, jd, beltAu ?? new Float32Array(beltRows.length * 3));
    const bp = belt.geometry.attributes.position.array;
    for (let k = 0; k < beltRows.length; k++) scenePositionInto(beltAu[3 * k], beltAu[3 * k + 1], beltAu[3 * k + 2], mode, bp, 3 * k);
    belt.geometry.attributes.position.needsUpdate = true;
  }
}

// Adaptive quality: if the first seconds render slowly, turn bloom off once (unless ?fx was explicit).
const perf = { frames: 0, ms: 0, done: params.has("fx") };
function watchPerformance(rawDt) {
  if (perf.done || !fxOn) return;
  if (++perf.frames <= 10) return; // ignore warm-up
  perf.ms += rawDt * 1000;
  if (perf.frames >= 70) {
    perf.done = true;
    if (perf.ms / 60 > 45) { fxOn = false; $("status").textContent = ""; renderStatic(); $("credits").textContent += ` · ${t().autoFx}`; }
  }
}
function frame() {
  const raw = clock.getDelta();
  watchPerformance(raw);
  const dt = Math.min(raw, 0.1);
  if (playing) jd += dt * SPEEDS[speedIdx] / 86400;
  updatePositions();
  for (const b of bodies) {
    const rot = b.data.data.rotation_period_h;
    if (rot && !(b.isMoon && b.data.data.synchronous_rotation)) b.mesh.rotation.y = spinAngle(rot, jd - J2000);
    if (b.clouds) b.clouds.rotation.y = spinAngle(rot, jd - J2000) * 1.06;
  }
  if (selected) { // keep the camera target on the selected body as it moves
    selected.pivot.getWorldPosition(follow);
    const delta = follow.clone().sub(controls.target);
    if (!followLocked && delta.length() < Math.max(0.05 * camera.position.distanceTo(controls.target), 0.5)) followLocked = true;
    controls.target.add(delta.multiplyScalar(followLocked || mode === "true" ? 1 : 0.12));
    camera.position.add(delta);
    const live = $("live");
    if (live && selected.isMoon) {
      const parent = bodyOf(selected.parentSlug);
      const km = parent ? Math.hypot(...satellitePosition(selected.data.data.sat, jd)) : 0;
      const outside = jd < FIT_WINDOW[0] || jd > FIT_WINDOW[1];
      live.textContent = `${t().liveParent}: ${Math.round(km).toLocaleString("en-US")} km${outside ? ` ⚠ ${t().moonOutside}` : ""}`;
    } else if (live && helio[selected.slug]) live.textContent = `${t().live}: ${Math.hypot(...helio[selected.slug]).toFixed(3)} au`;
  }
  const ok = inValidRange(jd);
  $("clock").textContent = `${t().date}: ${(SPEEDS[speedIdx] < 86400 ? dateFromJd(jd).toISOString().replace("T", " ").slice(0, 19) + " UTC" : dateFromJd(jd).toISOString().slice(0, 10))}${ok ? "" : ` ⚠ ${t().outOfRange}`}`;
  $("clock").style.color = ok ? "" : "#ff8a7a";
  controls.update();
  if (fxOn) composer.render(); else renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// ---------- boot
async function boot() {
  $("status").textContent = t().loading;
  try {
    const res = await fetch(`${BASE}data/bodies.json`);
    if (!res.ok) throw new Error(res.status);
    const list = await res.json();
    const beltBody = list.find((b) => b.slug === "asteroid-belt");
    const sample = beltBody?.data.file ? await (await fetch(`${BASE}data/${beltBody.data.file}`)).json() : null;
    build(list, sample);
    $("status").textContent = "";
    applyMode();
    updatePositions();
    const want = params.get("select"); // deep link, e.g. ?select=mars
    if (want) select(bodies.find((b) => b.slug === want) ?? null);
    const dist = Number(params.get("dist")); // deep link: start this close to the selected body, e.g. ?select=saturn&dist=15
    if (selected && dist > 0) {
      selected.pivot.getWorldPosition(follow);
      const dir = camera.position.clone().sub(follow).normalize();
      controls.target.copy(follow);
      camera.position.copy(follow).addScaledVector(dir, dist);
      followLocked = true;
    }
    const q = params.get("ask"); // deep link: ?ask=how+many+moons+does+Mars+have
    if (q) { openAsk(); $("ask-q").value = q; runAsk(q); }
    frame();
  } catch (e) {
    console.error(e);
    $("status").textContent = t().loadError;
  }
}
boot();
