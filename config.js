/* VuVo Studio · cấu hình cửa hàng. Sửa các dòng dưới rồi đẩy lên lại là xong. */
window.SHOP = {
  // Tài khoản nhận cọc. Để trống "account" thì trang hiện QR mẫu và không nhận chuyển khoản.
  bank: { bin: '970407', bankName: 'Techcombank', account: '19032152828888', holder: 'NGUYEN HAI LONG' },   // bin: mã ngân hàng NAPAS, ví dụ 970436 = Vietcombank, 970422 = MB, 970407 = Techcombank
  depositRate: 0.3,            // tỉ lệ cọc trên tổng đơn
  orderPrefix: 'VUVO',         // nội dung chuyển khoản: VUVO + mã đơn
  zalo: '0904511988',                    // số Zalo nhận đơn, ví dụ '0912345678'
  facebook: 'https://facebook.com/VuvoStudioVietNam',                // link fanpage
  email: 'longnh.htn@gmail.com',
  sheetEndpoint: 'https://script.google.com/macros/s/AKfycbzm4cfMz-k0x3VIs0mdc_ZSe6hlqu9jtjeWvdZcB1ockag44o5SJ9yVrDSES8R4WDVTcw/exec',           // (tuỳ chọn) URL Google Apps Script để lưu đơn vào Google Sheets
  promo: { vi: 'Mới: Lắc Bầu Cua Click! và Về Nhà Thôi!, 369.000đ mỗi bộ', en: 'New: Lắc Bầu Cua Click! and Let’s Go Home!, 369,000₫ each' },
  promoBy: { 'o-an-quan-ma': { vi: 'Tạm dừng order đến tháng 01/2027', en: 'Orders paused until January 2027' } },   // câu khuyến mãi riêng cho từng trang
  priceNote: { vi: 'Freeship COD toàn quốc cho đơn từ 500k.', en: 'Free nationwide COD shipping on orders from 500k.' },
  shipFee: 30000,              // phí ship COD toàn quốc cho đơn dưới freeShipFrom
  freeShipFrom: 500000,
  depositNote: {
    vi: 'Cọc 30% để giữ suất phiên bản giới hạn. Phần còn lại trả khi nhận hàng (COD).',
    en: 'A 30% deposit holds your limited-edition slot. Pay the rest on delivery (COD).'
  },
  // Điểm bán trực tiếp + thời gian giao (hiện ở mục "Mua ở đâu" trên trang)
  shop: {
    name: 'Soular Coffee',
    addr: { vi: 'Số 19 ngõ 173/75 Hoàng Hoa Thám, Ba Đình, Hà Nội (đối diện nhà sinh hoạt cộng đồng phường Ngọc Hà). Có thể đi từ ngõ 279 Đội Cấn thẳng vào.',
            en: 'No. 19, lane 173/75 Hoàng Hoa Thám, Ba Đình, Hanoi (opposite the Ngọc Hà ward community house). You can also walk straight in from lane 279 Đội Cấn.' },
    map: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Soular Coffee, 19 ngõ 173/75 Hoàng Hoa Thám, Ngọc Hà, Ba Đình, Hà Nội')
  },
  delivery: {
    vi: ['Hà Nội: nhận hàng sau 3 ngày kể từ khi đặt cọc.', 'Toàn quốc: giao trong vòng 7 ngày.', 'Ship COD toàn quốc 30k; freeship cho đơn từ 500k.', 'Trả phần còn lại khi nhận hàng (COD).'],
    en: ['Hanoi: delivered 3 days after your deposit.', 'Nationwide: delivered within 7 days.', 'COD shipping 30k nationwide; free on orders from 500k.', 'Pay the rest on delivery (COD).']
  }
};
