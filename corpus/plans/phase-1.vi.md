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

Tiến độ: bước 1 xong (`build`, `query`, `eval` + golden set trên tài liệu kế hoạch). Golden set hiện chỉ kiểm tài liệu kế hoạch nên recall 1.00 chưa có nhiều ý nghĩa; cần thêm case khi có dữ liệu thiên thể. Tiếp theo: tài liệu `body` cho Mặt Trời và 8 hành tinh, rồi `ingest`, rồi embedding/hybrid search.
