/* VuVo Studio · cấu hình cửa hàng. Sửa các dòng dưới rồi đẩy lên lại là xong. */
window.SHOP = {
  // Tài khoản nhận cọc. Để trống "account" thì trang hiện QR mẫu và không nhận chuyển khoản.
  bank: { bin: '', bankName: '', account: '', holder: '' },   // bin: mã ngân hàng NAPAS, ví dụ 970436 = Vietcombank, 970422 = MB, 970407 = Techcombank
  depositRate: 0.3,            // tỉ lệ cọc trên tổng đơn
  orderPrefix: 'VUVO',         // nội dung chuyển khoản: VUVO + mã đơn
  zalo: '',                    // số Zalo nhận đơn, ví dụ '0912345678'
  facebook: '',                // link fanpage
  email: '',
  sheetEndpoint: '',           // (tuỳ chọn) URL Google Apps Script để lưu đơn vào Google Sheets
  priceNote: { vi: 'Giá dự kiến, sẽ chốt khi mở Kickstarter.', en: 'Estimated prices, final at Kickstarter launch.' },
  depositNote: {
    vi: 'Cọc 30% để giữ suất phiên bản giới hạn. Phần còn lại thanh toán khi hàng sẵn sàng giao.',
    en: 'A 30% deposit holds your limited-edition slot. The balance is paid when your order is ready to ship.'
  }
};
