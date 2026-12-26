---
id: plan.phase-2
type: plan
title: "Phase 2: Khung web"
lang: vi
tags: [phase]
phase: 2
updated: 2026-12-27
status: done
links: [plan.roadmap, adr.0005-web-stack, design.scale-and-motion]
---

# Phase 2: Khung web

Vite + Three.js: Mặt Trời và 8 hành tinh bằng hình cầu đơn giản, quỹ đạo, camera orbit, điều khiển thời gian. Số liệu nạp từ `bodies.json` do `sync-web` sinh ra.

Cổng: chạy được trên trình duyệt, không có số liệu vật lý hard-code ngoài corpus.

Kết quả: `web/` (Vite + Three.js) hiển thị Mặt Trời và 8 hành tinh (quỹ đạo tròn, tỷ lệ nén có cảnh báo), camera orbit, tạm dừng và 5 mức tốc độ, bấm để xem số liệu và nguồn, chuyển vi/en, deep link `?lang=en&select=saturn`. Số liệu đến từ `bodies.json` do `sync-web` sinh từ corpus. Chưa có: mặt trăng, Sao Diêm Vương, quỹ đạo thật (Phase 3), texture (Phase 4). Kiểm tra: `npm test` (mô hình), `npm run web:build`, chụp màn hình bằng Chrome headless; chưa kiểm thử thao tác chuột/cảm ứng trên thiết bị thật.
