---
id: plan.phase-7
type: plan
title: "Phase 7: Hệ vệ tinh (mặt trăng)"
lang: vi
tags:
  - phase
phase: 7
updated: 2026-12-27
status: done
links:
  - plan.roadmap
  - design.visuals
  - design.satellites
---

# Phase 7: Hệ vệ tinh (mặt trăng)

Hiện chỉ có Mặt Trăng (pha và hướng quỹ đạo minh họa) và vài mặt trăng có tài liệu nhưng chưa mô phỏng. Mục tiêu: mọi mặt trăng đáng kể quay đúng quanh hành tinh của chúng.

Phạm vi:
- Bộ yếu tố quỹ đạo thật cho khoảng 20-30 vệ tinh lớn (Mặt Trăng, Phobos/Deimos, bốn mặt trăng Galilê, Titan, Enceladus, Triton, Charon...) từ JPL SSD "Planetary Satellite Mean Elements", ingest vào corpus như `data.elements` (tương tự ADR-0006).
- Quay đồng bộ (tidal lock) theo dữ liệu, độ nghiêng trục, chọn và theo dõi từng mặt trăng.
- Sao Diêm Vương và Charon (hệ đôi quanh khối tâm chung).
- Thay pha/nút minh họa của Mặt Trăng bằng yếu tố trung bình thật (có ghi chú sai số).

Cổng: vị trí mặt trăng khớp Horizons trong sai số nêu rõ (test offline như Phase 3); mọi mặt trăng nêu trên chọn được và có số liệu từ corpus.

Rủi ro: mặt trăng quay nhanh (Phobos 7,6 giờ) nên cần tính vị trí ổn định khi tăng tốc; yếu tố trung bình chỉ đúng cỡ vài phần trăm quỹ đạo trong nhiều thập kỷ. Ngân sách số vật thể và nhãn cần kiểm.

Kết quả (chi tiết và bảng sai số trong `design.satellites`):
- 25 vệ tinh (Mặt Trăng, Phobos, Deimos, 5 vệ tinh của Sao Mộc, 9 của Sao Thổ, 5 của Sao Thiên Vương, 3 của Sao Hải Vương) quay quanh hành tinh mẹ, chọn được từ bảng thông tin của hành tinh hoặc bằng cách nhấp; quay đồng bộ; 15 vệ tinh mới có tài liệu Wikipedia vi/en kèm tài liệu quỹ đạo `body.<slug>.orbit` (JPL).
- Pipeline: `npm run ingest:satellites` (JPL SSD, hiệu chỉnh theo Horizons, sinh tài liệu); vector tham chiếu `node tools/fetch-horizons-satellites.mjs`.
- Cổng đạt: mỗi vệ tinh được kiểm trong `npm test` so với Horizons (2000-2050) với sai số ghi trong thiết kế. 21 trong 25 vệ tinh có RMS dưới 5% bán kính quỹ đạo (đa số dưới 1%).

Giới hạn trung thực:
- Yếu tố trung bình của JPL không dành cho tính lịch thiên văn; vị trí đã được hiệu chỉnh cho 2000-2050 và sai số tăng ngoài khoảng đó.
- Mimas, Hyperion, Phoebe (bậc C) vẫn lệch hàng chục độ; chu kỳ tiến động của Triton là khớp thực nghiệm, không phải đo vật lý.
- Texture chỉ có cho Mặt Trăng; các vệ tinh khác dùng màu minh họa (Phase 9).
- Sao Diêm Vương và Charon chưa làm (cần yếu tố nhật tâm của Sao Diêm Vương: Phase 8).
- Chưa kiểm hiệu năng trên thiết bị thật với nhiều vệ tinh cùng hiện; mỗi khung hình tính lại đường quỹ đạo của các vệ tinh đang hiện.
