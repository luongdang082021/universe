// Screenshot the built web app (web/dist) with the locally installed Chrome, waiting for textures to load.
// Usage: node tools/screenshot.mjs "<query string>" <out.png> [--size 1280x800] [--wait 4000]
//          [--eval "<js run in the page after load>"] [--waitfor "<css selector>"] [--timeout 300000]
//   e.g. node tools/screenshot.mjs "lang=en&date=2026-12-27&select=saturn&fx=0" out.png
// Software WebGL (SwiftShader) is used, so it is slow with effects on; add fx=0 for quick checks.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { existsSync } from "node:fs";
import puppeteer from "puppeteer-core";
import { root } from "./lib/corpus.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : d; };
const [w, h] = opt("--size", "1280x800").split("x").map(Number);
const wait = Number(opt("--wait", 4000));
const evalJs = opt("--eval", null), waitFor = opt("--waitfor", null), timeout = Number(opt("--timeout", 120000));
const [query = "", out = "screenshot.png"] = args;
const CHROME = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && existsSync(p));
if (!CHROME) { console.error("no Chrome/Edge found: set CHROME_PATH"); process.exit(1); }
const dist = join(root, "web", "dist");
if (!existsSync(join(dist, "index.html"))) { console.error("web/dist missing: run `npm run web:build`"); process.exit(1); }

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png" };
const server = createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = join(dist, p === "/" ? "index.html" : p);
    if (!file.startsWith(dist)) throw new Error("outside dist");
    const data = await readFile(file); // read first: a missing file must reach the catch before any header is sent
    res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", protocolTimeout: Math.max(timeout, 180000), args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-gpu", "--no-sandbox"] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  const problems = [];
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") problems.push(`console.error: ${m.text()}`); });
  page.on("response", (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
  page.on("requestfailed", (r) => problems.push(`request failed: ${r.url()}`));
  if (process.env.SHOT_DEBUG) { page.on("response", (r) => console.log("resp", r.status(), r.url().slice(0, 110))); page.on("console", (m) => console.log("console", m.type(), m.text().slice(0, 200))); }
  await page.goto(`http://localhost:${port}/?${query}`, { waitUntil: "load", timeout: 120000 });
  await page.waitForSelector("body[data-ready]", { timeout: 120000 }); // set by main.js when all textures are loaded
  if (evalJs) await page.evaluate(evalJs);
  if (waitFor) await page.waitForSelector(waitFor, { timeout });
  await new Promise((r) => setTimeout(r, wait));
  await page.screenshot({ path: out });
  console.log(`saved ${out}${problems.length ? `\n${problems.join("\n")}` : " (no page errors)"}`);
} finally {
  await browser.close();
  server.close();
}
