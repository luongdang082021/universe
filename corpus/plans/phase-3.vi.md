---
id: plan.phase-3
type: plan
title: "Phase 3: Độ chính xác vật lý"
lang: vi
tags: [phase]
phase: 3
updated: 2026-12-27
status: done
links: [plan.roadmap, adr.0006-ephemeris, design.ephemeris-accuracy, design.scale-and-motion]
---

# Phase 3: Độ chính xác vật lý

Quỹ đạo Kepler từ orbital elements, nghiêng trục, tự quay, chế độ scale (thật / nén log), mặt trăng.

Cổng: vị trí khớp JPL Horizons trong sai số chấp nhận. Ngưỡng đã định lượng: sai số kinh độ ≤ max(2 × danh định JPL, 100″), sai số bán kính < 0,5% (xem `adr.0006-ephemeris`).

Kết quả: yếu tố Kepler JPL (Table 1) nạp vào corpus (`data.elements`), mô hình `web/src/ephemeris.js` kiểm bằng `npm test` với vector Horizons lưu offline (đạt; số đo thực tế trong `design.ephemeris-accuracy`). Web có quỹ đạo elip nghiêng thật, đồng hồ theo ngày thực, hai chế độ tỷ lệ (nén / thật), Mặt Trăng quanh Trái Đất.

Chưa làm (để lại): các mặt trăng khác và Sao Diêm Vương (corpus chưa có yếu tố quỹ đạo của chúng; cần nạp thêm từ JPL SSD, ví dụ trang yếu tố vệ tinh), khoảng thời gian ngoài 1800-2050 (Table 2a/2b), pha và hướng quỹ đạo thật của Mặt Trăng (hiện là minh họa).
