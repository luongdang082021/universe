---
id: plan.phase-5
type: plan
title: "Phase 5: Tích hợp RAG vào UI"
lang: vi
tags: [phase]
phase: 5
updated: 2026-12-27
status: done
links: [plan.roadmap, adr.0008-browser-rag]
---

# Phase 5: Tích hợp RAG vào UI

Bảng thông tin khi chọn thiên thể (lấy từ corpus), ô hỏi đáp dùng hybrid search, trích dẫn nguồn, giao diện vi/en.

Cổng: hỏi đáp trả về đoạn liên quan kèm nguồn, đo bằng golden set.

Kết quả (xem `adr.0008-browser-rag`):
- Bảng thông tin có đoạn mô tả lấy từ tài liệu Wikipedia trong corpus (đúng ngôn ngữ, kèm nguồn và CC BY-SA 4.0), và nút "Hỏi thêm về thiên thể này".
- Nút "Hỏi đáp" mở ô tìm kiếm: mặc định BM25, tùy chọn bật ngữ nghĩa (hybrid) với dung lượng nêu rõ; kết quả là đoạn trích có nguồn, giấy phép và nút "Xem trên mô hình" bay camera tới thiên thể. Lọc theo ngôn ngữ; tài liệu dự án chỉ hiện khi chọn.
- Liên kết sâu: `?ask=câu+hỏi`.
- Mã truy xuất dùng chung với công cụ Node; `web/src/rag.test.js` kiểm lọc ngôn ngữ/loại, nguồn, tối đa 2 đoạn mỗi tài liệu, mô tả không lẫn phần ghi nguồn.
- Ngân sách tĩnh mở rộng (JS vào trang, JS tải sau, wasm, rag) trong `web/budget.json`.

Cổng "đo bằng golden set": golden set đo cùng mã truy xuất ở phía Node (hybrid 0,95; BM25 0,86). Chưa có kiểm thử tự động cho giao diện hỏi đáp trong trình duyệt; đã kiểm bằng ảnh chụp cả hai chế độ.

Chưa làm: câu trả lời tổng hợp bằng LLM (không nằm trong phạm vi), lưu mô hình cùng site, gợi ý câu hỏi, kiểm thử di động (Phase 6).
