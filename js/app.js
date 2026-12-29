{
const C = window.SHOP || {};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rich = s => esc(s).replace(/&lt;(\/?)(b|i)&gt;/g, '<$1$2>');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };

const UI = {
  vi: { gdBtn3: 'Luật 1 trang (PDF)', nHome: '‹ Tất cả bộ game', otherH: 'Bộ game còn lại', nGames: '2 bộ game', gamesH: 'Hai bộ boardgame in 3D của VuVo', g1p: 'Lời nguyền phố cổ · 2 người · 10+ · 14 tượng clicker. Ô ăn quan dân gian, mỗi ván chọn 3 trong 6 nhân vật có phép: rải hồn, ăn ô, giành 2 Hồn Quan.', g2p: 'Đua xúc xắc dân gian · 2–6 người · 10+ · 6 tượng clicker + Mõ đập tay. Lắc bát, thấy đôi là đập Mõ!', gMore: 'Xem chi tiết', gBuy: 'Đặt cọc', gNew: 'Mới', nGuide: 'Hướng dẫn', gdH: 'Hướng dẫn chơi chi tiết', gdP: 'Bản PDF 14 trang theo luật v12 (ô ăn quan dân gian + chọn 3 trong 6 nhân vật), viết cho người từ 10 tuổi, mỗi bước đều có hình. Kèm 1 tờ luật 1 trang để đặt cạnh bàn.', gd1: '3 điều khác ô ăn quan bạn đã biết', gd2: 'Trong hộp có gì, bày bàn, chọn đội và 6 cặp đối thủ', gd3: 'Một lượt, nhìn ô kế tiếp, 7 ví dụ có hình', gd4: 'Quan non (từ 10 hồn trắng) và 6 phép', gd5: 'Hết dân, tính điểm, hỏi nhanh, cách chơi khác', gdBtn: 'Tải hướng dẫn PDF', gdBtn2: 'Bản tiếng Anh (PDF)', nStory: 'Câu chuyện', nPlay: 'Cách chơi', nFig: 'Nhân vật', nBox: 'Bộ hộp', nFaq: 'Hỏi đáp', nReal: 'Ảnh thật', realH: 'Ảnh thật, bộ thật', realP: 'Chụp tại Soular Coffee, Hà Nội: hộp in 3D, 14 tượng bấm “click”, bàn chơi, thẻ và hai cuốn sách.', gHop: 'Hộp in 3D và hai cuốn sách', gBan: 'Một ván cùng bạn bè', gTuong: 'Hai phe tượng pixel', gTron: 'Trọn bộ trong hộp', gLuat: 'Giảng luật trong 1 phút', gThe: '14 thẻ nhân vật', gBanchoi: 'Bàn chơi và thần canh Quan', gMo: 'Tượng xếp gọn trong khay', nBuy: 'Mua ở đâu', buyH: 'Mua ở đâu, giao khi nào', buyShop: 'Mua trực tiếp tại Hà Nội', buyMap: 'Xem bản đồ', buyShip: 'Mua online', buyZalo: 'Tư vấn qua Zalo', buyChat: 'Nhắn Zalo', nTry: 'Chơi thử', ctaTry: 'Chơi thử miễn phí', tryH: 'Chơi thử ngay trên trình duyệt', tryP: 'Đấu với máy bằng đúng luật của bộ in: chọn 3 nhân vật, chơi ô ăn quan dân gian. Có hướng dẫn 1 phút cho người mới.', tryBtn: 'Chơi với máy', tryTut: 'Hướng dẫn 1 phút', ks: 'Phiên bản giới hạn Kickstarter',
    folk: 'Chơi đúng như ô ăn quan dân gian. Sáu người phố cổ đấu sáu hồn ma, mỗi ván chọn 3 người ra trận, mỗi người một phép.',
    ctaBox: 'Đặt cọc bộ hộp', ctaTrailer: 'Xem trailer 30 giây', playH: 'Luật chơi trong 1 phút',
    figH: '14 tượng clicker, mua lẻ từng nhân vật', figLead: 'Mỗi tượng là một mô hình pixel in 3D. Đế giấu một phím cơ: ấn đầu tượng xuống là nghe “click”. Mua lẻ để sưu tầm, thay tượng hỏng, hoặc ghép cặp đối thủ.',
    bundleH: 'Combo', addBox: 'Đặt cọc ngay', howH: 'Đặt cọc qua QR, ba bước', h1: 'Chọn sản phẩm', h1t: 'Bộ hộp, tượng lẻ hoặc combo. Bỏ vào giỏ.',
    h2: 'Điền thông tin', h2t: 'Tên, số điện thoại và địa chỉ nhận hàng.', h3: 'Quét QR chuyển cọc', h3t: 'QR đã có sẵn số tiền và mã đơn. Mở app ngân hàng bất kỳ để quét.',
    nextH: 'Bộ sưu tập tiếp theo', nextT: 'VuVo Studio đang thiết kế thêm các bộ boardgame in 3D về lịch sử và văn hoá Việt.', soon: 'Sắp ra mắt',
    credit: 'Thiết kế và sản xuất bởi VuVo Studio · Tượng in 3D FDM tại Việt Nam',
    tabs: { all: 'Tất cả', h: 'Phe Người', g: 'Phe Ma', q: 'Thần canh Quan' }, side: { h: 'Người', g: 'Ma', q: 'Thần' },
    sentOk: 'Shop đã nhận được đơn của bạn.', sentNo: 'Mạng đang yếu nên đơn chưa gửi tới shop. Bạn bấm chép đơn rồi gửi qua Zalo giúp shop nhé.',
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
  en: { gdBtn3: '1-page rules (PDF)', nHome: '‹ All games', otherH: 'Our other game', nGames: '2 games', gamesH: 'Two 3D-printed boardgames by VuVo', g1p: 'Curse of the Old Quarter · 2 players · 10+ · 14 clicker figures. Folk Ô ăn quan; each game pick 3 of 6 characters with spells: sow, capture, win the 2 Quan souls.', g2p: 'A folk dice race · 2–6 players · 10+ · 6 clicker figures + a slap Mõ. Shake the bowl, spot a pair, slap the Mõ!', gMore: 'Details', gBuy: 'Reserve', gNew: 'New', nGuide: 'Guide', gdH: 'Detailed play guide', gdP: 'A 14-page PDF of the v12 rules (folk Ô ăn quan + pick 3 of 6 characters), written for readers aged 10 and up, with a picture for every step. Plus a 1-page rules sheet to keep by the board.', gd1: '3 things that differ from the Ô ăn quan you know', gd2: 'What is in the box, setup, picking teams and the 6 rival pairs', gd3: 'A turn, the next pit, 7 illustrated examples', gd4: 'Young Quan (10 white souls) and the 6 spells', gd5: 'Out of villagers, scoring, quick answers, other ways to play', gdBtn: 'Download the PDF guide', gdBtn2: 'Vietnamese PDF', nStory: 'Story', nPlay: 'How to play', nFig: 'Characters', nBox: 'Boxed set', nFaq: 'FAQ', nReal: 'Real photos', realH: 'Real photos, real box', realP: 'Shot at Soular Coffee, Hanoi: the 3D-printed box, 14 clicking figures, board, cards and two booklets.', gHop: 'The 3D-printed box and booklets', gBan: 'A game night with friends', gTuong: 'Both sides of pixel figures', gTron: 'Everything in the box', gLuat: 'Learn the rules in 1 minute', gThe: '14 character cards', gBanchoi: 'Board and the Quan guardians', gMo: 'Figures stored in the tray', nBuy: 'Where to buy', buyH: 'Where to buy, when it arrives', buyShop: 'Buy in person in Hanoi', buyMap: 'Open map', buyShip: 'Order online', buyZalo: 'Ask us on Zalo', buyChat: 'Chat on Zalo', nTry: 'Play online', ctaTry: 'Play free online', tryH: 'Play it now in your browser', tryP: 'Play the computer with the same rules as the printed box: pick 3 characters, play folk Ô ăn quan. A 1-minute tutorial gets you started.', tryBtn: 'Play vs computer', tryTut: '1-minute tutorial', ks: 'Limited Kickstarter Edition',
    folk: 'Plays just like the Vietnamese folk game Ô ăn quan. Six townsfolk against six ghosts; each game you pick 3 to play, each with one spell.',
    ctaBox: 'Reserve the boxed set', ctaTrailer: 'Watch the 30s trailer', playH: 'The rules in 1 minute',
    figH: '14 clicker figures, sold one by one', figLead: 'Each figure is a 3D-printed pixel model. Its base hides a mechanical key: press the head down and it clicks. Collect them, replace a broken one, or pair up rivals.',
    bundleH: 'Bundles', addBox: 'Reserve now', howH: 'Reserve with a QR deposit in three steps', h1: 'Pick your items', h1t: 'Boxed set, single figures or bundles. Add them to the cart.',
    h2: 'Enter your details', h2t: 'Name, phone number and shipping address.', h3: 'Scan to pay the deposit', h3t: 'The QR already holds the amount and your order code. Scan it with any banking app.',
    nextH: 'Next collections', nextT: 'VuVo Studio is designing more 3D-printed boardgames on Vietnamese history and culture.', soon: 'Coming soon',
    credit: 'Designed and made by VuVo Studio · FDM 3D-printed in Vietnam',
    tabs: { all: 'All', h: 'Humans', g: 'Ghosts', q: 'Guardians' }, side: { h: 'Human', g: 'Ghost', q: 'Guardian' },
    sentOk: 'We have received your order.', sentNo: 'Your connection is weak, so the order has not reached us yet. Please copy it and send it to us on Zalo.',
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

const UIH = {
  vi: { nTryO: 'Chơi thử Ô Ăn Quan Ma', nGames: 'Bộ game', nFig: 'Tượng lẻ', nWhy: 'Vì sao VuVo', nBuy: 'Mua ở đâu', nFaq: 'Hỏi đáp',
    hH: 'Bấm là click vui tay!', hP: 'Vừa là boardgame dân gian Việt, vừa là clicker 3D thiết kế độc đáo. Mỗi con vật giấu một phím cơ thật. Bấm thử mấy bạn dưới sân đình xem!', ctaNew: 'Xem hai bộ mới', lbP: 'Tấm chiếu bầu cua của bà sống dậy. Bí mật cổ vũ một con vật rồi đưa nó về Đình trước cả làng.', lb1: 'Lắc', lb1t: 'Mở bát, ra con nào thì quân con đó tiến 1 ô.', lb2: 'Click', lb2t: 'Bấm tượng để cho một quân tiến hoặc lùi.', lb3: 'Ra đôi!', lb3t: 'Cả bàn lao vào click đúng con đó. Nhanh tay thì được đi.', vnP: 'Chạy đi dê ơi, Sói tới rồi! Mỗi người một chú dê, ai về nhà đầu tiên là Con Cưng, cả bàn phải làm theo thẻ.', vn1: 'Lắc', vn1t: 'Hai xúc xắc. Ra mặt 6 thì Sói tiến 1 bước.', vn2: 'Nhảy', vn2t: 'Chọn 1 viên, tới ô trống gần nhất cùng hình.', vn3: 'Click!', vn3t: 'Bấm đầu từng chú dê bạn vừa nhảy qua.', more: 'Luật và video', tryNow: 'Chơi thử', tvc: 'Xem TVC 60 giây',
    ctaGames: 'Xem các bộ game', ctaFig: 'Mua tượng lẻ',
    t1: 'Phím cơ thật', t1t: 'Mỗi tượng giấu một phím Cherry MX.', t2: 'In 3D tại Hà Nội', t2t: 'Nhựa nhiều màu, không sơn tay.', t3: 'Song ngữ Việt–Anh', t3t: 'Luật, thẻ, video đều có 2 thứ tiếng.', t4: 'Cọc 30%, ship COD', t4t: 'Freeship cho đơn từ 500.000đ.',
    stH: 'Chưa biết chọn bộ nào?', stP: 'Mời người chơi ngồi xuống thử trước. Cả ba bộ đều chơi miễn phí ngay trên trình duyệt.', tachTry: 'Bấm vào Cua, nghe “click”', tachParts: 'Xem bản vẽ cấu tạo',
    gamesH: 'Hai bộ đấu trí, hẹn tháng 01/2027', gamesP: 'Ô Ăn Quan Ma và Đại Chiến Lãnh Thổ đang tạm dừng nhận đơn. Trong lúc chờ, bạn vẫn chơi thử được trên trình duyệt.', gMore: 'Xem chi tiết', gTry: 'Chơi thử', gBuy: 'Đặt cọc', from: 'Bộ hộp',
    figH: 'Tượng clicker mua lẻ', figP: 'Sưu tầm nhân vật bạn thích, trưng bàn làm việc, hoặc thay tượng trong bộ. Bấm vào tượng để xem chi tiết.', figAll: 'Xem cả bộ',
    realH: 'Ảnh thật hai bộ mới', realP: 'Ghé Soular Coffee ở Hà Nội để chơi thử và mua trực tiếp.',
    fH: 'Hỏi nhanh', faq: [['Bộ nào đang nhận đơn?', 'Lắc Bầu Cua Click! và Về Nhà Thôi!, 379.000đ mỗi bộ. Ô Ăn Quan Ma và Đại Chiến Lãnh Thổ tạm dừng order đến tháng 01/2027.'], ['Cọc bao nhiêu, trả phần còn lại khi nào?', 'Cọc 30% qua QR ngân hàng. Phần còn lại trả khi nhận hàng (COD).'], ['Bao lâu thì nhận được hàng?', 'Hà Nội: khoảng 3 ngày sau khi cọc. Toàn quốc: trong vòng 7 ngày.'], ['Trẻ em chơi được không?', 'Lắc Bầu Cua Click! và Về Nhà Thôi! từ 6 tuổi, Đại Chiến Lãnh Thổ từ 7 tuổi, Ô Ăn Quan Ma từ 10 tuổi. Hộp có chi tiết nhỏ, không dành cho trẻ dưới 3 tuổi.'], ['Tượng có bền không?', 'Bấm bằng đầu ngón tay, đừng đập bằng cả bàn tay vì sừng, râu và càng nhô lên. Tượng hỏng có thể mua lẻ để thay.'], ['Mua làm quà được không?', 'Được. Hộp đã trang trí kín các mặt, nhắn Zalo nếu muốn ghi thiệp tặng.']],
    credit: 'Thiết kế và sản xuất bởi VuVo Studio · Tượng in 3D FDM tại Việt Nam' },
  en: { nTryO: 'Play Ô Ăn Quan Ma online', nGames: 'Games', nFig: 'Figures', nWhy: 'Why VuVo', nBuy: 'Where to buy', nFaq: 'FAQ',
    hH: 'Press, click, laugh out loud.', hP: 'Vietnamese folk boardgames and one-of-a-kind 3D clickers in one box. Every animal hides a real key switch. Go on, press the gang in the courtyard!', ctaNew: 'See the two new sets', lbP: 'Grandma’s Bầu Cua mat wakes up. Secretly cheer for one animal and get it to the Temple first.', lb1: 'Shake', lb1t: 'Lift the bowl: each animal shown moves 1 space.', lb2: 'Click', lb2t: 'Press a figure to move any pawn forward or back.', lb3: 'A pair!', lb3t: 'Everyone dives in to click it. The fastest gets the move.', vnP: 'Run, goats, the Wolf is coming! One goat each. First one home is Mom’s Favorite, and the whole table obeys the card.', vn1: 'Roll', vn1t: 'Two dice. A 6 moves the Wolf 1 step.', vn2: 'Hop', vn2t: 'Pick 1 die, hop to the nearest free match.', vn3: 'Click!', vn3t: 'Press every goat you just jumped over.', more: 'Rules and video', tryNow: 'Play online', tvc: 'Watch the 60 s film',
    ctaGames: 'See the games', ctaFig: 'Shop single figures',
    t1: 'Real key switches', t1t: 'A Cherry MX switch in every figure.', t2: 'Printed in Hà Nội', t2t: 'Multi-colour filament, no hand paint.', t3: 'Vietnamese + English', t3t: 'Rules, cards and videos in both.', t4: '30% deposit, COD', t4t: 'Free shipping from 500,000₫.',
    stH: 'Not sure which one?', stP: 'Take a seat and try first. All three games are free to play in your browser.', tachTry: 'Press the crab, hear the click', tachParts: 'See the assembly drawing',
    gamesH: 'Two strategy sets, back in January 2027', gamesP: 'Ô Ăn Quan Ma and Pixel Territory Wars are not taking orders right now. While you wait, both are free to play in your browser.', gMore: 'Details', gTry: 'Play online', gBuy: 'Reserve', from: 'Boxed set',
    figH: 'Single clicker figures', figP: 'Collect your favourites, keep one on your desk, or replace a figure in your set. Tap a figure for details.', figAll: 'See the full set',
    realH: 'Real photos of our two new sets', realP: 'Visit Soular Coffee in Hà Nội to try a game and buy in person.',
    fH: 'FAQ', faq: [['Which sets can I order now?', 'Lắc Bầu Cua Click! and Let’s Go Home!, 379,000₫ each. Ô Ăn Quan Ma and Pixel Territory Wars are paused until January 2027.'], ['How much is the deposit?', '30% by bank QR. Pay the rest on delivery (COD).'], ['How soon will it arrive?', 'Hà Nội: about 3 days after the deposit. Elsewhere in Vietnam: within 7 days.'], ['Can children play?', 'Lắc Bầu Cua Click! and Let’s Go Home! are for ages 6+, Pixel Territory Wars 7+, Ô Ăn Quan Ma 10+. Small parts: not for children under 3.'], ['Are the figures sturdy?', 'Press with a fingertip rather than slapping: horns, antennae and claws stick out. Single figures are sold as spares.'], ['Can I buy it as a gift?', 'Yes. The box is decorated on every side; message us on Zalo for a gift note.']],
    credit: 'Designed and made by VuVo Studio · FDM 3D-printed in Vietnam' }
};
const UIB = {
  vi: { nHome: '‹ Tất cả bộ game', nStory: 'Câu chuyện', nPlay: 'Cách chơi', nGuide: 'Luật PDF', nTry: 'Chơi thử', nFig: 'Tượng clicker', nBox: 'Bộ hộp', nBuy: 'Mua ở đâu', nFaq: 'Hỏi đáp',
    figH: '6 tượng clicker, mua lẻ từng con', figLead: 'Thân in 3D liền một màu, mặt pixel in AMS cắm chốt, đế giấu phím cơ Cherry MX: ấn xuống là nghe "click". Mua lẻ để sưu tầm, trưng bàn làm việc, hoặc thay tượng.',
    tabs: { all: 'Cả 6 con' }, side: { a: 'Clicker' }, assembled: 'Tượng hoàn thiện', clicker: 'Tách rời: đế, bệ, thân, mặt', ctaBox: 'Đặt cọc bộ hộp', ctaTry: 'Chơi thử miễn phí', ctaTrailer: 'Xem video 44 giây',
    playH: 'Luật chơi trong 1 phút', tryH: 'Chơi thử Bầu Cua Tách! trên trình duyệt', tryP: 'Đấu với 1–3 máy: lắc bát, canh đôi để đập Mõ bằng phím Space, chọn xúc xắc, Click đẩy lùi đối thủ. 3 chặng, nhiều thóc nhất thắng.', tryBtn: 'Chơi ngay', tryTut: 'Đọc luật nhanh',
    gdH: 'Tờ luật song ngữ in kèm hộp', gdP: 'Bốn trang A4 song ngữ Việt – Anh, có hình từng bước: chuẩn bị, một lượt 3 bước, ví dụ, tính thóc, mẹo nhỏ, hỏi nhanh và mã QR chơi thử. Người chơi từ 8 tuổi đọc là chơi được.', gdBtn: 'Tải luật chơi song ngữ (PDF)', gdBtn2: 'Học luật qua video (Facebook)', setupH: 'Chuẩn bị', endH: 'Về Đình và tính thóc', otherH: 'Bộ game còn lại', addBox: 'Đặt cọc ngay', folk: 'Mô phỏng theo trò bầu cua dân gian: không cá cược, chỉ có thóc đồ chơi, tiếng xúc xắc và tiếng "click". Lắc bát, thấy đôi là đập Mõ!' },
  en: { nHome: '‹ All games', nStory: 'Story', nPlay: 'How to play', nGuide: 'Rules PDF', nTry: 'Play online', nFig: 'Clicker figures', nBox: 'Boxed set', nBuy: 'Where to buy', nFaq: 'FAQ',
    figH: '6 clicker figures, sold one by one', figLead: 'A solid one-colour 3D-printed body, an AMS pixel face on pins, and a Cherry MX key switch in the base: press it and it clicks. Collect them, keep one on your desk, or replace a figure.',
    tabs: { all: 'All 6' }, side: { a: 'Clicker' }, assembled: 'Finished figure', clicker: 'Exploded: base, keycap, body, face', ctaBox: 'Reserve the boxed set', ctaTry: 'Play free online', ctaTrailer: 'Watch the 44s video',
    playH: 'The rules in 1 minute', tryH: 'Play Bau Cua Tak! in your browser', tryP: 'Play 1–3 computer players: shake the bowl, watch for pairs and slap the Mõ with Space, pick dice, use your Tak to push rivals back. 3 races, most rice wins.', tryBtn: 'Play now', tryTut: 'Quick rules',
    gdH: 'The bilingual rules in the box', gdP: 'Four bilingual A4 pages (Vietnamese and English) with a picture for every step: setup, a 3-step turn, an example, scoring, tips, FAQ and QR codes to play online. Players aged 8+ can read it and play.', gdBtn: 'Download the bilingual rules (PDF)', gdBtn2: 'Learn with videos (Facebook)', setupH: 'Setup', endH: 'Finish and score', otherH: 'Our other game', addBox: 'Reserve now', folk: 'Based on the Vietnamese folk game bầu cua: no betting, just toy rice, rattling dice and a satisfying click. Shake the bowl, spot a pair, slap the Mõ!' }
};
const UID = {
  vi: { nHome: '‹ Tất cả bộ game', nStory: 'Câu chuyện', nPlay: 'Cách chơi', nArmy: '4 phe', nTry: 'Chơi thử', ctaTry: 'Chơi thử miễn phí', tryH: 'Chơi thử ngay trên web', tryP: 'Chọn 1 phe, đấu với 1–3 tướng máy: đổ xúc xắc, mua đất, cắm cờ, bấm nút CLICK! để thách đấu. Có âm thanh, chạy trên cả điện thoại.', tryBtn: 'Vào trận!', nGuide: 'Luật PDF', nBox: 'Bộ hộp', nBuy: 'Mua ở đâu', nFaq: 'Hỏi đáp',
    islH: 'Quần đảo đang chờ chủ', islP: 'Bốn phe, một quần đảo. Phe nào cắm nhiều cờ nhất?', ctaBox: 'Đặt cọc bộ hộp', ctaTrailer: 'Xem TVC 30 giây', ctaTut: 'Video dạy chơi 90 giây', playH: 'Luật chơi trong 1 phút', setupH: 'Chuẩn bị', endH: 'Tính SAO cuối trận', tutH: 'Video dạy chơi 90 giây', tutP: 'Xem một lượt chơi từ đầu tới cuối: đi, mua đất, xây doanh trại, thách đấu và tính sao.',
    gdH: 'Sách luật song ngữ', gdP: 'Sách luật A5 đầy đủ (Lính mới, Tướng 12+, Gia đình, hỏi đáp) và tờ luật nhanh kèm bảng ghi điểm. Quét QR in trong sách để chơi thử và xem video.', qr1: 'Chơi thử online', qr2: 'Video dạy chơi', gdBtn: 'Tải sách luật PDF', gdBtn2: 'English rulebook (PDF)', gdBtn3: 'Luật nhanh + ghi điểm (PDF)',
    otherH: 'Các bộ game khác', addBox: 'Đặt cọc ngay', folk: 'Boardgame chiến thuật đối kháng: đi vòng quanh bàn, mua đất, cắm cờ và bấm tướng “CLICK!” để thách đấu. Người chơi từ 7 tuổi chơi được, người lớn vẫn phải tính.', boardH: 'Bàn fomex 48×36 cm ghép 4 mảnh', boardP: 'In UV trên fomex 5 mm, cắt 4 mảnh ghép mộng đuôi én, vừa hộp 30×21 cm. 16 lãnh thổ tranh pixel, giá, giá xây và phí in sẵn; bãi đỗ xe tăng, đường đếm vòng và chỗ đặt hộp thẻ ngay trên bàn.', boxH2: 'Hộp kraft dán sticker 6 mặt' },
  en: { nHome: '‹ All games', nStory: 'Story', nPlay: 'How to play', nArmy: '4 armies', nTry: 'Play online', ctaTry: 'Play free online', tryH: 'Play it now in your browser', tryP: 'Pick an army and face 1–3 computer generals: roll, buy land, plant flags and hit the CLICK! button to challenge. With sound, and it works on phones.', tryBtn: 'To battle!', nGuide: 'Rules PDF', nBox: 'Boxed set', nBuy: 'Where to buy', nFaq: 'FAQ',
    islH: 'The islands await a ruler', islP: 'Four armies, one archipelago. Who will plant the most flags?', ctaBox: 'Reserve the boxed set', ctaTrailer: 'Watch the 30s TVC', ctaTut: '90s how-to-play video', playH: 'The rules in 1 minute', setupH: 'Setup', endH: 'Count your STARS', tutH: '90-second how-to-play video', tutP: 'Watch a round from start to finish: move, buy land, build barracks, challenge and count stars.',
    gdH: 'Bilingual rulebook', gdP: 'The full A5 rulebook (Recruit, General 12+, Family, FAQ) and a quick-rules sheet with a score sheet. Scan the QR codes in the book to play online and watch the video.', qr1: 'Play online', qr2: 'How-to video', gdBtn: 'Download the rulebook PDF', gdBtn2: 'Vietnamese rulebook (PDF)', gdBtn3: 'Quick rules + score sheet (PDF)',
    otherH: 'Our other games', addBox: 'Reserve now', folk: 'A versus strategy boardgame: go round the board, buy land, plant flags and press your general, “CLICK!”, to challenge. Easy for players aged 7+, still a puzzle for adults.', boardH: 'A 48×36 cm fomex board in 4 pieces', boardP: 'UV-printed on 5 mm fomex and cut into 4 dovetail pieces that fit the 30×21 cm box. 16 pixel-art territories with prices, build costs and tolls printed on; tank parks, a round track and card-box spots are on the board.', boxH2: 'Kraft box with stickers on all 6 sides' }
};
let L = store.get('vv_lang', 'vi');
let D, G, COL, FIG = {}, filter = 'all', cart = store.get('vv_cart', {}), slide = 0;
const PAGE = window.PAGE || 'o-an-quan-ma';
const NEW = !!window.PAGE_DATA;   // game pages rendered by js/fest.js
const OV = NEW ? window.PAGE_UI : PAGE === 'bau-cua-tach' ? UIB : PAGE === 'dai-chien-lanh-tho' ? UID : PAGE === 'home' ? UIH : null;
const t = k => (OV && OV[L] && OV[L][k] !== undefined ? OV[L][k] : k === 'pz' ? pTxt({ resume: '01/2027' }) : UI[L][k]);
/* A collection with status 'paused' in data/products.json stays visible but takes no orders. Set it back to 'preorder' to reopen. */
const PTX = { vi: { full: m => `Tạm dừng order đến tháng ${m}`, short: 'Tạm dừng', ask: 'Hỏi qua Zalo', note: 'Bộ này đang tạm dừng nhận đơn. Bạn vẫn xem luật và chơi thử được.' }, en: { full: m => { const [a, b] = m.split('/'); return `Orders paused until ${new Date(+b, a - 1, 1).toLocaleString('en-US', { month: 'long' })} ${b}` }, short: 'Paused', ask: 'Ask on Zalo', note: 'We are not taking orders for this set right now. You can still read the rules and play online.' } };
const isP = c => c?.status === 'paused', pTxt = c => PTX[L].full(c.resume || ''), colOf = id => D.collections.find(c => c.box.id === id || c.figures.some(f => f.id === id) || (c.bundles || []).some(b => b.id === id) || (id.startsWith('duo-') && c.duo_price));
const addBtn = id => isP(colOf(id)) ? `<button class="add" disabled>${esc(PTX[L].short)}</button>` : `<button class="add${cart[id] ? ' ok' : ''}" data-add="${id}">${esc(cart[id] ? t('added') : t('add'))}</button>`;
const zaloA = cls => `<a class="btn ${cls}" href="https://zalo.me/${String(C.zalo || '').replace(/\D/g, '')}" target="_blank" rel="noopener">${esc(PTX[L].ask)}</a>`;
let B = null, X = null, BOX = {}, BUN = {}, OAQM = null;
const vnd = n => new Intl.NumberFormat(L === 'vi' ? 'vi-VN' : 'en-US').format(Math.round(n)) + ' ₫';
const rate = () => C.depositRate || 0.3;

function toast(msg) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.append(d); setTimeout(() => d.remove(), 1800) }
async function copy(txt, btn) { try { await navigator.clipboard.writeText(txt); if (btn) { const o = btn.textContent; btn.textContent = t('copied'); setTimeout(() => btn.textContent = o, 1400) } else toast(t('copied')) } catch { toast(txt) } }

/* ---------- catalogue ---------- */
function product(id) {
  if (BOX[id]) { const b = BOX[id]; return { id, name: b.name[L], price: b.price, img: b.img[L][0] } }
  if (FIG[id]) { const f = FIG[id]; return { id, name: f.colName && f.side === 'a' ? `${f.colName[L]} · ${f.name[L]}` : f.name[L], price: f.price, img: f.art } }
  const b = BUN[id]; if (b) return { id, name: b.name[L], price: b.price, img: b.img || FIG[b.items[0]].art };
  if (id.startsWith('duo-')) { const [a, c] = id.slice(4).split('+'); if (!FIG[a] || !FIG[c]) return; return { id, name: `${UI[L].duo}: ${FIG[a].name[L]} + ${FIG[c].name[L]}`, price: OAQM.duo_price, img: FIG[a].art } }
}
function rivalOf(f) { if (!f.spell || f.side === 'a') return null; const r = COL.figures.find(o => o.side !== f.side && o.side !== 'q' && f.side !== 'q' && o.spell.vi === f.spell.vi); return r }

/* ---------- render page ---------- */
function renderStatic() {
  document.documentElement.lang = L;
  document.querySelectorAll('[data-i]').forEach(e => { const v = t(e.dataset.i); if (typeof v === 'string') e.textContent = v });
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L));
  if (PAGE === 'home') { renderHome(); return }
  if (NEW) { window.FEST.render(); renderShared(); renderCommon(); document.querySelectorAll('.boxP').forEach(e => e.textContent = vnd(COL.box.price)); return }
  { const gi = $('#gdImg'); if (gi) gi.src = 'assets/docs/guide_cover_' + L + '.webp';
    const pv = 'assets/docs/O_An_Quan_Ma_Huong_dan_chi_tiet_VI.pdf?v=20261208d', pe = 'assets/docs/O_An_Quan_Ma_Detailed_Guide_EN.pdf?v=20261208d';
    $('#gdPdf').href = L === 'vi' ? pv : pe; $('#gdCover').href = $('#gdPdf').href; $('#gdPdf2').href = L === 'vi' ? pe : pv;
    const sh = $('#gdSheet'); if (sh) sh.href = L === 'vi' ? 'assets/docs/O_An_Quan_Ma_Luat_1_trang_VI.pdf?v=20261208d' : 'assets/docs/O_An_Quan_Ma_Rules_1_page_EN.pdf?v=20261208d'; }
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L));
  if (PAGE === 'bau-cua-tach') { renderBCT(); return }
  if (PAGE === 'dai-chien-lanh-tho') { renderDCLT(); return }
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
  for (const [id, f] of [['#tvc', `assets/media/tvc_${L}.mp4`], ['#rulesV', `assets/video/luat_choi_v12_${L}.mp4`]]) {
    const v = $(id), s = v.querySelector('source'); if (!s.src.endsWith(f)) { s.src = f; v.load(); if (id === '#rulesV') v.poster = `assets/video/poster_luat_v12_${L}.jpg` }
  }
  $('#priceNote').textContent = C.priceNote?.[L] || '';
  $('#depNote').textContent = C.depositNote?.[L] || '';
  $('#fH').textContent = g.h_faq;
  $('#fList').innerHTML = g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${rich(a)}</p></details>`).join('');
  if ($('#upcoming')) $('#upcoming').innerHTML = D.upcoming.map(u => `<li>${esc(u.name[L])}<span>${esc(t('soon'))}</span></li>`).join('');
  const c = [C.zalo && `Zalo ${C.zalo}`, C.email, C.facebook && `<a href="${esc(C.facebook)}">Facebook</a>`].filter(Boolean);
  if (C.shop) { $('#shopName').textContent = C.shop.name; $('#shopAddr').textContent = C.shop.addr[L]; $('#shopMap').href = C.shop.map; }
  if (C.delivery) $('#shipList').innerHTML = C.delivery[L].map(x => `<li>${esc(x)}</li>`).join('');
  if (C.zalo) { $('#zaloNum').textContent = C.zalo.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3'); $('#zaloBtn').href = `https://zalo.me/${C.zalo.replace(/\D/g, '')}`; }
  $('#contact').innerHTML = c.length ? `${esc(t('contact'))}: ${c.map(x => x.startsWith('<a') ? x : esc(x)).join(' · ')}` : '';
  renderCommon();
}
function renderCommon() {
  const pr = (C.promoBy?.[PAGE] || C.promo)?.[L] || '';
  if ($('#bPromo')) $('#bPromo').textContent = pr;
  document.querySelectorAll('.promoTxt').forEach(e => e.textContent = pr);
  renderTabs(); renderGrid(); renderBundles(); renderBox(); renderCartCount();
  if (isP(COL)) {
    document.body.classList.add('paused'); const x = pTxt(COL);
    document.querySelectorAll('[data-i=ctaBox]').forEach(e => { e.textContent = x; e.classList.add('off') });
    $('#bAdd').disabled = true; $('#bAdd').textContent = PTX[L].short; $('#bDep').textContent = PTX[L].note; $('#bShip').textContent = '';
    if ($('#depNote')) $('#depNote').textContent = '';
    let bar = $('#pbar'); if (!bar) { bar = document.createElement('p'); bar.id = 'pbar'; document.querySelector('main').prepend(bar) }
    const o = D.collections.filter(c => c.card?.feature);
    bar.innerHTML = `<b>${esc(x)}</b> <span>${L === 'vi' ? 'Đang nhận đơn' : 'Open for orders'}: ${o.map(c => `<a href="${c.card.page}">${esc(c.name[L])}</a>`).join(', ')}</span>`;
  }
}
function renderShared() {
  const c = [C.zalo && `Zalo ${C.zalo}`, C.email, C.facebook && `<a href="${esc(C.facebook)}">Facebook</a>`].filter(Boolean);
  if (C.shop && $('#shopName')) { $('#shopName').textContent = C.shop.name; $('#shopAddr').textContent = C.shop.addr[L]; $('#shopMap').href = C.shop.map; }
  if (C.delivery && $('#shipList')) $('#shipList').innerHTML = C.delivery[L].map(x => `<li>${esc(x)}</li>`).join('');
  if (C.zalo && $('#zaloNum')) { $('#zaloNum').textContent = C.zalo.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3'); $('#zaloBtn').href = `https://zalo.me/${C.zalo.replace(/\D/g, '')}`; }
  if ($('#contact')) $('#contact').innerHTML = c.length ? `${esc(t('contact'))}: ${c.map(x => x.startsWith('<a') ? x : esc(x)).join(' · ')}` : '';
  if ($('#priceNote')) $('#priceNote').textContent = C.priceNote?.[L] || '';
  if ($('#depNote')) $('#depNote').textContent = C.depositNote?.[L] || '';
}
function renderBCT() {
  const g = B[L];
  $('#hMeta').innerHTML = g.meta.map(m => `<li>${esc(m)}</li>`).join('');
  $('#sH').textContent = g.story_h; $('#sStory').innerHTML = g.story.map(p => `<p>${rich(p)}</p>`).join('');
  $('#pGoal').innerHTML = rich(g.goal);
  $('#pTurn').innerHTML = g.turn.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${rich(p)}</p></li>`).join('');
  $('#pEnd').innerHTML = g.end.map(p => `<li>${rich(p)}</li>`).join('');
  $('#cH').textContent = g.click_h; $('#cList').innerHTML = g.click.map(p => `<li>${rich(p)}</li>`).join('');
  if ($('#pEx') && g.example) $('#pEx').innerHTML = `<b>${esc(g.ex_h)}:</b> ${rich(g.example)}`;
  $('#cardsH').textContent = g.cards_h; $('#cardsList').innerHTML = g.cards.map(p => `<li>${rich(p)}</li>`).join('');
  $('#setupList').innerHTML = g.setup.map(p => `<li>${rich(p)}</li>`).join('');
  for (const [id, f] of [['#tvc', `assets/bct/video/huong_dan_${L}.mp4?v=4`]]) { const v = $(id), s = v.querySelector('source'); if (!s.src.endsWith(f)) { s.src = f; v.poster = `assets/bct/video/poster_${L}.webp?v=4`; v.load() } }
  { const pb = 'assets/docs/Bau_Cua_Tach_Luat_choi_song_ngu_VI_EN.pdf?v=5'; $('#gdPdf').href = pb; $('#gdPdf2').href = C.facebook || 'https://facebook.com/VuvoStudioVietNam'; $('#gdCover').href = pb; $('#gdImg').src = 'assets/bct/rules_cover_bi.webp?v=5' }
  $('#fH').textContent = g.faq_h; $('#fList').innerHTML = g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${rich(a)}</p></details>`).join('');
  renderShared(); renderCommon();
}
function renderDCLT() {
  const g = X[L], A = 'assets/dclt/', ARM = ['do', 'xd', 'va', 'xl'];
  $('#hLogo').src = `${A}logo_${L}.webp`; $('#hLogo').alt = L === 'vi' ? 'Đại Chiến Lãnh Thổ' : 'Pixel Territory Wars';
  $('#hMeta').innerHTML = g.meta.map(m => `<li>${esc(m)}</li>`).join('');
  $('#sH').textContent = g.story_h; $('#sStory').innerHTML = g.story.map(p => `<p>${rich(p)}</p>`).join('');
  $('#pGoal').innerHTML = rich(g.goal);
  $('#setupList').innerHTML = g.setup.map(p => `<li>${rich(p)}</li>`).join('');
  $('#pTurn').innerHTML = g.turn.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${rich(p)}</p></li>`).join('');
  $('#pEnd').innerHTML = g.end.map(p => `<li>${rich(p)}</li>`).join('');
  $('#cH').textContent = g.click_h; $('#cList').innerHTML = g.click.map(p => `<li>${rich(p)}</li>`).join('');
  $('#mH').textContent = g.modes_h; $('#mList').innerHTML = g.modes.map(([h, p], i) => `<li class="m${i}"><b>${esc(h)}</b><p>${esc(p)}</p></li>`).join('');
  $('#aH').textContent = g.armies_h;
  const W = ['tank', 'plane', 'cannon'];
  $('#aList').innerHTML = g.armies.map(([n, c], i) => `<article class="army ${ARM[i]}"><img class="gen" src="${A}general_${i}.webp" alt="${esc(n)}" loading="lazy"><h3>${esc(n)}</h3><small>${esc(c)}</small>
    <div class="wps">${W.map(w => `<img src="${A}${w}_${i}.webp" alt="" loading="lazy">`).join('')}</div></article>`).join('');
  $('#wList').innerHTML = g.weapons.map(([n, p], i) => `<li><img src="${A}${W[i]}_0.webp" alt="" loading="lazy"><b>${esc(n)}</b><span>${esc(p)}</span></li>`).join('');
  $('#boardImg').src = `${A}board_${L}.webp`; $('#boardZoom').href = `${A}board_${L}.webp`;
  for (const [id, f, po] of [['#tvc', `${A}video/tvc_${L}.mp4`, `${A}video/poster_tvc_${L}.webp`], ['#tut', `${A}video/huong_dan_${L}.mp4`, `${A}video/poster_hd_${L}.webp`]]) { const v = $(id), s = v.querySelector('source'); if (!s.src.endsWith(f)) { s.src = f; v.poster = po; v.load() } }
  { const pv = 'assets/docs/Dai_Chien_Lanh_Tho_Luat_choi_VI.pdf', pe = 'assets/docs/Pixel_Territory_Wars_Rules_EN.pdf'; $('#gdPdf').href = L === 'vi' ? pv : pe; $('#gdPdf2').href = L === 'vi' ? pe : pv; $('#gdCover').href = $('#gdPdf').href; $('#gdImg').src = `${A}rules_cover_${L}.webp` }
  $('#fH').textContent = g.faq_h; $('#fList').innerHTML = g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${rich(a)}</p></details>`).join('');
  renderShared(); renderCommon();
  document.querySelectorAll('.promoTxt.own').forEach(e => e.textContent = g.launch); if ($('#bPromo')) $('#bPromo').textContent = g.launch;
}
function renderTabs() {
  if (!$('#tabs')) return;
  $('#tabs').innerHTML = Object.entries(t('tabs')).map(([k, v]) => `<button role="tab" data-f="${k}" aria-selected="${k === filter}">${esc(v)}</button>`).join('');
}
function renderGrid() {
  if (PAGE === 'home') { renderHomeFigs(); return }
  if (!$('#grid')) return;
  if (NEW) { $('#grid').innerHTML = COL.figures.map(figCard).join(''); return }
  const list = COL.figures.filter(f => filter === 'all' || f.side === filter);
  $('#grid').innerHTML = list.map(f => `
    <article class="card">
      <button class="art" data-open="${f.id}" aria-label="${esc(f.name[L])}"><img src="${f.art}" alt="" loading="lazy"><img class="fig" src="${f.fig}" alt="" loading="lazy">
        <span class="side ${f.side}">${esc((t('side') || {})[f.side] || '')}</span><span class="nm">${esc(f.name[L])}</span></button>
      <div class="info"><div class="spell"><b>${esc(f.spell[L])}</b> · ${esc(f.kind[L])}</div>
        <div class="row"><span class="pr">${vnd(f.price)}</span>${addBtn(f.id)}</div></div>
    </article>`).join('');
}
function renderBundles() {
  if (!$('#bundles')) return;
  const sum = ids => ids.reduce((s, i) => s + FIG[i].price, 0);
  const pairs = COL.figures.filter(f => f.side === 'h').map(f => [f, rivalOf(f)]).filter(p => p[1]);
  $('#bundles').innerHTML = COL.bundles.map(b => `
    <div class="bundle"><div class="pics">${b.img ? `<img class="wide" src="${b.img}" alt="" loading="lazy">` : b.items.map(i => `<img src="${FIG[i].fig}" alt="" loading="lazy">`).join('')}</div>
      <div><h4>${esc(b.name[L])}</h4><p>${b.items.map(i => esc(FIG[i].name[L])).join(', ')}</p></div>
      <div class="row"><div><div class="pr">${vnd(b.price)}</div>${sum(b.items) > b.price ? `<div class="save">${esc(t('saveV'))} ${vnd(sum(b.items) - b.price)}</div>` : ''}</div>${addBtn(b.id)}</div></div>`).join('') + `
    ${COL.duo_price ? `<div class="bundle"><div><h4>${esc(t('duo'))} · ${vnd(COL.duo_price)}</h4><p>${2 * COL.figures[0].price > COL.duo_price ? `${esc(t('duoT'))}. ${esc(t('saveV'))} ${vnd(2 * COL.figures[0].price - COL.duo_price)}.` : ''}</p></div>
      <div class="duos">${pairs.map(([a, b]) => `<button ${isP(COL) ? 'disabled' : `data-add="duo-${a.id}+${b.id}"`}>${esc(a.name[L])} × ${esc(b.name[L])}</button>`).join('')}</div></div>` : ''}`;
}
function renderBox() {
  const b = COL.box, imgs = b.img[L];
  $('#slides').innerHTML = imgs.map((s, i) => `<img src="${s}" alt="${esc(b.name[L])} ${i + 1}" loading="lazy">`).join('');
  $('#gDots').innerHTML = imgs.map((_, i) => `<i class="${i === slide ? 'on' : ''}"></i>`).join('');
  $('#bName').textContent = b.name[L];
  const GG = NEW ? window.FEST.data[L] : PAGE === 'bau-cua-tach' ? B[L] : PAGE === 'dai-chien-lanh-tho' ? X[L] : G[L];
  $('#bMat').textContent = GG.material || '';
  $('#bList').innerHTML = GG.box.map(([n, s]) => `<li><b>${esc(n)}</b><span>${esc(s)}</span></li>`).join('');
  $('#bPrice').textContent = vnd(b.price);
  $('#bShip').textContent = C.priceNote?.[L] || '';
  $('#bDep').textContent = `${t('deposit')} ${Math.round(rate() * 100)}%: ${vnd(Math.round(b.price * rate() / 1000) * 1000)}`;
}
function goSlide(i) { const n = COL.box.img[L].length; slide = (i + n) % n; const s = $('#slides'); s.scrollTo({ left: s.clientWidth * slide, behavior: 'smooth' }) }


/* ---------- home (store hub) ---------- */
let hcol = null;
function renderHome() {
  const all = D.collections.filter(c => c.card && c.status !== 'hidden'), cols = all.filter(c => !c.card.feature);
  window.FEST?.render(); all.forEach(c => document.querySelectorAll(`[data-price="${c.box.id}"]`).forEach(e => e.textContent = vnd(c.box.price)));
  document.querySelectorAll('.promoTxt').forEach(e => e.textContent = C.promo?.[L] || '');
  $('#hGames').innerHTML = cols.map(c => { const k = c.card; return `
    <article class="hgame ${k.tone || ''}${isP(c) ? ' pz' : ''}">
      <a class="hgimg" href="${k.page}"><img src="${k.img}" alt="${esc(c.name[L])}" loading="lazy">${isP(c) ? `<span class="hbadge pz">${esc(pTxt(c))}</span>` : k.badge ? `<span class="hbadge">${esc(k.badge[L])}</span>` : ''}</a>
      <div class="hgbody">
        <p class="hgsub">${esc(c.sub[L])}</p>
        <h3><a href="${k.page}">${esc(c.name[L])}</a></h3>
        <p class="hgtag">${esc(k.tag[L])}</p>
        <ul class="chips">${k.chips[L].map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="hgfoot">
          <div class="hgprice"><small>${esc(t('from'))}</small>${k.old && !isP(c) ? `<s>${vnd(k.old)}</s>` : ''}<b>${vnd(c.box.price)}</b></div>
          <div class="hgacts"><a class="btn line sm" href="${k.page}">${esc(t('gMore'))}</a>${k.try ? `<a class="btn ghost sm" href="${k.try}">${esc(t('gTry'))}</a>` : ''}${isP(c) ? zaloA('gold sm') : `<button class="btn gold sm" data-addbox="${c.box.id}">${esc(t('gBuy'))}</button>`}</div>
        </div>
      </div>
    </article>` }).join('') + (cols.length % 2 ? `
    <article class="hstall"><img src="assets/decor/stall.webp" alt="" loading="lazy"><div class="in"><h3>${esc(t('stH'))}</h3><p>${esc(t('stP'))}</p>
      <div class="hgacts">${cols.filter(c => c.card.try).map(c => `<a class="btn ghost sm" href="${c.card.try}">${esc(c.name[L])}</a>`).join('')}</div></div></article>` : '');
  const fcols = all.filter(c => c.figures.length).sort((a, b) => isP(a) - isP(b));
  if (!hcol || !fcols.find(c => c.id === hcol)) hcol = (fcols.find(c => c.card.feature) || fcols[0]).id;
  $('#hTabs').innerHTML = fcols.map(c => `<button role="tab" data-hcol="${c.id}" aria-selected="${c.id === hcol}">${esc(c.name[L])} <small>${c.figures.length}</small></button>`).join('');
  $('#fList').innerHTML = t('faq').map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${rich(a)}</p></details>`).join('');
  renderShared(); renderHomeFigs(); renderCartCount();
}
const figCard = f => `
    <article class="hfig"><button class="hfart" data-open="${f.id}" aria-label="${esc(f.name[L])}"><img src="${f.fig}" alt="" loading="lazy"></button>
      <div class="hfinfo"><b>${esc(f.name[L])}</b><span>${vnd(f.price)}</span></div>
      ${addBtn(f.id)}</article>`;
function renderHomeFigs() {
  const c = D.collections.find(x => x.id === hcol); if (!c) return;
  $('#hFigs').innerHTML = c.figures.map(figCard).join('');
  $('#hFigAll').href = c.card.page + '#figures'; $('#priceNote').textContent = isP(c) ? pTxt(c) : C.priceNote?.[L] || '';
  document.querySelectorAll('#hTabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.hcol === hcol));
}

/* ---------- cart ---------- */
function save() { store.set('vv_cart', cart); renderCartCount() }
function add(id) { const pc = colOf(id); if (isP(pc)) { toast(pTxt(pc)); return } cart[id] = (cart[id] || 0) + 1; save(); renderGrid(); renderBundles(); const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); toast(`${t('added')}: ${product(id).name}`) }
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
    <span class="tag side ${f.side}">${esc((t('side') || {})[f.side] || '')}</span>
    <h2 style="margin-top:10px">${esc(f.name[L])}</h2>
    <div class="sp"><b>${esc(f.spell[L])}</b> · ${esc(f.kind[L])}<p style="margin:8px 0 0">${esc(f.text[L])}</p><p class="fine" style="margin:8px 0 0">${esc(f.note[L])}</p></div>
    <div class="figs"><figure><img src="${f.fig}" alt=""><figcaption>${esc(t('assembled'))}</figcaption></figure>${f.fig_x ? `<figure><img src="${f.fig_x}" alt=""><figcaption>${esc(t('clicker'))}</figcaption></figure>` : ''}</div>
    <div class="acts">${isP(colOf(f.id)) ? `<button class="btn gold" disabled>${esc(pTxt(colOf(f.id)))}</button>` : `<button class="btn gold" data-add="${f.id}">${esc(t('addCart'))} · ${vnd(f.price)}</button>`}
    ${r && !isP(colOf(f.id)) ? `<button class="btn line" data-add="duo-${f.side === 'h' ? f.id + '+' + r.id : r.id + '+' + f.id}">${esc(t('duo'))} + ${esc(r.name[L])} · ${vnd(COL.duo_price)}</button>` : ''}</div></div></div>`);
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
/* Orders wait in a small outbox until the Google Sheet script answers "ok" (row saved, shop e-mailed). A lost connection is retried now, when the network returns, and on the next visit. */
const OUT = 'vv_outbox', outbox = () => store.get(OUT, []).filter(o => Date.now() - o.at < 3 * 864e5); let sending = null, tries = 0;
function postOrder(status) {
  if (!C.sheetEndpoint) return;
  const body = JSON.stringify({ status, code: orderCode, lang: L, summary: summary(), buyer, items: Object.keys(cart).filter(product).map(id => ({ id, name: product(id).name, qty: cart[id], price: product(id).price })), ...totals() });
  store.set(OUT, [...outbox(), { id: orderCode + status, at: Date.now(), body }]); tries = 0; flush();
}
function flush() {
  if (sending || !C.sheetEndpoint) return sending;
  sending = (async () => {
    for (let o; (o = outbox()[0]);) {
      let r = ''; try { r = (await (await fetch(C.sheetEndpoint, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: o.body })).text()).trim() } catch { }
      if (r !== 'ok' && r !== 'bad') return false;
      store.set(OUT, outbox().filter(x => x.id !== o.id));
    }
    return true;
  })().then(ok => { sending = null; const w = $('#osent'); if (w) w.textContent = ok ? t('sentOk') : tries >= 1 ? t('sentNo') : ''; if (ok) { if (outbox().length) flush() } else if (tries < 4) setTimeout(flush, [2500, 6000, 15000, 40000][tries++]) });
  return sending;
}
addEventListener('online', () => { tries = 0; flush() });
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
  modal(`<h2>${esc(t('doneH'))}</h2><p class="lead">${esc(t('doneT'))}</p><p class="fine" id="osent" role="status" style="font-weight:700"></p><div class="sum">${esc(s)}</div>
    <div class="acts"><button class="btn gold" data-copy="${esc(s)}">${esc(t('copyOrder'))}</button>${zl ? `<a class="btn line" href="${esc(zl)}" target="_blank" rel="noopener">${esc(t('zalo'))}</a>` : ''}<button class="btn line" data-close>${esc(t('close'))}</button></div>
    ${C.zalo ? `<p class="fine">Zalo: ${esc(C.zalo)}</p>` : ''}`);
  cart = {}; save(); renderGrid(); renderBundles();
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('button,a,[data-open],.scrim'); if (!el) { if (e.target.id === 'modal') closeAll(); return }
  const d = el.dataset;
  if (d.l) { L = d.l; store.set('vv_lang', L); renderStatic() }
  else if (d.hcol) { hcol = d.hcol; renderHomeFigs() }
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
  else if (d.addbox) { add(d.addbox); openDrawer() }
  else if (d.film) { const tl = matchMedia('(max-width:600px) and (orientation:portrait)').matches; modal(`<figure class="video${tl ? ' tl' : ''}"><video controls autoplay playsinline poster="${d.film}${tl ? '_doc' : ''}.webp" src="${d.film}${tl ? '_doc' : ''}.mp4"></video></figure>`); $('#mbox video').play().catch(() => {}) }
  else if (el.id === 'gPrev') goSlide(slide - 1);
  else if (el.id === 'gNext') goSlide(slide + 1);
  else if (el.id === 'trailerBtn') { modal(`<figure class="video"><video controls autoplay playsinline src="${PAGE === 'bau-cua-tach' ? `assets/bct/video/huong_dan_${L}.mp4?v=4` : PAGE === 'dai-chien-lanh-tho' ? `assets/dclt/video/tvc_${L}.mp4` : `assets/media/tvc_${L}.mp4`}"></video></figure>`); $('#mbox video').play().catch(() => {}) }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAll();
  if (document.activeElement?.id === 'slides') { if (e.key === 'ArrowRight') goSlide(slide + 1); if (e.key === 'ArrowLeft') goSlide(slide - 1) }
});
$('#slides') && $('#slides').addEventListener('scroll', () => { const s = $('#slides'); const i = Math.round(s.scrollLeft / s.clientWidth); if (i !== slide) { slide = i; document.querySelectorAll('#gDots i').forEach((d, k) => d.classList.toggle('on', k === i)) } }, { passive: true });

Promise.all([fetch('data/products.json?v=20261229a', {cache: 'no-cache'}).then(r => r.json()), fetch('data/game.json?v=20261228c', {cache: 'no-cache'}).then(r => r.json()), NEW ? fetch(window.PAGE_DATA, {cache: 'no-cache'}).then(r => r.json()) : null, PAGE === 'dai-chien-lanh-tho' ? fetch('data/dclt.json?v=20261228c', {cache: 'no-cache'}).then(r => r.json()) : null]).then(([p, g, b, x]) => {
  D = p; G = g; B = b; X = x; if (NEW) window.FEST.data = b; OAQM = D.collections.find(c => c.id === 'o-an-quan-ma'); COL = D.collections.find(c => c.id === PAGE) || OAQM;
  D.collections.forEach(c => { BOX[c.box.id] = c.box; c.figures.forEach(f => { f.colName = c.name; FIG[f.id] = f }); (c.bundles || []).forEach(x => BUN[x.id] = x) });
  { let ch = 0; Object.keys(cart).forEach(id => { if (isP(colOf(id))) { delete cart[id]; ch = 1 } }); if (ch) store.set('vv_cart', cart) }   // paused sets left over in an old cart
  renderStatic(); if (outbox().length) flush();
}).catch(err => { document.querySelector('main').insertAdjacentHTML('afterbegin', `<p class="warn" style="margin:16px">Không tải được dữ liệu sản phẩm (${esc(err.message)}).</p>`) });
}

/* real-photo lightbox */
(() => { const z = document.getElementById('zoom'); if (!z) return; const im = z.querySelector('img');
  document.addEventListener('click', e => { const b = e.target.closest('[data-zoom]'); if (b) { im.src = b.dataset.zoom; z.hidden = false; return; }
    if (!z.hidden && (e.target === z || e.target.closest('#zoom button'))) z.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') z.hidden = true; }); })();
