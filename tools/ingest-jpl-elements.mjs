// JPL SSD "Approximate Positions of the Planets", Table 1 (Keplerian elements + rates,
// valid 1800-2050 AD) -> sources/jpl-ssd/elements.json
// Usage: node tools/ingest-jpl-elements.mjs [--offline]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { root } from "./lib/corpus.mjs";

const URL_ = "https://ssd.jpl.nasa.gov/planets/approx_pos.html";
const dir = join(root, "sources", "jpl-ssd");
mkdirSync(dir, { recursive: true });
const htmlPath = join(dir, "approx_pos.html");
const today = new Date().toLocaleDateString("sv-SE");
if (!process.argv.includes("--offline")) {
  const res = await fetch(URL_, { headers: { "User-Agent": "universe-corpus-builder/0.1" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  writeFileSync(htmlPath, await res.text());
  writeFileSync(join(dir, "meta.json"), JSON.stringify({ retrieved: today, url: URL_ }) + "\n");
}
const html = readFileSync(htmlPath, "utf8");
const retrieved = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8")).retrieved;

// Table 1 lives in the first <pre> after the "Table 1" heading.
const after = html.slice(html.indexOf("<h4>Table 1</h4>"));
const pre = after.slice(after.indexOf("<pre>"), after.indexOf("</pre>"));
const lines = pre.split("\n").map((l) => l.replace(/<[^>]*>/g, "")).filter((l) => /\d/.test(l) && !/^-+$/.test(l.trim()));
const SLUG = { Mercury: "mercury", Venus: "venus", "EM Bary": "earth", Mars: "mars", Jupiter: "jupiter", Saturn: "saturn", Uranus: "uranus", Neptune: "neptune" };
const KEYS = ["a", "e", "I", "L", "long_peri", "long_node"];
const planets = {};
for (let i = 0; i < lines.length; i += 2) {
  const m = lines[i].match(/^(\D+?)\s+(-?[\d.]+(?:\s+-?[\d.]+){5})\s*$/);
  const rates = lines[i + 1].trim().split(/\s+/).map(Number);
  if (!m || rates.length !== 6) throw new Error(`unparsed row: ${lines[i]}`);
  const slug = SLUG[m[1].trim()];
  if (!slug) throw new Error(`unknown body ${m[1]}`);
  const base = m[2].split(/\s+/).map(Number);
  planets[slug] = Object.fromEntries(KEYS.map((k, j) => [k, [base[j], rates[j]]]));
}
if (Object.keys(planets).length !== 8) throw new Error(`expected 8 planets, got ${Object.keys(planets).length}`);

const out = {
  source: { name: "JPL SSD: Approximate Positions of the Planets, Table 1", url: URL_, retrieved },
  license: "Public domain (NASA/JPL-Caltech)",
  epoch: "J2000 (JD 2451545.0)",
  valid: "1800-2050 AD",
  frame: "mean ecliptic and equinox of J2000",
  units: { a: "au, au/century", e: "dimensionless, per century", I: "deg, deg/century", L: "deg, deg/century (mean longitude)", long_peri: "deg, deg/century (longitude of perihelion)", long_node: "deg, deg/century (longitude of ascending node)" },
  note: "The 'earth' entry is the Earth-Moon barycenter. Each element is [value at J2000, rate per Julian century].",
  // nominal heliocentric longitude errors (arcsec) for 1800-2050 as published on the JPL page
  nominal_longitude_error_arcsec: { mercury: 15, venus: 20, earth: 20, mars: 40, jupiter: 400, saturn: 600, uranus: 50, neptune: 10 },
  planets,
};
writeFileSync(join(dir, "elements.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`parsed ${Object.keys(planets).length} planets -> sources/jpl-ssd/elements.json`);
