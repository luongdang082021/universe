---
id: design.scale-and-motion
type: design
title: Tỷ lệ và chuyển động trong mô phỏng
lang: vi
tags: [design, scale, orbit, simulation]
updated: 2026-12-27
links: [design.principles, plan.phase-2, plan.phase-3]
---

# Tỷ lệ và chuyển động

## Tỷ lệ nén (Phase 2)

Khoảng cách và kích thước thật chênh nhau quá lớn nên không thể nhìn cùng lúc, vì vậy Phase 2 dùng tỷ lệ nén và luôn hiển thị dòng cảnh báo "không theo tỷ lệ thật" (nguyên tắc 3 của `design.principles`).

- Khoảng cách tới Mặt Trời: `12 × sqrt(d / 57,9)` đơn vị cảnh, với d tính theo triệu km (Sao Thủy = 12).
- Bán kính hành tinh: `0,35 × (đường kính_km / 1000)^0,45`.
- Mặt Trời: bán kính cố định 5 (nếu nén theo công thức trên vẫn che khuất các hành tinh trong).

Các hàm này nằm trong `web/src/model.js`. Chế độ tỷ lệ thật sẽ thêm ở Phase 3 và cho người dùng chuyển qua lại.

## Chuyển động (Phase 2)

- Quỹ đạo tròn, nằm trong mặt phẳng hoàng đạo (chưa có độ lệch tâm và độ nghiêng quỹ đạo); chu kỳ lấy từ `orbital_period_days`.
- Pha ban đầu của từng hành tinh là giá trị minh họa, KHÔNG phải vị trí thật tại một thời điểm. Phase 3 thay bằng orbital elements.
- Tự quay theo `rotation_period_h` (dấu âm là quay ngược), nghiêng trục theo `obliquity_deg`. Ở tốc độ mô phỏng cao hình ảnh quay sẽ bị răng cưa thời gian (aliasing); chấp nhận ở Phase 2.
- Tốc độ: 1, 10, 30, 365, 3650 ngày/giây.
