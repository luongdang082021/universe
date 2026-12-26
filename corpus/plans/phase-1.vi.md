---
id: plan.phase-1
type: plan
title: "Phase 1: Corpus và công cụ RAG lõi"
lang: vi
tags: [phase]
phase: 1
updated: 2026-12-27
status: active
links: [plan.roadmap]
---

# Phase 1: Corpus và công cụ RAG lõi

Công cụ `ingest`, `build`, `query`, `eval`, `plan`, `sync-web`. Dữ liệu bắt đầu từ Mặt Trời và 8 hành tinh rồi mở rộng: mặt trăng, hành tinh lùn, tiểu hành tinh, sao chổi, khái niệm, sứ mệnh. Nguồn: NASA/JPL, IAU, Wikipedia vi/en (ghi rõ giấy phép).

Cổng: `eval` đạt ngưỡng recall@k đã đặt và `validate` sạch.

Tiến độ: xong `build`, `query`, `eval`, embedding + hybrid search (`adr.0004-vector-search`), và `ingest-nasa` cho Mặt Trời, 8 hành tinh, Mặt Trăng, Sao Diêm Vương (song ngữ) cùng bảng so sánh hành tinh. Còn lại: mặt trăng khác, hành tinh lùn khác, tiểu hành tinh, sao chổi, khái niệm, sứ mệnh (nguồn Wikipedia/NASA SSE), và mở rộng golden set để chỉnh RRF.
