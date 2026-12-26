---
id: plan.phase-4
type: plan
title: "Phase 4: Chi tiết hình ảnh"
lang: vi
tags: [phase]
phase: 4
updated: 2026-12-27
status: done
links: [plan.roadmap, design.visuals]
---

# Phase 4: Chi tiết hình ảnh

Texture, vành Sao Thổ, khí quyển, bloom, vành đai tiểu hành tinh, sao chổi.

Cổng: đạt ngân sách kích thước tĩnh (JS ≤ 200 KB gzip, texture ≤ 8 MiB, dữ liệu ≤ 400 KiB; xem `design.visuals`). Ngân sách khung hình trên GPU thật chưa đo được, chuyển sang Phase 6.

Kết quả: texture thật (13 tệp, 6,1 MiB, ghi công trong corpus), vành Sao Thổ theo bán kính NASA, hào quang khí quyển và mây Trái Đất, bloom Mặt Trời (có nút tắt), vành đai 1.500 tiểu hành tinh thật từ JPL SBDB, sao chổi Halley với yếu tố thật, nền Ngân Hà. Ngân sách tĩnh đạt: JS 135 KB gzip, texture 6,1 MiB, dữ liệu 97 KiB (`npm run budget`). Đã kiểm tra bằng ảnh chụp ở cả hai chế độ tỷ lệ.

Chưa làm: vành của Sao Mộc/Thiên Vương/Hải Vương, mặt trăng ngoài Mặt Trăng, Sao Diêm Vương, đo FPS trên GPU thật, tự giảm chất lượng trên thiết bị yếu (Phase 6). Đuôi sao chổi chỉ là đường thẳng minh họa.
