---
id: plan.phase-10
type: plan
title: "Phase 10: Sự kiện theo mốc thời gian"
lang: vi
tags:
  - phase
phase: 10
updated: 2026-12-27
status: draft
links:
  - plan.roadmap
  - design.visuals
---

# Phase 10: Sự kiện theo mốc thời gian

Mục tiêu: dòng thời gian có sự kiện, nhảy tới sự kiện, và hiển thị đúng thế giới lúc đó.

Phạm vi:
- Sự kiện tính được từ mô hình: cận nhật/viễn nhật, xung đối, giao hội, nhật thực/nguyệt thực, quá cảnh Sao Thủy/Sao Kim; kiểm bằng danh sách tham chiếu (Horizons, NASA).
- Sự kiện lịch sử có dữ liệu corpus: phóng và bay qua của tàu (Voyager, Cassini, New Horizons...), đổ bộ, phát hiện thiên thể; mỗi sự kiện có ngày, nguồn, liên kết tới tài liệu.
- Quỹ đạo tàu vũ trụ chính (Voyager 1/2, Cassini, New Horizons) từ Horizons, vẽ trong cảnh.
- Giao diện: thanh dòng thời gian, danh sách sự kiện lọc theo loại, deep link `?event=`.

Cổng: sự kiện tính được lệch dưới ngưỡng nêu so với tham chiếu; sự kiện lịch sử đều có nguồn; `validate` kiểm schema sự kiện.

Rủi ro: cần loại tài liệu hoặc schema mới cho sự kiện; độ chính xác ngoài 1800-2050 (xem Phase 11); nhật thực cần mô hình Mặt Trăng chính xác hơn (phụ thuộc Phase 7).
