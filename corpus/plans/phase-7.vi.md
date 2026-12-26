---
id: plan.phase-7
type: plan
title: "Phase 7: Hệ vệ tinh (mặt trăng)"
lang: vi
tags:
  - phase
phase: 7
updated: 2026-12-27
status: draft
links:
  - plan.roadmap
  - design.visuals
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
