# Nối web với Google Sheet + mail báo đơn (khoảng 5 phút)

1. Vào https://sheets.new (đăng nhập Gmail longnh.htn@gmail.com) → đặt tên file, ví dụ **VuVo – Đơn hàng**.
2. Menu **Tiện ích mở rộng → Apps Script**. Xoá hết code mẫu, dán toàn bộ nội dung file `google-apps-script.gs`, bấm 💾 Lưu.
3. Ở thanh chọn hàm, chọn **setup** → bấm **Chạy** → **Xem xét quyền** → chọn tài khoản → **Nâng cao → Đi tới dự án (không an toàn)** → **Cho phép**. (Đây là script của chính bạn nên Google cảnh báo như vậy.) Bạn sẽ nhận 1 mail thử và sheet có tab **Don hang**.
4. Bấm **Triển khai → Tùy chọn triển khai mới** → biểu tượng ⚙ chọn **Ứng dụng web**:
   - Thực thi dưới dạng: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
   → **Triển khai** → chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/.../exec`).
5. Gửi URL đó cho Claude (hoặc tự dán vào `config.js`, dòng `sheetEndpoint: ''`) rồi đẩy web lên lại.

Mỗi đơn sẽ ghi 2 lần: lúc khách tới bước quét QR (**Mới, chờ cọc**) và lúc khách bấm **Tôi đã chuyển khoản** (**Khách báo đã chuyển cọc**). Tick ô **Đã xác nhận cọc** là script tự gửi mail xác nhận cho khách (nếu khách để lại email); ô **Đã giao** để bạn theo dõi.
