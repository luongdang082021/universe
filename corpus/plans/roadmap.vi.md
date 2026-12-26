---
id: plan.roadmap
type: plan
title: Lộ trình tổng thể dự án mô phỏng Hệ Mặt Trời
lang: vi
tags: [roadmap, phases]
updated: 2026-12-27
status: active
links: [plan.phase-0, plan.phase-1, plan.phase-2, plan.phase-3, plan.phase-4, plan.phase-5, plan.phase-6, plan.architecture, adr.0005-web-stack]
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
