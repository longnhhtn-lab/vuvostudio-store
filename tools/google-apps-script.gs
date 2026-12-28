/**
 * VuVo Studio · nhận đơn từ web về Google Sheets + mail + tin nhắn Zalo báo đơn cho shop + mail xác nhận cho khách.
 * Cách dùng: xem tools/HUONG_DAN_GOOGLE_SHEET.md
 */
const EMAIL = 'longnh.htn@gmail.com';        // nơi nhận mail báo đơn (shop)
const SHEET = 'Don hang';                    // tên tab trong Google Sheet
const SHOP = {
  bank: 'Techcombank', acc: '19032152828888', holder: 'NGUYEN HAI LONG', zalo: '0904 511 988',
  store: 'Soular Coffee, số 19 ngõ 173/75 Hoàng Hoa Thám, Ba Đình, Hà Nội (đối diện nhà sinh hoạt cộng đồng phường Ngọc Hà; đi từ ngõ 279 Đội Cấn thẳng vào)'
};
const HEAD = ['Thời gian', 'Mã đơn', 'Trạng thái', 'Tên', 'Điện thoại', 'Email', 'Địa chỉ', 'Ghi chú', 'Sản phẩm', 'Tổng (đ)', 'Cọc (đ)', 'Còn lại COD (đ)',
              'Khách báo đã chuyển lúc', 'Ngôn ngữ', 'Đã xác nhận cọc', 'Đã giao', 'Đã gửi mail xác nhận cọc'];
const C = { status: 3, name: 4, email: 6, addr: 7, items: 9, tot: 10, dep: 11, rest: 12, paidAt: 13, lang: 14, ok: 15, shipped: 16, mailed: 17 };

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEAD); sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#0d1f29').setFontColor('#f5c828');
    sh.getRange('J:L').setNumberFormat('#,##0');
  }
  return sh;
}
const vnd = n => Number(n).toLocaleString('vi-VN') + 'đ';

/* ---------------- mail cho khách ---------------- */
function mailCustomer_(kind, o) {
  if (!o.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(o.email)) return false;
  const en = o.lang === 'en'; let subject, body;
  if (kind === 'moi') {
    subject = en ? `VuVo Studio – order ${o.code} received` : `VuVo Studio – Đã nhận đơn ${o.code}`;
    body = en
      ? `Hi ${o.name},\n\nThanks for your order. Here is a summary:\n\n${o.summary}\n\nTo hold your box, please transfer the deposit:\n- Bank: ${SHOP.bank}\n- Account: ${SHOP.acc}\n- Name: ${SHOP.holder}\n- Amount: ${vnd(o.dep)}\n- Transfer note: ${o.code}\n\nThe rest (${vnd(o.rest)}) is paid on delivery (COD). COD shipping 30k, free from 500k.\nHanoi: delivered 3 days after your deposit. Nationwide: within 7 days.\nYou can also pick it up at ${SHOP.store}.\n\nQuestions? Zalo ${SHOP.zalo} or just reply to this email.\n\nVuVo Studio`
      : `Chào ${o.name},\n\nCảm ơn bạn đã đặt hàng. Tóm tắt đơn:\n\n${o.summary}\n\nĐể giữ suất, bạn chuyển khoản tiền cọc:\n- Ngân hàng: ${SHOP.bank}\n- Số tài khoản: ${SHOP.acc}\n- Chủ tài khoản: ${SHOP.holder}\n- Số tiền: ${vnd(o.dep)}\n- Nội dung: ${o.code}\n\nPhần còn lại (${vnd(o.rest)}) trả khi nhận hàng (COD). Phí ship 30k, freeship đơn từ 500k.\nHà Nội: nhận hàng sau 3 ngày kể từ khi đặt cọc. Toàn quốc: trong vòng 7 ngày.\nBạn cũng có thể mua trực tiếp tại ${SHOP.store}.\n\nCần hỗ trợ: Zalo ${SHOP.zalo} hoặc trả lời mail này.\n\nVuVo Studio`;
  } else if (kind === 'da_chuyen') {
    subject = en ? `VuVo Studio – deposit notice for ${o.code} received` : `VuVo Studio – Đã nhận báo chuyển cọc đơn ${o.code}`;
    body = en
      ? `Hi ${o.name},\n\nWe got your note that the deposit for order ${o.code} has been sent. We will match it with our bank statement and email you a confirmation, usually within 24 hours.\n\nZalo: ${SHOP.zalo}\nVuVo Studio`
      : `Chào ${o.name},\n\nShop đã nhận được thông báo bạn chuyển cọc cho đơn ${o.code}. Shop sẽ đối chiếu với sao kê và gửi mail xác nhận cho bạn, thường trong vòng 24 giờ.\n\nZalo: ${SHOP.zalo}\nVuVo Studio`;
  } else {   // 'xac_nhan': shop ticked "Đã xác nhận cọc"
    subject = en ? `VuVo Studio – deposit confirmed for ${o.code}` : `VuVo Studio – Xác nhận đã nhận cọc đơn ${o.code}`;
    body = en
      ? `Hi ${o.name},\n\nWe have received your deposit of ${vnd(o.dep)} for order ${o.code}. Thank you!\n\nItems: ${o.items}\nDelivery address: ${o.addr}\nHanoi: delivered within 3 days. Nationwide: within 7 days.\nPay the rest on delivery: ${vnd(o.rest)}.\n\nZalo: ${SHOP.zalo}\nVuVo Studio`
      : `Chào ${o.name},\n\nShop đã nhận được tiền cọc ${vnd(o.dep)} cho đơn ${o.code}. Cảm ơn bạn!\n\nSản phẩm: ${o.items}\nĐịa chỉ nhận: ${o.addr}\nHà Nội: giao trong vòng 3 ngày. Toàn quốc: trong vòng 7 ngày.\nKhi nhận hàng bạn trả nốt ${vnd(o.rest)} (đã gồm phí ship nếu có).\n\nZalo: ${SHOP.zalo}\nVuVo Studio`;
  }
  MailApp.sendEmail({ to: o.email, subject, body, name: 'VuVo Studio', replyTo: EMAIL });
  return true;
}

/* ---------------- tin nhắn Zalo cho shop (Zalo Bot) ----------------
 * Token KHÔNG ghi vào code. Cài đặt dự án → Thuộc tính tập lệnh → thêm ZALO_TOKEN. Sau đó nhắn 1 tin cho bot rồi chạy noiZalo(). */
function zaloApi_(method, payload) {
  const token = PropertiesService.getScriptProperties().getProperty('ZALO_TOKEN');
  if (!token) throw new Error('Chưa có ZALO_TOKEN trong Thuộc tính tập lệnh');
  const r = UrlFetchApp.fetch('https://bot-api.zaloplatforms.com/bot' + token.trim() + '/' + method,
    { method: 'post', contentType: 'application/json', payload: JSON.stringify(payload || {}), muteHttpExceptions: true });
  let j; try { j = JSON.parse(r.getContentText()); } catch (x) { j = { ok: false, description: 'HTTP ' + r.getResponseCode() }; }
  if (!j.ok) throw new Error('Zalo ' + method + ': ' + (j.description || j.message || r.getResponseCode()));
  return j.result;
}
/** Zalo lỗi thì đơn vẫn được lưu và mail vẫn đi. */
function sendZalo_(text) {
  const p = PropertiesService.getScriptProperties(), ids = (p.getProperty('ZALO_CHAT_ID') || '').split(',').map(x => x.trim()).filter(String);
  if (!p.getProperty('ZALO_TOKEN') || !ids.length) return;
  ids.forEach(id => { try { zaloApi_('sendMessage', { chat_id: id, text: text.slice(0, 1950) }); } catch (x) { console.error(String(x)); } });
}
/** Chạy 1 lần rồi nhắn cho bot 1 tin: chờ tối đa khoảng 4 phút, lưu lại người nhận và gửi tin chào. */
function noiZalo() {
  let id = null; const het = Date.now() + 240000;
  while (!id && Date.now() < het) {
    let up = [];
    try { up = [].concat(zaloApi_('getUpdates', { timeout: '20' }) || []); }
    catch (x) { if (!/timeout/i.test(String(x))) throw x; }          // chưa có tin nào: chờ tiếp
    id = up.map(u => u && u.message && u.message.chat && u.message.chat.id).filter(Boolean).pop();
    if (!id) Utilities.sleep(500);
  }
  if (!id) throw new Error('Chưa thấy tin nhắn. Chạy lại noiZalo rồi nhắn cho bot 1 tin.');
  const p = PropertiesService.getScriptProperties(), old = (p.getProperty('ZALO_CHAT_ID') || '').split(',').filter(String);
  if (old.indexOf(String(id)) < 0) p.setProperty('ZALO_CHAT_ID', old.concat(String(id)).join(','));
  zaloApi_('sendMessage', { chat_id: String(id), text: 'Đã nối web VuVo Studio với Zalo. Từ giờ mỗi đơn đặt trên web sẽ báo về đây.' });
}

/* ---------------- nhận đơn từ web ---------------- */
function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents), b = d.buyer || {};
    if (!/^VUVO[A-Z0-9]{3,10}$/.test(d.code || '') || !/^(\+?84|0)\d{8,10}$/.test(b.phone || '')) return out_('bad');
    const sh = sheet_(), now = new Date();
    const codes = sh.getRange(2, 2, Math.max(sh.getLastRow() - 1, 1), 1).getValues().map(r => r[0]);
    const row = codes.indexOf(d.code);
    const items = (d.items || []).map(i => `${i.name} × ${i.qty}`).join('\n');
    const status = d.status === 'da_chuyen' ? 'Khách báo đã chuyển cọc' : 'Mới, chờ cọc';
    if (row < 0) {
      sh.appendRow([now, d.code, status, b.name, "'" + b.phone, b.email || '', b.addr, b.note || '', items, d.tot, d.dep, d.tot - d.dep,
                    d.status === 'da_chuyen' ? now : '', d.lang || 'vi', false, false, '']);
      sh.getRange(sh.getLastRow(), C.ok, 1, 2).insertCheckboxes();
    } else {
      sh.getRange(row + 2, C.status).setValue(status);
      if (d.status === 'da_chuyen') sh.getRange(row + 2, C.paidAt).setValue(now);
    }
    const subj = (d.status === 'da_chuyen' ? '[VuVo] Khách báo ĐÃ CHUYỂN CỌC ' : '[VuVo] Đơn mới ') + d.code + ' · ' + b.name + ' · ' + vnd(d.tot);
    MailApp.sendEmail(EMAIL, subj, d.summary + '\n\nGoogle Sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
    sendZalo_(subj.replace('[VuVo] ', '') + '\n\n' + d.summary);
    mailCustomer_(d.status === 'da_chuyen' ? 'da_chuyen' : 'moi', { code: d.code, name: b.name, email: b.email, lang: d.lang, summary: d.summary, dep: d.dep, rest: d.tot - d.dep, items, addr: b.addr });
    return out_('ok');
  } finally { lock.releaseLock(); }
}

/* ---------------- shop tick "Đã xác nhận cọc" → mail xác nhận cho khách ---------------- */
function onEditConfirm(e) {
  const r = e.range, sh = r.getSheet();
  if (sh.getName() !== SHEET || r.getColumn() !== C.ok || r.getRow() < 2 || r.getValue() !== true) return;
  const v = sh.getRange(r.getRow(), 1, 1, HEAD.length).getValues()[0];
  if (v[C.mailed - 1]) return;                         // đã gửi rồi
  const sent = mailCustomer_('xac_nhan', { code: v[1], name: v[C.name - 1], email: v[C.email - 1], lang: v[C.lang - 1], dep: v[C.dep - 1], rest: v[C.rest - 1], items: String(v[C.items - 1]).replace(/\n/g, ', '), addr: v[C.addr - 1] });
  sh.getRange(r.getRow(), C.status).setValue('Đã xác nhận cọc');
  sh.getRange(r.getRow(), C.mailed).setValue(sent ? new Date() : 'Khách không có email');
}

function doGet() { return out_('VuVo order endpoint is running'); }
function out_(s) { return ContentService.createTextOutput(s); }
/** Chạy 1 lần: cấp quyền, tạo tab "Don hang" và cài trigger gửi mail xác nhận khi tick ô "Đã xác nhận cọc". */
function setup() {
  sheet_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'onEditConfirm').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onEditConfirm').forSpreadsheet(ss).onEdit().create();
  MailApp.sendEmail(EMAIL, '[VuVo] Đã nối web với Google Sheet', 'Từ giờ mỗi đơn đặt trên web sẽ về sheet này, báo mail cho shop và gửi mail xác nhận cho khách (nếu khách để lại email).');
}
/** Xoá tab "Don hang" và tạo lại sạch (chỉ dùng khi cần làm lại từ đầu). */
function resetSheet() { const ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(SHEET); if (sh) ss.deleteSheet(sh); sheet_(); }
