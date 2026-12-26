---
id: design.visuals
type: design
title: Hình ảnh và hiệu ứng
lang: vi
tags:
  - design
  - visuals
  - texture
updated: 2026-12-27
links:
  - design.scale-and-motion
  - plan.phase-4
  - design.principles
---

# Hình ảnh và hiệu ứng (Phase 4)

Nguyên tắc: hình ảnh dựa trên dữ liệu thật khi có thể; phần nào chỉ để trang trí thì nói rõ trên giao diện (nguyên tắc 3 và 4 của `design.principles`).

## Dữ liệu thật

- **Texture**: bộ Solar System Scope 2k (CC BY 4.0, dựa trên dữ liệu NASA), tải bằng `tools/ingest-textures.mjs`, ghi công trong corpus (`concept.texture-credits`) và ở dòng chú thích trên trang. Sao Kim dùng ảnh tầng mây (bề mặt thật bị mây che). Các texture "hư cấu" của bộ này không dùng.
- **Vành Sao Thổ**: bán kính các mép vành lấy từ NASA Saturnian Rings Fact Sheet, lưu trong `data.rings` của `body.saturn`. Ảnh vành được căn từ mép trong vành C đến mép ngoài vành A; đây là xấp xỉ vì bộ texture không nêu khoảng bán kính chính xác của ảnh. Vành co giãn cùng hành tinh ở cả hai chế độ tỷ lệ.
- **Vành đai tiểu hành tinh**: 1.500 tiểu hành tinh thật (bán kính quỹ đạo lớn 2,1-3,3 au, các thiên thể đánh số thấp nhất) từ JPL SBDB, đặt ở vị trí tính từ yếu tố quỹ đạo (`body.asteroid-belt.sample`). Đây là mẫu, không phải toàn bộ vành đai.
- **Sao chổi Halley**: yếu tố quỹ đạo thật từ JPL SBDB (`body.halley-comet.orbit`), chuyển động hai vật thể (không có nhiễu loạn từ các hành tinh). Thời điểm cận nhật tính ra khớp lần qua gần năm 1986 (kiểm bằng test).

## Chỉ để trang trí (giao diện đều có ghi chú)

- Hào quang khí quyển (Trái Đất, Sao Kim, Sao Hỏa, Sao Thiên Vương, Sao Hải Vương): lớp sáng viền, độ dày và màu không phản ánh khí quyển thật.
- Lớp mây Trái Đất xoay nhanh hơn bề mặt một chút, không phải dữ liệu thời tiết.
- Bloom quanh Mặt Trời. Nút "Hiệu ứng" tắt bloom (`?fx=0`) để máy yếu chạy nhẹ.
- Đuôi sao chổi: hướng ra xa Mặt Trời, dài hơn khi gần Mặt Trời hơn; chiều dài không theo số liệu.
- Nền Ngân Hà.

## Kiểm tra

- Ngân sách kích thước tĩnh (`web/budget.json`, `npm run budget`, nằm trong `npm run check -- --web`): JS ≤ 200 KB gzip, texture ≤ 8 MiB, dữ liệu ≤ 400 KiB.
- Chụp ảnh kiểm tra bằng `npm run screenshot -- "lang=en&select=saturn&dist=14&fx=0" out.png` (Chrome thật, WebGL phần mềm). Tham số `dist` đặt khoảng cách camera tới thiên thể được chọn.
- Chưa đo tốc độ khung hình trên GPU thật (chỉ có WebGL phần mềm). Ngân sách khung hình sẽ đo ở Phase 6 trên thiết bị thật.
