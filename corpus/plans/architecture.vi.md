---
id: plan.architecture
type: plan
title: Kiến trúc tổng thể
lang: vi
tags: [architecture, rag, static-site]
updated: 2026-12-27
status: active
links: [adr.0001-corpus-single-source, adr.0002-rag-runtime, adr.0003-stack, adr.0004-vector-search, adr.0007-tooling]
---

# Kiến trúc tổng thể

## Cấu trúc thư mục

- `corpus/` là nguồn sự thật: markdown kèm YAML frontmatter, chia theo `bodies`, `concepts`, `missions`, `plans`, `decisions`, `design`.
- `schema/` chứa JSON Schema cho frontmatter.
- `tools/` là bộ công cụ RAG dạng CLI.
- `build/` chứa sản phẩm sinh ra (chunks, index, embeddings), không commit.
- `web/` là site static (Vite + Three.js).

## Luồng dữ liệu

1. **Build-time:** parse corpus, validate schema, chunk theo heading (200-400 token, giữ `id` và nguồn), tạo embedding, xuất index.
2. **Run-time (trình duyệt):** tìm kiếm lai BM25 + cosine trên vector tính sẵn. Embedding câu truy vấn dùng model nhỏ chạy trong trình duyệt. Có fallback chỉ BM25.
3. Phần sinh câu trả lời mặc định là retrieval kèm trích dẫn, không dùng LLM (xem `adr.0002-rag-runtime`).

## Bộ công cụ

`ingest` (lấy dữ liệu nguồn), `validate`, `build`, `query`, `eval` (golden set, recall@k), `plan` (thêm/cập nhật tài liệu kế hoạch đúng schema), `sync-web` (xuất `bodies.json` cho web).

Trạng thái hiện tại: có `validate`, `build` (chunk + BM25 + vector, có cache embedding), `query`, `ask`, `eval`, `golden`, `stats`, `plan`, `export-rag` (đóng gói cho ô hỏi đáp trên web, ADR-0008), `check`, `sync-web`, `ingest-nasa`, `ingest-jpl-elements`, `ingest-wikipedia`, `fetch-horizons-reference`. Chi tiết và lý do: `adr.0007-tooling`; quyết định về vector DB: `adr.0004-vector-search`.
