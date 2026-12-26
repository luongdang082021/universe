---
id: design.principles
type: design
title: Phương châm thiết kế
lang: vi
tags: [design, principles]
updated: 2026-12-27
links: [plan.roadmap, adr.0001-corpus-single-source]
---

# Phương châm thiết kế

1. **Khung trước, chi tiết sau.** Mỗi phase thêm một lớp; không làm chi tiết khi khung chưa chạy.
2. **Dữ liệu dẫn dắt.** Số liệu vật lý đến từ corpus, không hard-code trong web.
3. **Trung thực về tỷ lệ.** Kích thước và khoảng cách thật chênh nhau quá lớn nên cần chế độ scale nén; luôn cho người dùng biết đang ở chế độ nào.
4. **Có nguồn.** Thông tin hiển thị cho người dùng phải truy ngược được về `source` và `license`.
5. **Static và nhẹ.** Không backend, không khóa API; tải tài nguyên nặng (texture, model embedding) theo nhu cầu.
6. **Song ngữ vi/en** ở cả dữ liệu lẫn giao diện.
