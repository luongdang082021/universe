# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Static website (no backend) simulating the Solar System, backed by a RAG knowledge base about the universe. The corpus and RAG tools are built **before** the web app; the web is then built in phases, framework first, detail later. The roadmap is itself corpus data: `corpus/plans/roadmap.vi.md` and `phase-N.vi.md`.

## Commands

- `npm install`
- `npm run validate` — validates every document in `corpus/` (frontmatter schema, filename `<slug>.<lang>.md`, unique `(id, lang)`, `links` resolve to existing ids). Must pass before finishing any corpus change.

- `npm run build` — corpus → `build/chunks.json` + `build/bm25.json` (chunks split by heading, ≤300 words; BM25 with diacritic folding + bigrams). `npm run build:embed` additionally writes `build/vectors.i8` (int8, 384-d, `Xenova/multilingual-e5-small`; first run downloads the model). Retrieval libs in `tools/lib/` (`bm25`, `vec`, `retrieve`) are pure JS so the browser can reuse them.
- `npm run query -- "câu hỏi" [-k 5] [--lang vi] [--type body] [--mode bm25|vec|hybrid]` — try retrieval (needs `build` first; hybrid needs `build:embed`).
- `npm run eval` — golden-set check (`eval/golden.json`; recall@k at doc level + MRR for each available mode; exits 1 if the best available mode is below its entry in `thresholds`). Add cases whenever you add corpus content.
- `npm run ingest:nasa[:offline]` — regenerates `corpus/bodies/*` and `corpus/concepts/planet-comparison.*` from NASA fact-sheet snapshots in `sources/nasa-nssdca/`. These docs have `generated: true` and are overwritten on each run; to hand-edit one, remove that flag.

- `node tools/ingest-wikipedia.mjs [--only slug,slug]` — pulls the topics in `sources/wikipedia/topics.json` (vi via interlanguage links; CC BY-SA, revision recorded; needs network, ~15 min because of rate limits, so use `--only` for single topics).

- `npm run sync-web` — corpus → `web/public/data/bodies.json` (git-ignored, generated). `npm run web:dev` / `npm run web:build` run it first, then Vite in `web/` (own `package.json`; run `npm install` inside `web/` once). `npm test` runs the pure-model unit tests in `web/src/`.

Web app (`web/`): Vite + Three.js, plain JS (ADR-0005). `src/model.js` = pure simulation math (scales, orbits, spin); `src/main.js` = scene/UI; `src/i18n.js` = UI strings only. Physical data must come from `bodies.json`, never be hard-coded. Positions come from JPL Keplerian elements stored in the corpus (`data.elements`, ADR-0006) via the pure `src/ephemeris.js`; two scale modes (compressed / true), see `corpus/design/scale-and-motion.vi.md`. The Moon's phase/orientation are illustrative. `npm test` includes an accuracy gate against JPL Horizons reference vectors saved in `sources/jpl-horizons/` (offline; refresh with `node tools/fetch-horizons-reference.mjs`). Element table refresh: `node tools/ingest-jpl-elements.mjs` then `npm run ingest:nasa:offline`. Phase 4 visuals use real data where possible (textures from Solar System Scope CC BY 4.0, Saturn ring radii, 1500-asteroid JPL SBDB sample, Halley elements) and label decorative effects; see `corpus/design/visuals.vi.md`. Ingest commands: `node tools/ingest-textures.mjs`, `node tools/ingest-small-bodies.mjs [--offline]`. `npm run screenshot -- "<query>" out.png [--size 1280x800]` renders the built app (`web/dist`) in the local Chrome and waits for textures; the page also accepts `dist=<n>` to start close to the selected body, `fx=0` to disable bloom. (Plain `chrome --headless --virtual-time-budget` screenshots hang on this page: use the screenshot tool.) `npm run budget` checks `web/budget.json`.

Phase 5 (ADR-0008): the Q&A panel (`web/src/rag.js`) loads `web/public/rag/` (`npm run check` runs build + export-rag; `rag.test.js` skips if `web/public/rag` is missing). It imports `tools/lib/retrieve.mjs`, so Node and browser share retrieval code. Keyword search is the default; semantic search is opt-in (downloads the ~113 MB model from the Hugging Face Hub in the browser). `SHOT_DEBUG=1` makes the screenshot tool print every response/console line; it also accepts `--eval`, `--waitfor`.

Phase 6: `.github/workflows/check.yml` also deploys `web/dist` to GitHub Pages on `main` (needs Pages source = GitHub Actions). The page auto-disables bloom if the first frames are slow unless `?fx=` is given.

Phase 7 satellites: `npm run ingest:satellites[:offline]` = `ingest-satellites` (JPL mean elements + physical params -> `sources/jpl-sat/satellites.json`) + `fit-satellites` (tunes mean motion against `sources/jpl-horizons/satellite-vectors.json`, refresh with `node tools/fetch-horizons-satellites.mjs`) + `build-satellite-docs` (writes `corpus/bodies/<slug>.orbit.*`, generated). The simulated list lives in `tools/lib/satellites.mjs`. Accuracy tiers and limits: `corpus/design/satellites.vi.md`. Re-running ingest overwrites the fit, so always run all three.

Deep links for checking the UI: `?lang=en&select=saturn&date=2026-12-27&scale=true` (also `ask=<question>`).

Supporting tools (ADR-0007, all `npm run <name> -- args`):
- `check [--embed] [--web]` — runs validate, golden id check, sync-web, build, eval, tests in order; use before finishing any change (CI runs it without `--embed`, i.e. BM25 gate only).
- `plan new <plan|adr|design> "Title" [--tags a,b] [--links id,id] [--phase N]`, `plan status <id> <draft|active|done|superseded>`, `plan list [--type] [--status]` — create/update planning docs through the tool so they stay schema-valid (ADR numbers auto-increment).
- `ask "question" [--json] [--lang] [-k]` — retrieval with source/license citations (what the web Q&A will show).
- `stats [--strict]` — corpus health report (language pairs, chunk size distribution, licenses, unlinked plan docs).
- `golden add "question" id[,id]` / `golden check` — manage `eval/golden.json`.
- `export-rag` — packages `build/` (needs `build:embed`) into `web/public/rag/` for the Phase 5 browser RAG.
- `build:embed` caches embeddings by sha1(model+text) in `build/embed-cache.json`: re-running after small corpus edits takes seconds. A plain `build` deletes the vectors (they would no longer match the chunks).
 See `corpus/plans/architecture.vi.md`.

## Architecture rules

- **`corpus/` is the single source of truth** (ADR-0001). Body data, plans, decisions and design principles are all markdown + YAML frontmatter validated by `schema/doc.schema.json`. The web must never hard-code physical data; it reads artefacts generated from the corpus.
- **Plans and design decisions must be recorded as corpus documents**, not only in chat or code comments: plans in `corpus/plans/`, ADRs in `corpus/decisions/`, design guidelines in `corpus/design/`. When a plan or decision changes, update the document (`status`, `updated`) and run `validate`.
- Doc types `body`, `concept`, `mission` require `source` (name + url) and `license`; `plan` and `decision` require `status`.
- Bilingual corpus (vi + en): one file per language, same `id`. Plans/decisions are `vi` only so far; generated body docs exist in both.
- RAG runs in the browser (ADR-0002): index and embeddings are precomputed at build time into `build/` (git-ignored); default answers are retrieval with citations, no LLM. No vector DB (ADR-0004): flat int8 vectors + brute-force cosine, fused with BM25 via RRF; revisit above ~20k chunks.
- Stack: Node (ESM `.mjs` for now), Vite + Three.js for web, GitHub Pages hosting (ADR-0003).
