---
id: design.scale-and-motion
type: design
title: Tỷ lệ và chuyển động trong mô phỏng
lang: vi
tags: [design, scale, orbit, simulation]
updated: 2026-12-27
links: [design.principles, plan.phase-2, plan.phase-3, adr.0006-ephemeris, design.ephemeris-accuracy]
---

# Tỷ lệ và chuyển động

## Hai chế độ tỷ lệ (Phase 2 và 3)

Người dùng chuyển qua lại bằng nút trên thanh tiêu đề; dòng chú thích luôn nêu chế độ đang dùng. Chế độ tỷ lệ thật (Phase 3): 1 au = 100 đơn vị cảnh, bán kính thiên thể đúng tỷ lệ, hành tinh gần như không thấy nên có chấm đánh dấu cỡ cố định trên màn hình và có thể bấm vào chấm để chọn. Vị trí và quỹ đạo elip ở cả hai chế độ lấy từ `ephemeris.js` (xem `adr.0006-ephemeris`); chế độ nén chỉ nén khoảng cách theo phương xuyên tâm, giữ nguyên hướng.

## Tỷ lệ nén

Khoảng cách và kích thước thật chênh nhau quá lớn nên không thể nhìn cùng lúc, vì vậy Phase 2 dùng tỷ lệ nén và luôn hiển thị dòng cảnh báo "không theo tỷ lệ thật" (nguyên tắc 3 của `design.principles`).

- Khoảng cách tới Mặt Trời: `12 × sqrt(d / 57,9)` đơn vị cảnh, với d tính theo triệu km (Sao Thủy = 12).
- Bán kính hành tinh: `0,35 × (đường kính_km / 1000)^0,45`.
- Mặt Trời: bán kính cố định 5 (nếu nén theo công thức trên vẫn che khuất các hành tinh trong).

Các hàm này nằm trong `web/src/model.js`. Chế độ tỷ lệ thật sẽ thêm ở Phase 3 và cho người dùng chuyển qua lại.

## Chuyển động (Phase 3)

- Vị trí hành tinh theo ngày Julian từ yếu tố Kepler của JPL (quỹ đạo elip, có độ nghiêng thật); đồng hồ mô phỏng bắt đầu từ ngày hiện tại. Ngoài khoảng 1800-2050 hiện cảnh báo.
- Đường quỹ đạo vẽ theo yếu tố tại thời điểm bắt đầu hoặc lúc bấm "Hôm nay"/đổi chế độ; yếu tố đổi chậm theo thế kỷ nên không vẽ lại mỗi khung hình.
- Mặt Trăng và các vệ tinh khác: từ Phase 7 dùng yếu tố trung bình của JPL hiệu chỉnh theo Horizons (2000-2050), chế độ nén đặt vệ tinh cách hành tinh vài lần bán kính để còn nhìn thấy; chi tiết, sai số và giới hạn trong `design.satellites`.
- Từ Phase 7 mọi vệ tinh dùng cùng quy tắc, xem `design.satellites`.
- Tự quay theo `rotation_period_h` (dấu âm là quay ngược), nghiêng trục theo `obliquity_deg`. Ở tốc độ mô phỏng cao hình quay bị răng cưa thời gian (aliasing).
- Tốc độ (giây mô phỏng trên mỗi giây thật): 1 (thời gian thực), 1 phút, 1 giờ, 6 giờ, 1 ngày (mặc định), 7 ngày, 30 ngày, 1 năm, 10 năm. Dưới 1 ngày/giây, đồng hồ hiển thị cả giờ UTC.
