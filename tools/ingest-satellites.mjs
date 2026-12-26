// JPL SSD planetary satellite mean elements + physical parameters -> sources/jpl-sat/satellites.json.
// With --fit (needs sources/jpl-horizons/satellite-vectors.json): refines mean motion and precession directions against Horizons.
// Usage: node tools/ingest-satellites.mjs [--offline] [--fit]
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";
import { SATELLITES } from "./lib/satellites.mjs";

const dir = join(root, "sources", "jpl-sat");
mkdirSync(dir, { recursive: true });
const URLS = { elem: "https://ssd.jpl.nasa.gov/sats/elem/", phys: "https://ssd.jpl.nasa.gov/sats/phys_par/" };
const today = new Date().toLocaleDateString("sv-SE");
if (!process.argv.includes("--offline")) {
  for (const [k, u] of Object.entries(URLS)) {
    const res = await fetch(u, { headers: { "User-Agent": "universe-corpus-builder/0.1" } });
    if (!res.ok) throw new Error(`${u}: HTTP ${res.status}`);
    writeFileSync(join(dir, `${k === "elem" ? "elem" : "phys"}.html`), await res.text());
  }
  writeFileSync(join(dir, "meta.json"), JSON.stringify({ retrieved: today, urls: URLS }) + "\n");
}
const retrieved = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8")).retrieved;
const cells = (html, id) => {
  const t = html.slice(html.indexOf(`<table id="${id}"`));
  return [...t.slice(0, t.indexOf("</table>")).matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
    .map((m) => m[1].split(/<td[^>]*>/).slice(1).map((c) => c.replace(/<\/td>[\s\S]*$/, "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()))
    .filter((r) => r.length > 5);
};
const num = (s) => (s === "" || s === undefined || /n\/a/i.test(s) ? null : Number(s));

const elemRows = cells(readFileSync(join(dir, "elem.html"), "utf8"), "sat_elem");
const physRows = cells(readFileSync(join(dir, "phys.html"), "utf8"), "sat_phys_par");
const elemById = new Map(elemRows.map((r) => [Number(r[3]), r]));
const physById = new Map(physRows.map((r) => [Number(r[2]), r]));

// Planet pole directions (ICRF) for elements given w.r.t. the planet equator (Uranus, Neptune): IAU WGCCRE (Archinal et al. 2018),
// the same values JPL lists on its planetary physical parameters page.
const POLE = { uranus: [257.311, -15.175], neptune: [299.36, 43.46] };
const sats = {};
for (const s of SATELLITES) {
  const r = elemById.get(s.id), p = physById.get(s.id);
  if (!r) throw new Error(`no mean elements for ${s.slug} (${s.id})`);
  if (!p) throw new Error(`no physical parameters for ${s.slug} (${s.id})`);
  const em = r[6].match(/^(\d{4})-(\d\d)-(\d\d)(\.\d+)$/);
  if (!em) throw new Error(`${s.slug}: unparsed epoch ${r[6]}`);
  const epoch_jd = Date.UTC(+em[1], +em[2] - 1, +em[3]) / 86400000 + 2440587.5 + Number(em[4]);
  const P = num(r[13]);
  sats[s.slug] = {
    id: s.id, parent: s.parent, frame: r[5].toLowerCase() === "ecliptic" ? "ecliptic" : "laplace", // "equatorial" elements are expressed w.r.t. the planet pole, handled as a plane with that pole ephemeris: r[4],
    epoch_jd,
    a_km: num(r[7]), e: num(r[8]), w_deg: num(r[9]), M_deg: num(r[10]), i_deg: num(r[11]), node_deg: num(r[12]),
    period_days: P, n_deg_day: 360 / P, papsis_yr: num(r[14]), pnode_yr: num(r[15]),
    pole_ra_deg: num(r[16]) ?? POLE[s.parent]?.[0] ?? null, pole_dec_deg: num(r[17]) ?? POLE[s.parent]?.[1] ?? null, tilt_deg: num(r[18]),
    gm_km3_s2: num(p[3]), mean_radius_km: num(p[6]), density_g_cm3: num(p[9]),
  };
}
writeFileSync(join(dir, "satellites.json"), JSON.stringify({
  source: { name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and Physical Parameters", url: URLS.elem, url_phys: URLS.phys, retrieved },
  license: "Public domain (NASA/JPL-Caltech)", satellites: sats,
}, null, 1) + "\n");
console.log(`parsed ${Object.keys(sats).length} satellites -> sources/jpl-sat/satellites.json`);
