---
id: design.satellites
type: design
title: "Hệ vệ tinh: mô hình và độ chính xác"
lang: vi
tags:
  - design
  - satellites
  - ephemeris
updated: 2026-12-27
links:
  - design.scale-and-motion
  - design.ephemeris-accuracy
  - plan.phase-7
---

# Hệ vệ tinh: mô hình và độ chính xác (Phase 7)

## Nguồn và phương pháp

- **Yếu tố quỹ đạo:** JPL SSD "Planetary Satellite Mean Elements" cho 25 vệ tinh (Mặt Trăng, Phobos, Deimos, Io, Europa, Ganymede, Callisto, Amalthea, Mimas, Enceladus, Tethys, Dione, Rhea, Titan, Hyperion, Iapetus, Phoebe, Ariel, Umbriel, Titania, Oberon, Miranda, Triton, Nereid, Proteus) tại epoch J2000 (Nereid có epoch riêng trong bảng gốc, được đọc từ bảng), cùng chu kỳ tiến động cung điểm cận và nút. Số liệu vật lý (bán kính trung bình, GM, mật độ) từ JPL "Planetary Satellite Physical Parameters". Tất cả là phạm vi công cộng (NASA/JPL).
- **Hệ quy chiếu:** yếu tố của vệ tinh Sao Hỏa, Sao Mộc, Sao Thổ cho theo mặt phẳng Laplace (cực RA/Dec có trong bảng); của Sao Thiên Vương, Sao Hải Vương theo xích đạo hành tinh (cực lấy từ IAU WGCCRE, Archinal và cộng sự 2018); của Mặt Trăng theo hoàng đạo. Hàm `satellitePosition` quay về hệ hoàng đạo J2000.
- **Cảnh báo của JPL:** yếu tố trung bình mô tả hình dạng và hướng quỹ đạo, **không dùng để tính lịch thiên văn**. Chu kỳ trong bảng cũng được làm tròn (Phobos chỉ có 4 chữ số, lệch hàng chục độ sau vài năm).
- **Hiệu chỉnh (`tools/fit-satellites.mjs`):** so với các vector Horizons (cách nhau 300 ngày, lưu offline trong `sources/jpl-horizons/satellite-vectors.json`), công cụ khớp tốc độ góc trung bình (của kinh độ trung bình) và pha ban đầu theo cửa sổ **2000-2050**. Chu kỳ tiến động giữ như bảng (chọn hướng + hoặc -). Chỉ khi sai số RMS vẫn trên 5% bán kính quỹ đạo (Triton, Mimas, Hyperion, Phoebe) mới quét bội số của chu kỳ tiến động. Với Triton việc này cho kết quả tốt (RMS 1,2%) nhưng chu kỳ tiến động hiệu chỉnh **không phải đo vật lý**, chỉ là khớp thực nghiệm trong cửa sổ.
- Ngoài 2000-2050 sai số tăng, và bảng thông tin của vệ tinh hiện cảnh báo.

## Độ chính xác (so với Horizons, 2000-2050)

Sai số tính theo bán kính quỹ đạo a (độ lệch vị trí chia cho a). Bậc A: RMS dưới 1%; B: dưới 5%; C: từ 5% (pha quỹ đạo có thể lệch hàng chục độ). `npm test` kiểm từng vệ tinh không vượt sai số ghi ở đây.

| Vệ tinh | Hành tinh | RMS | Tối đa | Bậc |
|---|---|---|---|---|
| Moon | earth | 1.95% | 3.62% | B |
| Phobos | mars | 3.75% | 6.14% | B |
| Deimos | mars | 0.32% | 0.62% | A |
| Io | jupiter | 0.06% | 0.10% | A |
| Europa | jupiter | 0.14% | 0.33% | A |
| Ganymede | jupiter | 0.22% | 0.41% | A |
| Callisto | jupiter | 0.13% | 0.19% | A |
| Amalthea | jupiter | 0.65% | 1.25% | A |
| Mimas | saturn | 38.60% | 73.20% | C |
| Enceladus | saturn | 0.80% | 1.46% | A |
| Tethys | saturn | 1.93% | 3.56% | B |
| Dione | saturn | 0.49% | 0.87% | A |
| Rhea | saturn | 0.56% | 1.13% | A |
| Titan | saturn | 2.36% | 4.75% | B |
| Hyperion | saturn | 15.20% | 34.00% | C |
| Iapetus | saturn | 2.07% | 2.81% | B |
| Phoebe | saturn | 14.70% | 28.60% | C |
| Ariel | uranus | 0.20% | 0.37% | A |
| Umbriel | uranus | 0.76% | 1.50% | A |
| Titania | uranus | 0.38% | 0.78% | A |
| Oberon | uranus | 0.40% | 0.78% | A |
| Miranda | uranus | 2.72% | 3.80% | B |
| Triton | neptune | 1.19% | 2.57% | B |
| Nereid | neptune | 0.83% | 1.64% | A |
| Proteus | neptune | 1.50% | 2.74% | B |

Mimas (cộng hưởng với Tethys, dao động chu kỳ dài), Hyperion (quay hỗn loạn, cộng hưởng với Titan) và Phoebe (độ lệch tâm 0,16, bị Mặt Trời nhiễu mạnh) không theo được bằng tốc độ góc không đổi: chúng được vẽ nhưng vị trí chỉ mang tính gần đúng. Nguyên nhân cụ thể của sai số Mimas và Phoebe chưa được tách riêng; giải thích ở trên cho Mimas và Hyperion là chuẩn đoán hợp lý chứ chưa kiểm chứng.

## Hiển thị

- **Chế độ nén:** khoảng cách tới hành tinh = bán kính hành tinh nhân (1,6 + 3,5 √(d / 0,384)), d tính bằng 10⁶ km. Luôn ngoài hành tinh, giữ đúng thứ tự nhưng không đúng tỷ lệ. Kích thước vệ tinh theo quy luật nén chung.
- **Chế độ thật:** khoảng cách đúng tỷ lệ với hành tinh (1 au = 100 đơn vị).
- Vệ tinh chỉ hiện khi camera ở gần hành tinh (trong khoảng 8 bán kính hành tinh trên màn hình) hoặc khi hành tinh hay vệ tinh đang được chọn; bảng thông tin hành tinh có nút tới từng vệ tinh. Đường quỹ đạo vẽ theo yếu tố hiện tại (có tiến động).
- **Quay đồng bộ:** mọi vệ tinh trừ Hyperion, Phoebe, Nereid được mô phỏng luôn hướng một mặt về hành tinh (chu kỳ tự quay bằng chu kỳ quỹ đạo). Ba vệ tinh còn lại không mô phỏng chuyển động tự quay.
- **Màu sắc:** chỉ Mặt Trăng có texture thật. Vệ tinh khác dùng màu minh họa theo sắc suất phản chiếu chung (không phải bản đồ bề mặt); bản đồ bề mặt thuộc Phase 9.
- Sao Diêm Vương và Charon chưa có: cần yếu tố nhật tâm của Sao Diêm Vương (Phase 8, hành tinh lùn).
