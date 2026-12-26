// Browser RAG client against the exported artefacts (skipped if `npm run build && npm run export-rag` was not run).
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadRag, ask, bodySlug, describe } from "./rag.js";

const dir = fileURLToPath(new URL("../public/rag/", import.meta.url));
const skip = !existsSync(dir + "manifest.json") && "web/public/rag missing: run `npm run build && npm run export-rag`";
const fileFetch = async (url) => {
  const p = dir + url.split("rag/")[1];
  if (!existsSync(p)) return { ok: false, status: 404 };
  const buf = await readFile(p);
  return { ok: true, status: 200, json: async () => JSON.parse(buf.toString("utf8")), arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) };
};

test("bodySlug maps companion documents to the simulated body", () => {
  assert.equal(bodySlug("body.mars"), "mars");
  assert.equal(bodySlug("body.mars.about"), "mars");
  assert.equal(bodySlug("body.halley-comet.orbit"), "halley-comet");
  assert.equal(bodySlug("concept.tide"), null);
});

test("keyword search answers a Vietnamese question with cited passages", { skip }, async () => {
  const rag = await loadRag("./", (u) => fileFetch(u));
  const res = await ask(rag, "Sao Hỏa có bao nhiêu mặt trăng", { k: 3, lang: "vi" });
  assert.ok(res.length > 0 && res.length <= 3);
  assert.ok(res.every((r) => r.chunk.lang === "vi" && ["body", "concept", "mission"].includes(r.chunk.type)), "language and content-type filters");
  assert.ok(res.some((r) => r.chunk.docId.startsWith("body.mars")), "Mars document in the top results");
  assert.ok(res.every((r) => r.chunk.source?.[0]?.url && r.chunk.license), "every passage carries source and license");
});

test("at most 2 passages per document", { skip }, async () => {
  const rag = await loadRag("./", (u) => fileFetch(u));
  const res = await ask(rag, "Jupiter", { k: 8, lang: "en" });
  const counts = {};
  for (const r of res) counts[r.chunk.docId] = (counts[r.chunk.docId] ?? 0) + 1;
  assert.ok(Object.values(counts).every((n) => n <= 2));
});

test("project documents are hidden unless requested", { skip }, async () => {
  const rag = await loadRag("./", (u) => fileFetch(u));
  const q = "ADR vector search int8 RRF";
  assert.ok((await ask(rag, q, { k: 5, lang: "vi" })).every((r) => r.chunk.type !== "decision"));
  assert.ok((await ask(rag, q, { k: 5, lang: "vi", includeProject: true })).some((r) => r.chunk.type === "decision"));
});

test("describe returns a Wikipedia-sourced description in the requested language", { skip }, async () => {
  const rag = await loadRag("./", (u) => fileFetch(u));
  const d = describe(rag, "mars", "en");
  assert.ok(d && d.text.length > 100 && d.text.length < 700 && /Wikipedia/.test(d.source.name));
  assert.equal(describe(rag, "no-such-body", "en"), null);
});

test("descriptions exclude the attribution trailer", { skip }, async () => {
  const rag = await loadRag("./", (u) => fileFetch(u));
  for (const slug of ["pluto", "mars", "jupiter"]) for (const lang of ["vi", "en"]) {
    const d = describe(rag, slug, lang);
    if (d) assert.ok(!/---|\]\(http/.test(d.text), `${slug}/${lang}`);
  }
});
