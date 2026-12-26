---
id: plan.phase-1
type: plan
title: "Phase 1: Corpus và công cụ RAG lõi"
lang: vi
tags: [phase]
phase: 1
updated: 2026-12-27
status: done
links: [plan.roadmap]
---

# Phase 1: Corpus và công cụ RAG lõi

Công cụ `ingest`, `build`, `query`, `eval`, `plan`, `sync-web`. Dữ liệu bắt đầu từ Mặt Trời và 8 hành tinh rồi mở rộng: mặt trăng, hành tinh lùn, tiểu hành tinh, sao chổi, khái niệm, sứ mệnh. Nguồn: NASA/JPL, IAU, Wikipedia vi/en (ghi rõ giấy phép).

Cổng: `eval` đạt ngưỡng recall@k đã đặt và `validate` sạch.

Kết quả: corpus 156 tài liệu song ngữ vi/en (1.010 chunk): số liệu NASA cho Mặt Trời, 8 hành tinh, Mặt Trăng, Sao Diêm Vương; bản mô tả Wikipedia cho các thiên thể đó và thêm mặt trăng, hành tinh lùn, tiểu hành tinh, sao chổi, vùng (vành đai, Kuiper, Oort), 17 khái niệm, 12 sứ mệnh. Công cụ: `validate`, `build[:embed]`, `query`, `eval`, `ingest-nasa`, `ingest-wikipedia`. Eval (38 câu, recall@3): BM25 0,92, vector 0,97, hybrid 0,95 (qua ngưỡng 0,9). Chưa làm: tool `plan`, `sync-web` (chuyển sang Phase 2), tinh chỉnh trọng số RRF (cần golden set lớn hơn), thêm sao chổi/tiểu hành tinh khác.
