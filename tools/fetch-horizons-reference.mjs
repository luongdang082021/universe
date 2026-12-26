// JPL Horizons reference vectors (heliocentric, ecliptic J2000, AU) for the 8 planet barycenters
// -> sources/jpl-horizons/reference-vectors.json. Used by the ephemeris accuracy test (offline).
// Usage: node tools/fetch-horizons-reference.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";

const AU_KM = 149597870.7;
const BARY = { mercury: 1, venus: 2, earth: 3, mars: 4, jupiter: 5, saturn: 6, uranus: 7, neptune: 8 };
const jd = (iso) => Date.parse(iso) / 86400000 + 2440587.5; // UTC date -> JD (TDB-UTC ~ 1 min: negligible here)
const EPOCHS = ["1850-01-01T00:00:00Z", "1900-01-01T00:00:00Z", "1950-01-01T00:00:00Z", "2000-01-01T12:00:00Z", "2026-12-27T00:00:00Z", "2040-01-01T00:00:00Z"].map((d) => ({ date: d, jd: jd(d) }));

const result = {};
for (const [slug, id] of Object.entries(BARY)) {
  const u = new URL("https://ssd.jpl.nasa.gov/api/horizons.api");
  u.search = new URLSearchParams({
    format: "json", COMMAND: `'${id}'`, OBJ_DATA: "'NO'", MAKE_EPHEM: "'YES'", EPHEM_TYPE: "'VECTORS'",
    CENTER: "'@sun'", REF_PLANE: "'ECLIPTIC'", REF_SYSTEM: "'ICRF'", VEC_TABLE: "'1'", CSV_FORMAT: "'YES'",
    TLIST: `'${EPOCHS.map((e) => e.jd.toFixed(6)).join(" ")}'`,
  });
  const res = await fetch(u, { headers: { "User-Agent": "universe-corpus-builder/0.1" } });
  if (!res.ok) throw new Error(`${slug}: HTTP ${res.status}`);
  const text = (await res.json()).result;
  const rows = text.slice(text.indexOf("$$SOE") + 5, text.indexOf("$$EOE")).trim().split("\n");
  if (rows.length !== EPOCHS.length) throw new Error(`${slug}: expected ${EPOCHS.length} rows, got ${rows.length}`);
  result[slug] = rows.map((r) => {
    const c = r.split(",").map((s) => s.trim());
    return { jd: Number(c[0]), xyz_au: [c[2], c[3], c[4]].map((v) => Number(v) / AU_KM) };
  });
  console.log(`ok ${slug}`);
  await new Promise((r) => setTimeout(r, 1000));
}
mkdirSync(join(root, "sources", "jpl-horizons"), { recursive: true });
writeFileSync(join(root, "sources", "jpl-horizons", "reference-vectors.json"), JSON.stringify({
  source: { name: "JPL Horizons API (DE441), barycenters 1-8", url: "https://ssd.jpl.nasa.gov/api/horizons.api", retrieved: new Date().toLocaleDateString("sv-SE") },
  license: "Public domain (NASA/JPL-Caltech)",
  frame: "heliocentric, ecliptic and mean equinox of J2000, ICRF, geometric", units: "au",
  epochs: EPOCHS, planets: result,
}, null, 1) + "\n");
