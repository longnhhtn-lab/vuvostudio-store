# VuVo Studio · Cửa hàng boardgame in 3D

Trang bán hàng tĩnh (HTML/CSS/JS thuần), chạy được trên GitHub Pages, Cloudflare Pages hoặc Vercel.

## Sửa nhanh
- `config.js`: tài khoản nhận cọc (VietQR), tỉ lệ cọc, Zalo, Facebook, email, ghi chú giá.
- `data/products.json`: giá, tượng lẻ, combo, bộ hộp. Thêm bộ game mới: thêm một mục vào `collections`.
- `data/game.json`: câu chuyện, luật, hỏi đáp (VI/EN).

## Thanh toán cọc
QR VietQR (chuẩn NAPAS 247) được tạo ngay trên trình duyệt với số tiền và mã đơn. Khách gửi tóm tắt đơn qua Zalo.
Tuỳ chọn: đặt `sheetEndpoint` là URL Google Apps Script để lưu đơn vào Google Sheets.

Thiết kế và sản xuất bởi VuVo Studio.
