// JPL Horizons reference vectors for the simulated satellites: position relative to the parent planet's
// centre, ecliptic J2000 (ICRF), km, every 300 days over 1950-2050 -> sources/jpl-horizons/satellite-vectors.json.
// Used (offline) to fit mean motions (tools/ingest-satellites.mjs) and to gate accuracy (web/src/ephemeris.test.js).
// Usage: node tools/fetch-horizons-satellites.mjs [--only slug,slug]
import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";
import { SATELLITES, PARENT_ID } from "./lib/satellites.mjs";

const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
const STEP = 300;
const out = join(root, "sources", "jpl-horizons", "satellite-vectors.json");
const prev = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : null;
const sats = prev?.satellites ?? {};
for (const s of SATELLITES) {
  if (only && !only.includes(s.slug)) continue;
  const body = new URLSearchParams({
    format: "json", COMMAND: `'${s.id}'`, OBJ_DATA: "'NO'", MAKE_EPHEM: "'YES'", EPHEM_TYPE: "'VECTORS'",
    CENTER: `'500@${PARENT_ID[s.parent]}'`, REF_PLANE: "'ECLIPTIC'", REF_SYSTEM: "'ICRF'", VEC_TABLE: "'1'", CSV_FORMAT: "'YES'",
    START_TIME: "'1950-01-01'", STOP_TIME: "'2050-01-01'", STEP_SIZE: "'300 d'",
  });
  const res = await fetch("https://ssd.jpl.nasa.gov/api/horizons.api", { method: "POST", body, headers: { "User-Agent": "universe-corpus-builder/0.1" } });
  if (!res.ok) throw new Error(`${s.slug}: HTTP ${res.status}`);
  const text = (await res.json()).result;
  if (!text.includes("$$SOE")) throw new Error(`${s.slug}: ${text.slice(0, 300)}`);
  const rows = text.slice(text.indexOf("$$SOE") + 5, text.indexOf("$$EOE")).trim().split("\n");
  if (rows.length < 100) throw new Error(`${s.slug}: only ${rows.length} rows`);
  sats[s.slug] = rows.map((r) => { const c = r.split(",").map((v) => v.trim()); return [Number(c[0]), Number(c[2]), Number(c[3]), Number(c[4])]; });
  console.log(`ok ${s.slug}`);
  await new Promise((r) => setTimeout(r, 1200));
}
mkdirSync(join(root, "sources", "jpl-horizons"), { recursive: true });
writeFileSync(out, JSON.stringify({
  source: { name: "JPL Horizons API", url: "https://ssd.jpl.nasa.gov/api/horizons.api", retrieved: new Date().toLocaleDateString("sv-SE") },
  license: "Public domain (NASA/JPL-Caltech)",
  frame: "relative to the parent planet centre, ecliptic and mean equinox of J2000 (ICRF axes), geometric", units: "km", columns: ["jd", "x", "y", "z"],
  step_days: STEP, satellites: sats,
}) + "\n");
