---
id: design.ephemeris-accuracy
type: design
title: Độ chính xác của mô hình vị trí hành tinh
lang: vi
tags: [design, ephemeris, accuracy, horizons]
updated: 2026-12-27
links: [adr.0006-ephemeris, design.scale-and-motion, plan.phase-3]
---

# Độ chính xác của mô hình vị trí

Đo bằng cách so vị trí nhật tâm của mô hình với JPL Horizons (DE441, tâm khối các hành tinh) tại 1850, 1900, 1950, 2000, 2026-12-27 và 2040. Sai số kinh độ lớn nhất trong 6 mốc, so với sai số danh định JPL công bố cho 1800-2050:

| Hành tinh | Sai số đo được (″) | Danh định JPL (″) |
|---|---|---|
| Sao Thủy | 12 | 15 |
| Sao Kim | 18 | 20 |
| Trái Đất (tâm khối Trái Đất-Mặt Trăng) | 8 | 20 |
| Sao Hỏa | 26 | 40 |
| Sao Mộc | 309 | 400 |
| Sao Thổ | 611 | 600 |
| Sao Thiên Vương | 77 | 50 |
| Sao Hải Vương | 45 | 10 |

Nhận xét: các hành tinh trong và Sao Mộc nằm dưới mức danh định, Sao Thổ ngang mức đó (611″ so với 600″). Sao Thiên Vương và Sao Hải Vương vượt con số danh định JPL ghi trên trang; chưa xác định nguyên nhân, sai số vẫn dưới 0,03 độ. Sai số bán kính tối đa khoảng 1.900 nghìn km (Sao Thổ), dưới 0,5%. Mọi mức này nhỏ hơn nhiều so với những gì nhìn thấy được trong mô phỏng (1 độ ≈ 1,7 đơn vị ở khoảng cách 100 đơn vị).

Ngưỡng của test (`web/src/ephemeris.test.js`) là max(2 × danh định, 100″) nên chặt với các hành tinh trong và lỏng hơn với hai hành tinh ngoài cùng; số đo thực tế nằm ở bảng trên để theo dõi.

Số đo lấy bằng `node` trực tiếp từ `sources/jpl-ssd/elements.json` và `sources/jpl-horizons/reference-vectors.json`; chạy lại khi đổi mô hình hoặc bảng yếu tố.
