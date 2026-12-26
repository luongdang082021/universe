# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Static website (no backend) simulating the Solar System, backed by a RAG knowledge base about the universe. The corpus and RAG tools are built **before** the web app; the web is then built in phases, framework first, detail later. The roadmap is itself corpus data: `corpus/plans/roadmap.vi.md` and `phase-N.vi.md`.

## Commands

- `npm install`
- `npm run validate` — validates every document in `corpus/` (frontmatter schema, filename `<slug>.<lang>.md`, unique `(id, lang)`, `links` resolve to existing ids). Must pass before finishing any corpus change.

- `npm run build` — corpus → `build/chunks.json` + `build/bm25.json` (chunks split by heading, ≤300 words; BM25 with diacritic folding + bigrams, serializable so the browser can reuse `tools/lib/bm25.mjs`).
- `npm run query -- "câu hỏi" [-k 5] [--lang vi] [--type body]` — try retrieval from the CLI (needs `build` first).
- `npm run eval` — golden-set retrieval check (`eval/golden.json`: recall@k at doc level + MRR; exits 1 below `threshold`). Add cases whenever you add corpus content.

Not yet implemented: `ingest`, embeddings/hybrid search, `plan`, `sync-web`, and the `web/` app. See `corpus/plans/architecture.vi.md`.

## Architecture rules

- **`corpus/` is the single source of truth** (ADR-0001). Body data, plans, decisions and design principles are all markdown + YAML frontmatter validated by `schema/doc.schema.json`. The web must never hard-code physical data; it reads artefacts generated from the corpus.
- **Plans and design decisions must be recorded as corpus documents**, not only in chat or code comments: plans in `corpus/plans/`, ADRs in `corpus/decisions/`, design guidelines in `corpus/design/`. When a plan or decision changes, update the document (`status`, `updated`) and run `validate`.
- Doc types `body`, `concept`, `mission` require `source` (name + url) and `license`; `plan` and `decision` require `status`.
- Bilingual corpus (vi + en): one file per language, same `id`. Currently only `vi` exists for plans/decisions.
- RAG runs in the browser (ADR-0002): index and embeddings are precomputed at build time into `build/` (git-ignored); default answers are retrieval with citations, no LLM.
- Stack: Node (ESM `.mjs` for now), Vite + Three.js for web, GitHub Pages hosting (ADR-0003).
