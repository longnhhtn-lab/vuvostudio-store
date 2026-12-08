{
const C = window.SHOP || {};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rich = s => esc(s).replace(/&lt;(\/?)(b|i)&gt;/g, '<$1$2>');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };

const UI = {
  vi: { nGuide: 'Hướng dẫn', gdBtn3: 'Luật 1 trang (PDF)', gdH: 'Hướng dẫn chơi chi tiết', gdP: 'Bản PDF 10 trang theo luật v11 (ô ăn quan dân gian + 3 phép), viết cho người từ 10 tuổi, mỗi bước đều có hình. Kèm 1 tờ luật 1 trang để đặt cạnh bàn.', gd1: '3 điều khác ô ăn quan bạn đã biết', gd2: 'Trong hộp có gì và sơ đồ bày bàn', gd3: 'Một lượt, nhìn ô kế tiếp, 4 ví dụ có hình', gd4: 'Quan non (từ 10 hồn trắng) và 3 phép', gd5: 'Hết dân, tính điểm, hỏi nhanh, bản nâng cao', gdBtn: 'Tải hướng dẫn PDF', gdBtn2: 'Bản tiếng Anh (PDF)', nStory: 'Câu chuyện', nPlay: 'Cách chơi', nFig: 'Nhân vật', nBox: 'Bộ hộp', nFaq: 'Hỏi đáp', nReal: 'Ảnh thật', realH: 'Ảnh thật, bộ thật', realP: 'Chụp tại Soular Coffee, Hà Nội: hộp in 3D, 14 tượng bấm “tách”, bàn chơi, thẻ và hai cuốn sách.', gHop: 'Hộp in 3D và hai cuốn sách', gBan: 'Một ván cùng bạn bè', gTuong: 'Hai phe tượng pixel', gTron: 'Trọn bộ trong hộp', gLuat: 'Giảng luật trong 1 phút', gThe: '14 thẻ nhân vật', gBanchoi: 'Bàn chơi và thần canh Quan', gMo: 'Tượng xếp gọn trong khay', nBuy: 'Mua ở đâu', buyH: 'Mua ở đâu, giao khi nào', buyShop: 'Mua trực tiếp tại Hà Nội', buyMap: 'Xem bản đồ', buyShip: 'Mua online', buyZalo: 'Tư vấn qua Zalo', buyChat: 'Nhắn Zalo', nTry: 'Chơi thử', ctaTry: 'Chơi thử miễn phí', tryH: 'Chơi thử ngay trên trình duyệt', tryP: 'Đấu với máy bằng đúng luật của bộ in: ô ăn quan dân gian, thêm 3 phép. Có hướng dẫn 1 phút cho người mới.', tryBtn: 'Chơi với máy', tryTut: 'Hướng dẫn 1 phút', ks: 'Phiên bản giới hạn Kickstarter',
    folk: 'Chơi đúng như ô ăn quan dân gian, thêm 3 phép cho vui. Sáu người phố cổ, sáu hồn ma, một đêm để giành lại linh hồn.',
    ctaBox: 'Đặt cọc bộ hộp', ctaTrailer: 'Xem trailer 30 giây', playH: 'Luật chơi trong 1 phút',
    figH: '14 tượng clicker, mua lẻ từng nhân vật', figLead: 'Mỗi tượng là một mô hình pixel in 3D. Đế giấu một phím cơ: ấn đầu tượng xuống là nghe “tách”. Mua lẻ để sưu tầm, thay tượng hỏng, hoặc ghép cặp đối thủ.',
    bundleH: 'Combo', addBox: 'Đặt cọc ngay', howH: 'Đặt cọc qua QR, ba bước', h1: 'Chọn sản phẩm', h1t: 'Bộ hộp, tượng lẻ hoặc combo. Bỏ vào giỏ.',
    h2: 'Điền thông tin', h2t: 'Tên, số điện thoại và địa chỉ nhận hàng.', h3: 'Quét QR chuyển cọc', h3t: 'QR đã có sẵn số tiền và mã đơn. Mở app ngân hàng bất kỳ để quét.',
    nextH: 'Bộ sưu tập tiếp theo', nextT: 'VuVo Studio đang thiết kế thêm các bộ boardgame in 3D về lịch sử và văn hoá Việt.', soon: 'Sắp ra mắt',
    credit: 'Thiết kế và sản xuất bởi VuVo Studio · Tượng in 3D FDM tại Việt Nam',
    tabs: { all: 'Tất cả', h: 'Phe Người', g: 'Phe Ma', q: 'Thần canh Quan' }, side: { h: 'Người', g: 'Ma', q: 'Thần' },
    add: 'Thêm', added: 'Đã thêm', addCart: 'Thêm vào giỏ', duo: 'Cặp đối thủ', duoT: 'Tượng + đối thủ của nó, giá cặp', rival: 'Đối thủ',
    assembled: 'Tượng hoàn thiện', clicker: 'Bên trong: phím bấm', saveV: 'Tiết kiệm', items: 'tượng',
    cart: 'Giỏ hàng', empty: 'Giỏ đang trống. Chọn bộ hộp hoặc một tượng bạn thích.', total: 'Tổng đơn', sub: 'Tiền hàng', ship: 'Phí ship COD', shipFree: 'Miễn phí', shipHint: 'Mua thêm {x} để được freeship', deposit: 'Cọc', rest: 'Còn lại khi giao',
    checkout: 'Đặt cọc', name: 'Họ tên', phone: 'Số điện thoại', email: 'Email (để nhận xác nhận đơn)', errEmail: 'Email chưa đúng.', addr: 'Địa chỉ nhận hàng', note: 'Ghi chú (tuỳ chọn)',
    next: 'Tiếp tục: lấy mã QR', back: 'Quay lại', errName: 'Nhập họ tên.', errPhone: 'Số điện thoại chưa đúng.', errAddr: 'Nhập địa chỉ nhận hàng.',
    payH: 'Quét QR để chuyển cọc', bank: 'Ngân hàng', acc: 'Số tài khoản', holder: 'Chủ tài khoản', amount: 'Số tiền cọc', content: 'Nội dung', copy: 'Chép', copied: 'Đã chép',
    payTip: 'Mở app ngân hàng, chọn Quét QR. Số tiền và nội dung đã điền sẵn, giữ nguyên nội dung để shop nhận ra đơn của bạn.',
    demo: 'QR mẫu. Shop chưa điền tài khoản nhận cọc trong config.js nên chưa thể chuyển khoản.', demoWarn: 'Trang đang ở chế độ thử: chưa có tài khoản nhận cọc.',
    paid: 'Tôi đã chuyển khoản', doneH: 'Cảm ơn bạn! Đơn đã được ghi nhận', doneT: 'Gửi tóm tắt đơn dưới đây cho shop để được xác nhận nhanh. Shop sẽ liên hệ khi đối soát xong khoản cọc.',
    copyOrder: 'Chép tóm tắt đơn', zalo: 'Gửi qua Zalo', close: 'Đóng', order: 'Mã đơn', contact: 'Liên hệ', trailer: 'Trailer' },
  en: { nGuide: 'Guide', gdBtn3: '1-page rules (PDF)', gdH: 'Detailed play guide', gdP: 'A 10-page PDF of the v11 rules (folk Ô ăn quan + 3 spells), written for readers aged 10 and up, with a picture for every step. Plus a 1-page rules sheet to keep by the board.', gd1: '3 things that differ from the Ô ăn quan you know', gd2: 'What is in the box, and a setup map', gd3: 'A turn, the next pit, 4 illustrated examples', gd4: 'Young Quan (10 white souls) and the 3 spells', gd5: 'Out of villagers, scoring, quick answers, advanced rules', gdBtn: 'Download the PDF guide', gdBtn2: 'Vietnamese PDF', nStory: 'Story', nPlay: 'How to play', nFig: 'Characters', nBox: 'Boxed set', nFaq: 'FAQ', nReal: 'Real photos', realH: 'Real photos, real box', realP: 'Shot at Soular Coffee, Hanoi: the 3D-printed box, 14 clicking figures, board, cards and two booklets.', gHop: 'The 3D-printed box and booklets', gBan: 'A game night with friends', gTuong: 'Both sides of pixel figures', gTron: 'Everything in the box', gLuat: 'Learn the rules in 1 minute', gThe: '14 character cards', gBanchoi: 'Board and the Quan guardians', gMo: 'Figures stored in the tray', nBuy: 'Where to buy', buyH: 'Where to buy, when it arrives', buyShop: 'Buy in person in Hanoi', buyMap: 'Open map', buyShip: 'Order online', buyZalo: 'Ask us on Zalo', buyChat: 'Chat on Zalo', nTry: 'Play online', ctaTry: 'Play free online', tryH: 'Play it now in your browser', tryP: 'Play the computer with the same rules as the printed box: folk Ô ăn quan plus 3 spells. A 1-minute tutorial gets you started.', tryBtn: 'Play vs computer', tryTut: '1-minute tutorial', ks: 'Limited Kickstarter Edition',
    folk: 'Plays just like the Vietnamese folk game Ô ăn quan, plus 3 spells for fun. Six townsfolk, six ghosts, one night to win the souls back.',
    ctaBox: 'Reserve the boxed set', ctaTrailer: 'Watch the 30s trailer', playH: 'The rules in 1 minute',
    figH: '14 clicker figures, sold one by one', figLead: 'Each figure is a 3D-printed pixel model. Its base hides a mechanical key: press the head down and it clicks. Collect them, replace a broken one, or pair up rivals.',
    bundleH: 'Bundles', addBox: 'Reserve now', howH: 'Reserve with a QR deposit in three steps', h1: 'Pick your items', h1t: 'Boxed set, single figures or bundles. Add them to the cart.',
    h2: 'Enter your details', h2t: 'Name, phone number and shipping address.', h3: 'Scan to pay the deposit', h3t: 'The QR already holds the amount and your order code. Scan it with any banking app.',
    nextH: 'Next collections', nextT: 'VuVo Studio is designing more 3D-printed boardgames on Vietnamese history and culture.', soon: 'Coming soon',
    credit: 'Designed and made by VuVo Studio · FDM 3D-printed in Vietnam',
    tabs: { all: 'All', h: 'Humans', g: 'Ghosts', q: 'Guardians' }, side: { h: 'Human', g: 'Ghost', q: 'Guardian' },
    add: 'Add', added: 'Added', addCart: 'Add to cart', duo: 'Rival pair', duoT: 'A figure and its rival, pair price', rival: 'Rival',
    assembled: 'Finished figure', clicker: 'Inside: the click key', saveV: 'Save', items: 'figures',
    cart: 'Cart', empty: 'Your cart is empty. Pick the boxed set or a figure you like.', total: 'Order total', sub: 'Items', ship: 'COD shipping', shipFree: 'Free', shipHint: 'Add {x} more for free shipping', deposit: 'Deposit', rest: 'Balance on delivery',
    checkout: 'Pay deposit', name: 'Full name', phone: 'Phone number', email: 'Email (for your order confirmation)', errEmail: 'Check the email address.', addr: 'Shipping address', note: 'Note (optional)',
    next: 'Continue: get QR code', back: 'Back', errName: 'Enter your name.', errPhone: 'Check the phone number.', errAddr: 'Enter a shipping address.',
    payH: 'Scan the QR to pay the deposit', bank: 'Bank', acc: 'Account number', holder: 'Account holder', amount: 'Deposit amount', content: 'Transfer note', copy: 'Copy', copied: 'Copied',
    payTip: 'Open your banking app and choose Scan QR. Amount and note are filled in; keep the note so we can match your order.',
    demo: 'Sample QR. The shop has not set a receiving account in config.js yet, so payments are off.', demoWarn: 'Test mode: no receiving account set yet.',
    paid: 'I have paid', doneH: 'Thank you! Your order is in', doneT: 'Send the order summary below to the shop for a quick confirmation. We will contact you once the deposit is matched.',
    copyOrder: 'Copy order summary', zalo: 'Send via Zalo', close: 'Close', order: 'Order code', contact: 'Contact', trailer: 'Trailer' }
};

let L = store.get('vv_lang', 'vi');
let D, G, COL, FIG = {}, filter = 'all', cart = store.get('vv_cart', {}), slide = 0;
const t = k => UI[L][k];
const vnd = n => new Intl.NumberFormat(L === 'vi' ? 'vi-VN' : 'en-US').format(Math.round(n)) + ' ₫';
const rate = () => C.depositRate || 0.3;

function toast(msg) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.append(d); setTimeout(() => d.remove(), 1800) }
async function copy(txt, btn) { try { await navigator.clipboard.writeText(txt); if (btn) { const o = btn.textContent; btn.textContent = t('copied'); setTimeout(() => btn.textContent = o, 1400) } else toast(t('copied')) } catch { toast(txt) } }

/* ---------- catalogue ---------- */
function product(id) {
  if (id === COL.box.id) return { id, name: COL.box.name[L], price: COL.box.price, img: COL.box.img[L][0] };
  if (FIG[id]) { const f = FIG[id]; return { id, name: f.name[L], price: f.price, img: f.art } }
  const b = COL.bundles.find(b => b.id === id); if (b) return { id, name: b.name[L], price: b.price, img: b.img || FIG[b.items[0]].art };
  if (id.startsWith('duo-')) { const [a, c] = id.slice(4).split('+'); return { id, name: `${t('duo')}: ${FIG[a].name[L]} + ${FIG[c].name[L]}`, price: COL.duo_price, img: FIG[a].art } }
}
function rivalOf(f) { const r = COL.figures.find(o => o.side !== f.side && o.side !== 'q' && f.side !== 'q' && o.spell.vi === f.spell.vi); return r }

/* ---------- render page ---------- */
function renderStatic() {
  document.documentElement.lang = L;
  document.querySelectorAll('[data-i]').forEach(e => { const v = t(e.dataset.i); if (v) e.textContent = v });
  { const gi = $('#gdImg'); if (gi) gi.src = 'assets/docs/guide_cover_' + L + '.webp';
    const pv = 'assets/docs/O_An_Quan_Ma_Huong_dan_chi_tiet_VI.pdf?v=20261208a', pe = 'assets/docs/O_An_Quan_Ma_Detailed_Guide_EN.pdf?v=20261208a';
    $('#gdPdf').href = L === 'vi' ? pv : pe; $('#gdCover').href = $('#gdPdf').href; $('#gdPdf2').href = L === 'vi' ? pe : pv;
    const sh = $('#gdSheet'); if (sh) sh.href = L === 'vi' ? 'assets/docs/O_An_Quan_Ma_Luat_1_trang_VI.pdf?v=20261208a' : 'assets/docs/O_An_Quan_Ma_Rules_1_page_EN.pdf?v=20261208a'; }
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L));
  const g = G[L];
  $('#hSub').textContent = g.sub;
  $('#hMeta').innerHTML = g.meta.map(m => `<li>${esc(m)}</li>`).join('');
  $('#sH').textContent = g.h_story;
  $('#sStory').innerHTML = g.story.map(p => `<p>${rich(p)}</p>`).join('');
  $('#lgH').textContent = g.h_legends || ''; $('#lgP').textContent = g.legends_intro || '';
  $('#lg').innerHTML = (g.legends || []).map(([k, n, s, t], i) => `<details class="lg${i > 5 ? ' gd' : ''}" open><summary><img src="assets/art/${k}.webp" alt="" loading="lazy"><span><b>${esc(n)}</b><small>${i < 6 ? (L === "vi" ? "Phép: " : "Spell: ") : ""}${esc(s)}</small></span></summary><p>${rich(t)}</p></details>`).join('');
  $('#pGoal').innerHTML = rich(g.goal);
  $('#pTurn').innerHTML = g.turn.map(([h, p]) => `<li><h3>${esc(h.replace(/^\d+\s*·\s*/, ''))}</h3><p>${rich(p)}</p></li>`).join('');
  $('#cH').textContent = g.h_click;
  $('#cList').innerHTML = g.click.slice(0, 3).map(p => `<li>${rich(p)}</li>`).join('');
  for (const [id, f] of [['#tvc', `assets/media/tvc_${L}.mp4`], ['#rulesV', `assets/video/luat_choi_v11_${L}.mp4`]]) {
    const v = $(id), s = v.querySelector('source'); if (!s.src.endsWith(f)) { s.src = f; v.load(); if (id === '#rulesV') v.poster = `assets/video/poster_luat_v11_${L}.jpg` }
  }
  $('#priceNote').textContent = C.priceNote?.[L] || '';
  $('#depNote').textContent = C.depositNote?.[L] || '';
  $('#fH').textContent = g.h_faq;
  $('#fList').innerHTML = g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${rich(a)}</p></details>`).join('');
  $('#upcoming').innerHTML = D.upcoming.map(u => `<li>${esc(u.name[L])}<span>${esc(t('soon'))}</span></li>`).join('');
  const c = [C.zalo && `Zalo ${C.zalo}`, C.email, C.facebook && `<a href="${esc(C.facebook)}">Facebook</a>`].filter(Boolean);
  if (C.shop) { $('#shopName').textContent = C.shop.name; $('#shopAddr').textContent = C.shop.addr[L]; $('#shopMap').href = C.shop.map; }
  if (C.delivery) $('#shipList').innerHTML = C.delivery[L].map(x => `<li>${esc(x)}</li>`).join('');
  if (C.zalo) { $('#zaloNum').textContent = C.zalo.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3'); $('#zaloBtn').href = `https://zalo.me/${C.zalo.replace(/\D/g, '')}`; }
  $('#contact').innerHTML = c.length ? `${esc(t('contact'))}: ${c.map(x => x.startsWith('<a') ? x : esc(x)).join(' · ')}` : '';
  renderTabs(); renderGrid(); renderBundles(); renderBox(); renderCartCount();
}
function renderTabs() {
  $('#tabs').innerHTML = Object.entries(t('tabs')).map(([k, v]) => `<button role="tab" data-f="${k}" aria-selected="${k === filter}">${esc(v)}</button>`).join('');
}
function renderGrid() {
  const list = COL.figures.filter(f => filter === 'all' || f.side === filter);
  $('#grid').innerHTML = list.map(f => `
    <article class="card">
      <button class="art" data-open="${f.id}" aria-label="${esc(f.name[L])}"><img src="${f.art}" alt="" loading="lazy"><img class="fig" src="${f.fig}" alt="" loading="lazy">
        <span class="side ${f.side}">${esc(t('side')[f.side])}</span><span class="nm">${esc(f.name[L])}</span></button>
      <div class="info"><div class="spell"><b>${esc(f.spell[L])}</b> · ${esc(f.kind[L])}</div>
        <div class="row"><span class="pr">${vnd(f.price)}</span><button class="add${cart[f.id] ? ' ok' : ''}" data-add="${f.id}">${esc(cart[f.id] ? t('added') : t('add'))}</button></div></div>
    </article>`).join('');
}
function renderBundles() {
  const sum = ids => ids.reduce((s, i) => s + FIG[i].price, 0);
  const pairs = COL.figures.filter(f => f.side === 'h').map(f => [f, rivalOf(f)]).filter(p => p[1]);
  $('#bundles').innerHTML = COL.bundles.map(b => `
    <div class="bundle"><div class="pics">${b.img ? `<img class="wide" src="${b.img}" alt="" loading="lazy">` : b.items.map(i => `<img src="${FIG[i].fig}" alt="" loading="lazy">`).join('')}</div>
      <div><h4>${esc(b.name[L])}</h4><p>${b.items.map(i => esc(FIG[i].name[L])).join(', ')}</p></div>
      <div class="row"><div><div class="pr">${vnd(b.price)}</div><div class="save">${esc(t('saveV'))} ${vnd(sum(b.items) - b.price)}</div></div><button class="add${cart[b.id] ? ' ok' : ''}" data-add="${b.id}">${esc(cart[b.id] ? t('added') : t('add'))}</button></div></div>`).join('') + `
    <div class="bundle"><div><h4>${esc(t('duo'))} · ${vnd(COL.duo_price)}</h4><p>${esc(t('duoT'))}. ${esc(t('saveV'))} ${vnd(2 * COL.figures[0].price - COL.duo_price)}.</p></div>
      <div class="duos">${pairs.map(([a, b]) => `<button data-add="duo-${a.id}+${b.id}">${esc(a.name[L])} × ${esc(b.name[L])}</button>`).join('')}</div></div>`;
}
function renderBox() {
  const b = COL.box, imgs = b.img[L];
  $('#slides').innerHTML = imgs.map((s, i) => `<img src="${s}" alt="${esc(b.name[L])} ${i + 1}" loading="lazy">`).join('');
  $('#gDots').innerHTML = imgs.map((_, i) => `<i class="${i === slide ? 'on' : ''}"></i>`).join('');
  $('#bName').textContent = b.name[L];
  $('#bMat').textContent = G[L].material || '';
  $('#bList').innerHTML = G[L].box.map(([n, s]) => `<li><b>${esc(n)}</b><span>${esc(s)}</span></li>`).join('');
  $('#bPrice').textContent = vnd(b.price);
  $('#bShip').textContent = C.priceNote?.[L] || '';
  $('#bDep').textContent = `${t('deposit')} ${Math.round(rate() * 100)}%: ${vnd(b.price * rate())}`;
}
function goSlide(i) { const n = COL.box.img[L].length; slide = (i + n) % n; const s = $('#slides'); s.scrollTo({ left: s.clientWidth * slide, behavior: 'smooth' }) }

/* ---------- cart ---------- */
function save() { store.set('vv_cart', cart); renderCartCount() }
function add(id) { cart[id] = (cart[id] || 0) + 1; save(); renderGrid(); renderBundles(); const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); toast(`${t('added')}: ${product(id).name}`) }
function totals() {
  const sub = Object.entries(cart).reduce((s, [id, q]) => s + (product(id)?.price || 0) * q, 0);
  const free = C.freeShipFrom || 500000, ship = sub && sub < free ? (C.shipFee || 30000) : 0;
  const dep = Math.round(sub * rate() / 1000) * 1000;
  return { sub, ship, tot: sub + ship, dep };
}
const shipRows = (cls = 'ln') => { const { sub, ship } = totals(), free = C.freeShipFrom || 500000;
  return `<div class="${cls}"><span>${esc(t('sub'))}</span><span>${vnd(sub)}</span></div><div class="${cls}"><span>${esc(t('ship'))}</span><span>${ship ? vnd(ship) : esc(t('shipFree'))}</span></div>` +
    (ship ? `<div class="${cls} hint"><span>${esc(t('shipHint').replace('{x}', vnd(free - sub)))}</span></div>` : '') };
function renderCartCount() { $('#cartN').textContent = Object.values(cart).reduce((a, b) => a + b, 0) }
function openDrawer() {
  const { tot, dep } = totals(), ids = Object.keys(cart).filter(id => product(id));
  $('#drawer').innerHTML = `<div class="dh"><h3>${esc(t('cart'))}</h3><button class="x" data-close aria-label="${esc(t('close'))}">✕</button></div>
    <div class="items">${ids.length ? ids.map(id => { const p = product(id); return `<div class="it"><img src="${p.img}" alt=""><div><div class="t">${esc(p.name)}</div><div class="p">${vnd(p.price)}</div></div>
      <div class="qty"><button data-q="${id}" data-d="-1" aria-label="-">−</button><span>${cart[id]}</span><button data-q="${id}" data-d="1" aria-label="+">+</button></div></div>` }).join('') : `<p class="empty">${esc(t('empty'))}</p>`}</div>
    <div class="dsum">${ids.length ? shipRows() : ''}<div class="ln"><span>${esc(t('total'))}</span><b>${vnd(tot)}</b></div><div class="ln dp"><span>${esc(t('deposit'))} ${Math.round(rate() * 100)}%</span><span>${vnd(dep)}</span></div>
      <button class="btn gold" data-checkout ${ids.length ? '' : 'disabled'}>${esc(t('checkout'))} · ${vnd(dep)}</button></div>`;
  $('#drawer').hidden = false; $('#scrim').hidden = false;
}
function closeAll() { $('#drawer').hidden = true; $('#scrim').hidden = true; $('#modal').hidden = true; document.body.style.overflow = ''; document.querySelectorAll('#mbox video').forEach(v => v.pause()) }
function modal(html) { $('#mbox').innerHTML = `<button class="x" data-close aria-label="${esc(t('close'))}">✕</button>` + html; $('#modal').hidden = false; document.body.style.overflow = 'hidden'; $('#mbox').scrollTop = 0 }

/* ---------- detail ---------- */
function openFig(id) {
  const f = FIG[id], r = rivalOf(f);
  modal(`<div class="det"><div class="art2"><img src="${f.art}" alt="${esc(f.name[L])}"></div><div>
    <span class="tag side ${f.side}">${esc(t('side')[f.side])}</span>
    <h2 style="margin-top:10px">${esc(f.name[L])}</h2>
    <div class="sp"><b>${esc(f.spell[L])}</b> · ${esc(f.kind[L])}<p style="margin:8px 0 0">${esc(f.text[L])}</p><p class="fine" style="margin:8px 0 0">${esc(f.note[L])}</p></div>
    <div class="figs"><figure><img src="${f.fig}" alt=""><figcaption>${esc(t('assembled'))}</figcaption></figure><figure><img src="${f.fig_x}" alt=""><figcaption>${esc(t('clicker'))}</figcaption></figure></div>
    <div class="acts"><button class="btn gold" data-add="${f.id}">${esc(t('addCart'))} · ${vnd(f.price)}</button>
    ${r ? `<button class="btn line" data-add="duo-${f.side === 'h' ? f.id + '+' + r.id : r.id + '+' + f.id}">${esc(t('duo'))} + ${esc(r.name[L])} · ${vnd(COL.duo_price)}</button>` : ''}</div></div></div>`);
}

/* ---------- checkout ---------- */
let buyer = Object.assign({ name: '', phone: '', email: '', addr: '', note: '' }, store.get('vv_buyer', {})), orderCode = '';
function stepInfo() {
  const { tot, dep } = totals();
  modal(`<h2>${esc(t('checkout'))}</h2><div class="pay"><form class="form" id="f" novalidate style="width:min(440px,100%)">
    <label>${esc(t('name'))}<input id="fn" autocomplete="name" value="${esc(buyer.name)}"></label>
    <label>${esc(t('phone'))}<input id="fp" type="tel" inputmode="tel" autocomplete="tel" value="${esc(buyer.phone)}"></label>
    <label>${esc(t('email'))}<input id="fe" type="email" inputmode="email" autocomplete="email" value="${esc(buyer.email || '')}"></label>
    <label>${esc(t('addr'))}<textarea id="fa" autocomplete="street-address">${esc(buyer.addr)}</textarea></label>
    <label>${esc(t('note'))}<input id="fo" value="${esc(buyer.note)}"></label><div class="err" id="ferr"></div>
    <button class="btn gold" type="submit">${esc(t('next'))}</button></form>
    <dl class="kv" style="min-width:240px">${Object.keys(cart).filter(product).map(id => `<div><dt>${esc(product(id).name)} × ${cart[id]}</dt><dd>${vnd(product(id).price * cart[id])}</dd></div>`).join('')}
    <div><dt>${esc(t('ship'))}</dt><dd>${totals().ship ? vnd(totals().ship) : esc(t('shipFree'))}</dd></div><div><dt>${esc(t('total'))}</dt><dd>${vnd(tot)}</dd></div><div><dt>${esc(t('deposit'))}</dt><dd style="color:var(--jade)">${vnd(dep)}</dd></div></dl></div>`);
  $('#f').addEventListener('submit', e => {
    e.preventDefault(); buyer = { name: $('#fn').value.trim(), phone: $('#fp').value.replace(/[^\d+]/g, ''), email: $('#fe').value.trim(), addr: $('#fa').value.trim(), note: $('#fo').value.trim() };
    const er = !buyer.name ? t('errName') : !/^(\+?84|0)\d{8,10}$/.test(buyer.phone) ? t('errPhone') : (buyer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(buyer.email)) ? t('errEmail') : !buyer.addr ? t('errAddr') : '';
    $('#ferr').textContent = er; if (er) return; store.set('vv_buyer', buyer);
    orderCode = (C.orderPrefix || 'VUVO') + Date.now().toString(36).toUpperCase().slice(-6); stepPay();
  });
}
function tlv(id, v) { return id + String(v.length).padStart(2, '0') + v }
function crc16(s) { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF } return c.toString(16).toUpperCase().padStart(4, '0') }
function vietqr(bin, acc, amount, note) {
  const p = tlv('00', '01') + tlv('01', '12') + tlv('38', tlv('00', 'A000000727') + tlv('01', tlv('00', bin) + tlv('01', acc)) + tlv('02', 'QRIBFTTA')) +
    tlv('53', '704') + tlv('54', String(amount)) + tlv('58', 'VN') + tlv('62', tlv('08', note)) + '6304';
  return p + crc16(p);
}
function postOrder(status) {
  if (!C.sheetEndpoint) return;
  fetch(C.sheetEndpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ status, code: orderCode, lang: L, summary: summary(), buyer, items: Object.keys(cart).filter(product).map(id => ({ id, name: product(id).name, qty: cart[id], price: product(id).price })), ...totals() }) }).catch(() => {});
}
function stepPay() {
  const { tot, dep } = totals(), b = C.bank || {}, live = b.bin && b.account;
  postOrder('moi');
  let qr = `<div class="demo">${esc(t('demo'))}</div>`;
  if (live && window.qrcode) { const q = qrcode(0, 'M'); q.addData(vietqr(b.bin, b.account, dep, orderCode)); q.make(); qr = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }) }
  modal(`<h2>${esc(t('payH'))}</h2>${live ? '' : `<p class="warn">${esc(t('demoWarn'))}</p>`}<div class="pay"><div class="qr">${qr}<small>VietQR · NAPAS 247</small></div><div>
    <dl class="kv"><div><dt>${esc(t('amount'))}</dt><dd style="color:var(--jade);font-size:22px">${vnd(dep)}</dd></div>
    <div><dt>${esc(t('content'))}</dt><dd>${esc(orderCode)}<button class="cp" data-copy="${esc(orderCode)}">${esc(t('copy'))}</button></dd></div>
    ${live ? `<div><dt>${esc(t('bank'))}</dt><dd>${esc(b.bankName || b.bin)}</dd></div><div><dt>${esc(t('acc'))}</dt><dd>${esc(b.account)}<button class="cp" data-copy="${esc(b.account)}">${esc(t('copy'))}</button></dd></div><div><dt>${esc(t('holder'))}</dt><dd>${esc(b.holder)}</dd></div>` : ''}
    <div><dt>${esc(t('rest'))}</dt><dd>${vnd(tot - dep)}</dd></div></dl>
    <p class="fine">${esc(t('payTip'))}</p><div class="acts"><button class="btn line" data-step="info">${esc(t('back'))}</button><button class="btn gold" data-step="done">${esc(t('paid'))}</button></div></div></div>`);
}
function summary() {
  const { tot, dep } = totals();
  return [`${t('order')}: ${orderCode}`, ...Object.keys(cart).filter(product).map(id => `- ${product(id).name} × ${cart[id]}: ${vnd(product(id).price * cart[id])}`),
    `${t('ship')}: ${totals().ship ? vnd(totals().ship) : t('shipFree')}`, `${t('total')}: ${vnd(tot)}`, `${t('deposit')}: ${vnd(dep)}`, `${t('name')}: ${buyer.name}`, `${t('phone')}: ${buyer.phone}`, buyer.email && `Email: ${buyer.email}`, `${t('addr')}: ${buyer.addr}`, buyer.note && `${t('note')}: ${buyer.note}`].filter(Boolean).join('\n');
}
function stepDone() {
  const s = summary();
  postOrder('da_chuyen');
  const zl = C.zalo ? `https://zalo.me/${C.zalo.replace(/\D/g, '')}` : '';
  modal(`<h2>${esc(t('doneH'))}</h2><p class="lead">${esc(t('doneT'))}</p><div class="sum">${esc(s)}</div>
    <div class="acts"><button class="btn gold" data-copy="${esc(s)}">${esc(t('copyOrder'))}</button>${zl ? `<a class="btn line" href="${esc(zl)}" target="_blank" rel="noopener">${esc(t('zalo'))}</a>` : ''}<button class="btn line" data-close>${esc(t('close'))}</button></div>
    ${C.zalo ? `<p class="fine">Zalo: ${esc(C.zalo)}</p>` : ''}`);
  cart = {}; save(); renderGrid(); renderBundles();
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('button,a,[data-open],.scrim'); if (!el) { if (e.target.id === 'modal') closeAll(); return }
  const d = el.dataset;
  if (d.l) { L = d.l; store.set('vv_lang', L); renderStatic() }
  else if (d.f) { filter = d.f; renderTabs(); renderGrid() }
  else if (d.add) add(d.add);
  else if (d.open) openFig(d.open);
  else if (d.q) { cart[d.q] = Math.max(0, (cart[d.q] || 0) + +d.d); if (!cart[d.q]) delete cart[d.q]; save(); openDrawer(); renderGrid(); renderBundles() }
  else if ('checkout' in d) { $('#drawer').hidden = true; stepInfo() }
  else if (d.step) d.step === 'done' ? stepDone() : stepInfo();
  else if (d.copy) copy(d.copy, el.classList.contains('cp') ? el : null);
  else if ('close' in d || el.id === 'scrim') closeAll();
  else if (el.id === 'cartBtn') openDrawer();
  else if (el.id === 'bAdd') { add(COL.box.id); openDrawer() }
  else if (el.id === 'gPrev') goSlide(slide - 1);
  else if (el.id === 'gNext') goSlide(slide + 1);
  else if (el.id === 'trailerBtn') { modal(`<figure class="video"><video controls autoplay playsinline src="assets/media/tvc_${L}.mp4"></video></figure>`); $('#mbox video').play().catch(() => {}) }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAll();
  if (document.activeElement?.id === 'slides') { if (e.key === 'ArrowRight') goSlide(slide + 1); if (e.key === 'ArrowLeft') goSlide(slide - 1) }
});
$('#slides').addEventListener('scroll', () => { const s = $('#slides'); const i = Math.round(s.scrollLeft / s.clientWidth); if (i !== slide) { slide = i; document.querySelectorAll('#gDots i').forEach((d, k) => d.classList.toggle('on', k === i)) } }, { passive: true });

Promise.all([fetch('data/products.json?v=20261208a', {cache: 'no-cache'}).then(r => r.json()), fetch('data/game.json?v=20261208a', {cache: 'no-cache'}).then(r => r.json())]).then(([p, g]) => {
  D = p; G = g; COL = D.collections[0]; COL.figures.forEach(f => FIG[f.id] = f); renderStatic();
}).catch(err => { document.querySelector('main').insertAdjacentHTML('afterbegin', `<p class="warn" style="margin:16px">Không tải được dữ liệu sản phẩm (${esc(err.message)}).</p>`) });
}

/* real-photo lightbox */
(() => { const z = document.getElementById('zoom'); if (!z) return; const im = z.querySelector('img');
  document.addEventListener('click', e => { const b = e.target.closest('[data-zoom]'); if (b) { im.src = b.dataset.zoom; z.hidden = false; return; }
    if (!z.hidden && (e.target === z || e.target.closest('#zoom button'))) z.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') z.hidden = true; }); })();
