---
id: plan.roadmap
type: plan
title: Lộ trình tổng thể dự án mô phỏng Hệ Mặt Trời
lang: vi
tags: [roadmap, phases]
updated: 2026-12-27
status: active
links: [plan.phase-0, plan.phase-1, plan.phase-2, plan.phase-3, plan.phase-4, plan.phase-5, plan.phase-6, plan.phase-7, plan.phase-8, plan.phase-9, plan.phase-10, plan.phase-11, plan.architecture, adr.0005-web-stack]
---

# Lộ trình tổng thể

Mục tiêu: một trang web **static** (không backend) mô phỏng Hệ Mặt Trời, dựa trên một kho dữ liệu RAG đầy đủ về vũ trụ. Dữ liệu và công cụ RAG được xây **trước**; web xây sau, theo thứ tự từ khung cơ bản đến chi tiết.

Mỗi phase là một tài liệu `plan.phase-N` trong thư mục `corpus/plans/`. Phase chỉ được đánh dấu `done` khi qua cổng (gate) của nó.

| Phase | Nội dung | Cổng qua phase |
|---|---|---|
| 0 | Nền móng: schema, cấu trúc, kế hoạch thành data | `npm run validate` sạch |
| 1 | Corpus + công cụ RAG lõi | `eval` đạt ngưỡng, `validate` sạch |
| 2 | Khung web (Mặt Trời + 8 hành tinh) | Chạy được, số liệu lấy từ corpus |
| 3 | Độ chính xác vật lý | Vị trí khớp Horizons trong sai số chấp nhận |
| 4 | Chi tiết hình ảnh | Đạt ngân sách hiệu năng |
| 5 | Tích hợp RAG vào UI | Hỏi đáp có trích dẫn nguồn |
| 6 | Hoàn thiện và deploy | CI xanh, deploy GitHub Pages |
| 7 | Hệ vệ tinh (mặt trăng) | Vị trí khớp Horizons, mọi mặt trăng chính chọn được |
| 8 | Tiểu hành tinh, sao chổi, vành đai | Có nguồn, ghi rõ mẫu hay đầy đủ, đạt ngân sách khung hình |
| 9 | Bề mặt và khí quyển | Mỗi hiệu ứng có nguồn hoặc nhãn minh họa |
| 10 | Sự kiện theo mốc thời gian | Sự kiện tính được khớp tham chiếu, sự kiện lịch sử có nguồn |
| 11 | Độ chính xác mở rộng | Sai số theo giai đoạn được ghi và kiểm |

Phase 0-6 là khung phát triển đầu (đã xong). Phase 7-11 là giai đoạn chi tiết; thứ tự có thể đổi, riêng Phase 10 phụ thuộc Phase 7 (nhật/nguyệt thực) và nên sau Phase 11 nếu cần sự kiện xa.
