/**
 * VuVo Studio · nhận đơn từ web về Google Sheets + gửi mail báo đơn.
 * Cách dùng: xem tools/HUONG_DAN_GOOGLE_SHEET.md
 */
const EMAIL = 'longnh.htn@gmail.com';      // nơi nhận mail báo đơn
const SHEET = 'Don hang';                    // tên tab trong Google Sheet
const HEAD = ['Thời gian', 'Mã đơn', 'Trạng thái', 'Tên', 'Điện thoại', 'Địa chỉ', 'Ghi chú', 'Sản phẩm', 'Tổng (đ)', 'Cọc (đ)', 'Còn lại COD (đ)', 'Khách báo đã chuyển lúc', 'Ngôn ngữ', 'Đã xác nhận cọc', 'Đã giao'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEAD); sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#0d1f29').setFontColor('#f5c828');
    sh.getRange('I:K').setNumberFormat('#,##0');
  }
  return sh;
}

function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (!/^VUVO[A-Z0-9]{3,10}$/.test(d.code || '') || !/^(\+?84|0)\d{8,10}$/.test((d.buyer || {}).phone || '')) return out_('bad');
    const sh = sheet_(), now = new Date();
    const codes = sh.getRange(2, 2, Math.max(sh.getLastRow() - 1, 1), 1).getValues().map(r => r[0]);
    const row = codes.indexOf(d.code);
    const items = (d.items || []).map(i => `${i.name} × ${i.qty}`).join('\n');
    const status = d.status === 'da_chuyen' ? 'Khách báo đã chuyển cọc' : 'Mới, chờ cọc';
    if (row < 0) {
      sh.appendRow([now, d.code, status, d.buyer.name, "'" + d.buyer.phone, d.buyer.addr, d.buyer.note || '', items, d.tot, d.dep, d.tot - d.dep,
                    d.status === 'da_chuyen' ? now : '', d.lang || 'vi', false, false]);
      sh.getRange(sh.getLastRow(), 14, 1, 2).insertCheckboxes();
    } else {
      sh.getRange(row + 2, 3).setValue(status);
      if (d.status === 'da_chuyen') sh.getRange(row + 2, 12).setValue(now);
    }
    const subj = (d.status === 'da_chuyen' ? '[VuVo] Khách báo ĐÃ CHUYỂN CỌC ' : '[VuVo] Đơn mới ') + d.code + ' · ' + d.buyer.name + ' · ' + Number(d.tot).toLocaleString('vi-VN') + 'đ';
    MailApp.sendEmail(EMAIL, subj, d.summary + '\n\nGoogle Sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
    return out_('ok');
  } finally { lock.releaseLock(); }
}
function doGet() { return out_('VuVo order endpoint is running'); }
function out_(s) { return ContentService.createTextOutput(s); }
/** Chạy hàm này 1 lần trong trình soạn script để cấp quyền và tạo tab "Don hang". */
function setup() { sheet_(); MailApp.sendEmail(EMAIL, '[VuVo] Đã nối web với Google Sheet', 'Từ giờ mỗi đơn đặt trên web sẽ về sheet này và báo mail.'); }
/** Xoá tab "Don hang" và tạo lại sạch (chỉ dùng khi cần làm lại từ đầu). */
function resetSheet() { const ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(SHEET); if (sh) ss.deleteSheet(sh); sheet_(); }
