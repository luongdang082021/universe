---
id: plan.phase-6
type: plan
title: "Phase 6: Hoàn thiện và deploy"
lang: vi
tags: [phase]
phase: 6
updated: 2026-12-27
status: active
links: [plan.roadmap]
---

# Phase 6: Hoàn thiện và deploy

Hiệu năng/mobile, accessibility, CI (validate, eval, build) và deploy GitHub Pages.

Cổng: CI xanh và site chạy trên GitHub Pages.

Đã làm trong repo:
- **Hiệu năng/di động:** tỷ lệ điểm ảnh tối đa 1,5 trên màn cảm ứng (2 trên máy tính); sau khoảng 1 giây khởi động, nếu 60 khung hình đầu trung bình chậm hơn 45 ms thì tự tắt bloom và báo trên trang (người dùng bật lại được bằng nút Hiệu ứng; `?fx=` rõ ràng thì không tự tắt). Bố cục di động (≤ 720 px): thanh trên tự xuống dòng, bảng thông tin và hỏi đáp thành tấm trượt ở dưới, nút cao ≥ 40 px.
- **Trợ năng:** `prefers-reduced-motion` thì mô phỏng khởi động ở trạng thái tạm dừng; vòng focus rõ cho bàn phím; Esc đóng ô hỏi đáp/bảng thông tin; `aria-pressed`/`aria-expanded` cho các nút bật tắt; vùng kết quả và bảng thông tin là `aria-live`; thuộc tính `lang` của trang theo ngôn ngữ đang chọn.
- **CI/deploy:** `.github/workflows/check.yml` chạy `npm run check -- --web` (cổng BM25) rồi, chỉ trên nhánh `main`, tải `web/dist` lên GitHub Pages và deploy.

Chưa xong (nên cổng chưa đạt, trạng thái giữ `active`):
- Chưa push và chưa bật Pages (Settings, Pages, Source = GitHub Actions), nên chưa có lần deploy thật nào và "CI xanh trên GitHub" chưa kiểm chứng; mới chạy bước tương đương ở máy.
- Chưa đo FPS trên GPU thật; ngưỡng 45 ms là ước lượng. Chưa thử trên điện thoại thật (mới kiểm bằng khung nhìn 390×800 trong Chrome máy tính).
- Chưa kiểm trợ năng bằng trình đọc màn hình; thiên thể trong cảnh 3D chưa chọn được bằng bàn phím.
- Trên điện thoại, bảng thông tin che phần dưới cảnh, kể cả thiên thể đang chọn.
