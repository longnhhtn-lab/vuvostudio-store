"""Builds lac-bau-cua-click.html, ve-nha-thoi.html and index.html. Run from the repo root: python3 tools/build_pages.py"""
import json,re
V='20261228a'
FONT='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;800&family=Baloo+2:wght@700;800&display=swap" rel="stylesheet">'
CART='<button class="cartbtn" id="cartBtn" aria-label="Giỏ hàng"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="20" r="1.5" fill="currentColor"/><circle cx="17" cy="20" r="1.5" fill="currentColor"/></svg><span id="cartN">0</span></button>'
TOOLS='<div class="tools"><div class="lang" role="group" aria-label="Language"><button data-l="vi" aria-pressed="true">VI</button><button data-l="en" aria-pressed="false">EN</button></div>'+CART+'</div>'
SND='<button class="snd" type="button" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.8" fill="currentColor"/><circle cx="17.5" cy="16" r="2.8" fill="currentColor"/></svg><span>Bật nhạc hội</span></button>'
OVER='<div class="scrim" id="scrim" hidden></div>\n<aside class="drawer" id="drawer" aria-label="Giỏ hàng" hidden></aside>\n<div class="modal" id="modal" role="dialog" aria-modal="true" hidden><div class="mbox" id="mbox"></div></div>'
ZOOM='<div class="zoom" id="zoom" hidden><img alt=""><button type="button" aria-label="Đóng">✕</button></div>'
JS=f'<script src="config.js?v={V}"></script>\n<script src="js/qrcode.js"></script>\n<script src="js/fest.js?v={V}"></script>\n<script src="js/app.js?v={V}"></script>'
BUY='''<section class="band wbuy" id="buy"><div class="wrap"><h2 data-i="buyH">Mua ở đâu, giao khi nào</h2><div class="buyg">
  <div class="bcard"><h3 data-i="buyShop">Mua trực tiếp tại Hà Nội</h3><div class="shoprow"><a class="shopimg" href="assets/real/soular_coffee.webp" target="_blank" rel="noopener"><img src="assets/real/soular_coffee_sm.webp" alt="Soular Coffee" width="320" height="320" loading="lazy"></a><div><p><b id="shopName"></b></p><p id="shopAddr"></p></div></div><a class="btn line sm" id="shopMap" target="_blank" rel="noopener" data-i="buyMap">Xem bản đồ</a></div>
  <div class="bcard"><h3 data-i="buyShip">Mua online</h3><ul id="shipList"></ul></div>
  <div class="bcard"><h3 data-i="buyZalo">Tư vấn qua Zalo</h3><p class="big" id="zaloNum"></p><a class="btn gold sm" id="zaloBtn" target="_blank" rel="noopener" data-i="buyChat">Nhắn Zalo</a></div>
</div></div></section>'''
H={'bau':62,'cua':44,'tom':52,'ca':50,'ga':50,'nai':54,'do':56,'la':56,'lam':56,'bong':56,'mun':56,'vang':56,'soi':52}
NM=dict(bau='Bầu',cua='Cua',tom='Tôm',ca='Cá',ga='Gà',nai='Nai',do='Dê Đỏ Vội',la='Dê Lá Ham Ăn',lam='Dê Lam Mơ Mộng',bong='Dê Bông Nhút Nhát',mun='Dê Mun Ngầu',vang='Dê Vàng Điệu',soi='Sói Con')
def figs(ks,wide=()): return '<div class="figrow">'+''.join(f'<button type="button" class="pf{" wide" if k in wide else ""}" style="--h:{H[k]}" aria-label="Bấm {NM[k]}"><img src="{"assets/lbcc/fig_"+k if k in("bau","cua","tom","ca","ga","nai") else "choi-ve-nha-thoi/"+k}.webp" alt=""><i></i></button>' for k in ks)+'</div>'
def head(title,desc,img,page,extra='',cls=''): return f'''<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:image" content="https://longnhhtn-lab.github.io/vuvostudio-store/{img}"><meta property="og:type" content="website">
<meta name="theme-color" content="#301642">
{extra}{FONT}
<link rel="stylesheet" href="css/site.css?v=20261208b">
'''
UI={'lac-bau-cua-click':{
 'vi':dict(nHome='‹ Tất cả bộ game',nPlay='Cách chơi',nFig='Tượng lẻ',nBox='Bộ hộp',nBuy='Mua ở đâu',nFaq='Hỏi đáp',nTry='Chơi thử',say='Lắc bát, ra đôi là cả bàn lao vào click. Đua sáu con vật về Đình, giấu kỹ con bạn cổ vũ.',ctaBox='Đặt cọc bộ hộp',ctaTry='Chơi thử miễn phí',playH='Cách chơi',setH='Chuẩn bị',endH='Thắng thế nào',pdfH='Tờ luật in được',pdfP='Đúng tờ luật có trong hộp: mặt trước tiếng Việt, mặt sau tiếng Anh. In A4 rồi gấp ba.',pdfB='Tải luật chơi (PDF)',tryH2='Chơi thử ngay, khỏi tải',tryP='Chơi chung một máy từ 2 đến 6 người, hoặc đấu với máy. Có đủ tiếng lắc bát và tiếng click.',figH='Mua lẻ từng con vật',figP='Để bàn làm việc, tặng bạn, hoặc thay con bị mất. Mỗi con mang một lời chúc.',boxH='Trong hộp có gì',addBox='Đặt cọc ngay',othH='Các bộ khác của VuVo',side={'a':'Lời chúc'},clicker='Tách ra: phím cơ bên trong',assembled='Tượng hoàn thiện',tabs={}),
 'en':dict(nHome='‹ All games',nPlay='How to play',nFig='Figures',nBox='Boxed set',nBuy='Where to buy',nFaq='FAQ',nTry='Play online',say='Shake the bowl; on a pair, everyone dives in to click. Race six animals to the Temple and hide the one you’re cheering for.',ctaBox='Reserve the set',ctaTry='Play free online',playH='How to play',setH='Setup',endH='How to win',pdfH='Printable rules',pdfP='The same sheet that comes in the box: Vietnamese on one side, English on the other. Print on A4 and fold in three.',pdfB='Download the rules (PDF)',tryH2='Play it now, nothing to install',tryP='2 to 6 players on one screen, or play against the computer. With the shaking and clicking sounds.',figH='Single figures',figP='For your desk, a friend, or to replace a lost one. Each animal carries a blessing.',boxH='What’s in the box',addBox='Reserve now',othH='More from VuVo',side={'a':'Blessing'},clicker='Opened: the key switch inside',assembled='Finished figure',tabs={})},
 've-nha-thoi':{}}
a,b=UI['lac-bau-cua-click']['vi'],UI['lac-bau-cua-click']['en']
UI['ve-nha-thoi']={'vi':{**a,'say':'Chạy đi dê ơi, Sói tới rồi! Lắc, nhảy, click đầu những chú dê bạn vượt qua. Về nhà đầu tiên là Con Cưng.','tryP':'Chơi chung một máy từ 2 đến 6 người, hoặc đấu với máy. Dê nhảy có tiếng, Sói tới cổng là cả bàn hú.','figH':'Mua lẻ từng chú dê','figP':'Sáu chú, sáu tính nết. Chọn chú giống bạn nhất, hoặc giống đứa bạn thân nhất.','side':{'a':'Hội Dê Nhà Mình'}},
 'en':{**b,'say':'Run, goats, the Wolf is coming! Roll, hop, and click every goat you pass. First one home is Mom’s Favorite.','tryP':'2 to 6 players on one screen, or play against the computer. The goats hop, and if the Wolf arrives, everyone howls.','figH':'Single goats','figP':'Six goats, six tempers. Pick the one most like you, or most like your best friend.','side':{'a':'The Goat Gang'}}}
def page(pid,title,desc,img,scene,clips,film_cls,vn,pdf,tryurl,others,data):
    c=' vnp' if vn else ''
    return head(title,desc,img,pid)+f'''<link rel="stylesheet" href="css/home.css?v=20261208b">
<link rel="stylesheet" href="css/fest.css?v={V}">
<script>window.PAGE='{pid}';window.PAGE_DATA='data/{data}.json?v={V}';window.PAGE_UI={json.dumps(UI[pid],ensure_ascii=False)};window.CLIPS={json.dumps(clips,ensure_ascii=False)}</script>
</head>
<body class="fest">
<header class="nav" id="top"><a class="brand" href="index.html" aria-label="VuVo Studio"><img src="assets/media/logo_cream.png" alt="VuVo Studio"></a>
<nav class="links scroll"><a href="index.html" data-i="nHome">‹ Tất cả bộ game</a><a href="#play" data-i="nPlay">Cách chơi</a><a href="{tryurl}" data-i="nTry">Chơi thử</a><a href="#figures" data-i="nFig">Tượng lẻ</a><a href="#box" data-i="nBox">Bộ hộp</a><a href="#buy" data-i="nBuy">Mua ở đâu</a><a href="#faq" data-i="nFaq">Hỏi đáp</a></nav>{TOOLS}</header>
<main>
{scene}
<section class="pg{c}" id="story"><div class="wrap stry"><div><h2 id="sH">Câu chuyện</h2><div id="sStory"></div></div>
<div class="clips"><figure class="film"><video id="vid" controls playsinline preload="none"></video></figure><div class="tabv" id="clipT"></div></div></div></section>
<section class="pg rules{c}" id="play"><div class="wrap"><h2 data-i="playH">Cách chơi</h2><p class="goal" id="goal"></p>
<ol class="stp" id="stp"></ol>
<div class="who"><h3 id="tabH"></h3><ul id="tab"></ul></div>
<div class="try3"><div class="tray" id="tray"></div><div><h3 id="tryH"></h3><p id="tryT" aria-live="polite"></p><button type="button" class="btn gold" id="tryB"></button></div></div>
<div class="half"><div><h3 data-i="setH">Chuẩn bị</h3><ol id="setup"></ol></div><div><h3 data-i="endH">Thắng thế nào</h3><div id="ends"></div><div id="tips"></div></div></div>
{pdf}</div></section>
<section class="pg{c}" id="cards"><div class="wrap"><h2 id="cdH"></h2><p class="big" id="cdP"></p><div class="deal" id="cd"></div></div></section>
{'<div class="pathw" aria-hidden="true"><img class="run" src="choi-ve-nha-thoi/do.webp" alt=""><div class="path"></div></div>' if vn else ''}
<section class="playband{' vn2' if vn else ''}" id="try"><h2 data-i="tryH2">Chơi thử ngay</h2><p data-i="tryP"></p><a class="btn pap" href="{tryurl}" data-i="ctaTry">Chơi thử miễn phí</a></section>
<section class="pg{c}" id="figures"><div class="wrap"><h2 data-i="figH">Mua lẻ</h2><p class="big" data-i="figP"></p><div class="hfigs" id="grid"></div><p class="fine" id="priceNote" style="margin-top:16px"></p></div></section>
<section class="pg{c}" id="box"><div class="wrap two"><div class="gal"><div class="slides" id="slides" tabindex="0" aria-label="Ảnh bộ hộp"></div><div class="gnav"><button class="rb" id="gPrev" aria-label="Ảnh trước">‹</button><span id="gDots"></span><button class="rb" id="gNext" aria-label="Ảnh sau">›</button></div></div>
<div><h2 data-i="boxH">Trong hộp có gì</h2><span id="bName" hidden></span><span class="mat2" id="bMat"></span><ul class="inbox" id="bList"></ul><div class="buy"><div><div class="price" id="bPrice"></div><div class="ship" id="bShip"></div><div class="dep" id="bDep"></div></div><button class="btn gold" id="bAdd" data-i="addBox">Đặt cọc ngay</button></div><p class="fine" id="depNote" style="margin-top:12px"></p></div></div></section>
<section class="pg{c}" id="faq"><div class="wrap"><h2 id="fH"></h2><div id="fList" style="max-width:860px"></div><h3 data-i="othH" style="margin-top:56px;font-size:32px">Các bộ khác</h3><div class="oth" style="margin-top:14px">{''.join(f'<a href="{u}"><img src="{i}" alt="" loading="lazy">{n}</a>' for u,i,n in others)}</div></div></section>
{BUY}
</main>
<footer class="foot"><div class="wrap"><img src="assets/media/logo_cream.png" alt="VuVo Studio" width="150"><p data-i="credit">Thiết kế và sản xuất bởi VuVo Studio · Tượng in 3D FDM tại Việt Nam</p><p id="contact" class="fine"></p></div></footer>
{SND}
{ZOOM}
{OVER}
{JS}
</body>
</html>
'''
CTA=lambda t:f'<div class="acts2"><span class="price2 boxP"></span><a class="btn lac" href="#box" data-i="ctaBox">Đặt cọc bộ hộp</a><a class="btn pap" href="{t}" data-i="ctaTry">Chơi thử miễn phí</a></div>'
O1=('o-an-quan-ma.html','assets/media/poster_sm.webp','Ô Ăn Quan Ma'); O2=('dai-chien-lanh-tho.html','assets/dclt/box.webp','Đại Chiến Lãnh Thổ'); L_=('lac-bau-cua-click.html','assets/lbcc/box_front.webp','Lắc Bầu Cua Click!'); N_=('ve-nha-thoi.html','choi-ve-nha-thoi/lid.webp','Về Nhà Thôi!')
W=lambda f,s: open(f,'w').write(s)
W('lac-bau-cua-click.html',page('lac-bau-cua-click','Lắc Bầu Cua Click! Boardgame đua thú | VuVo Studio','Boardgame đua thú mô phỏng trò bầu cua dân gian: 6 tượng clicker in 3D, 2–6 người, từ 6 tuổi, 10–15 phút. Xem luật, video và chơi thử miễn phí.','assets/lbcc/box_front.webp',
 f'<section class="scene lb"><div class="in"><h1><img src="assets/lbcc/title.webp" alt="Lắc Bầu Cua Click!" style="width:min(100%,560px);height:auto;filter:drop-shadow(0 12px 22px rgba(40,10,30,.5))" width="900" height="450"></h1><p class="say" data-i="say"></p><ul class="mt" id="fMeta"></ul>{CTA("choi-lac-bau-cua/")}</div>{figs(["bau","cua","tom","ca","ga","nai"])}</section>',
 [dict(id='tvc',vi='Video 60 giây',en='60-second video',src='assets/lbcc/video/tvc.mp4',tall='assets/lbcc/video/tvc_doc.mp4'),dict(id='cach',vi='Chỉ xem cách chơi (28 giây)',en='Just the rules (28 s)',src='assets/lbcc/video/cach_choi.mp4')],'',False,
 '<div class="pdf"><div><h3 data-i="pdfH" style="font-size:32px">Tờ luật in được</h3><p data-i="pdfP"></p><a class="btn lac" href="assets/docs/Lac_Bau_Cua_Click_Luat_choi_VI_EN.pdf" target="_blank" rel="noopener" data-i="pdfB">Tải luật chơi (PDF)</a></div><a href="assets/docs/Lac_Bau_Cua_Click_Luat_choi_VI_EN.pdf" target="_blank" rel="noopener"><img id="luat" src="assets/lbcc/luat_vi.webp" alt="Tờ luật chơi Lắc Bầu Cua Click!" width="1100" height="777" loading="lazy"></a></div>','choi-lac-bau-cua/',[N_,O1,O2],'lbcc'))
W('ve-nha-thoi.html',page('ve-nha-thoi','Về Nhà Thôi! Boardgame đua dê | VuVo Studio','Boardgame đua dê clicker in 3D: lắc, nhảy, click, về nhà trước khi Sói tới. 2–6 người, từ 6 tuổi, khoảng 5 phút một ván. Xem luật và chơi thử miễn phí.','choi-ve-nha-thoi/lid.webp',
 f'<section class="scene vn"><div class="in"><div><h1 class="vtitle">Về Nhà Thôi!</h1><p class="say" data-i="say"></p><ul class="mt" id="fMeta"></ul>{CTA("choi-ve-nha-thoi/")}</div><a class="boxart" href="#box"><img src="choi-ve-nha-thoi/lid.webp" alt="Hộp Về Nhà Thôi!" width="1300" height="784"></a></div>{figs(["la","do","bong","lam","mun","vang","soi"],("bong","mun"))}<div class="path" aria-hidden="true"></div></section>',
 [dict(id='choi',vi='Xem một ván chạy thử',en='Watch a sample round',src='assets/vnt/video/van_choi.mp4')],'',True,'','choi-ve-nha-thoi/',[L_,O1,O2],'vnt'))
# ---- store front: keep the shop sections from the current index, replace the top
s=open('index.html').read(); body=s[s.index('<section class="band pat" id="games">'):s.index('</main>')] if 'id="games"' in s else ''
body=body.replace('assets/bct/x_ga.webp','assets/lbcc/x_cua.webp').replace('assets/bct/fig_ga.webp','assets/lbcc/fig_cua.webp')
body=re.sub(r'<button type="button" data-zoom="assets/bct/parts.webp".*?</button>','',body)
li=lambda im,k:f'<li><img src="{im}" alt="" loading="lazy"><span><b data-i="{k}"></b><br><span data-i="{k}t"></span></span></li>'
top=f'''<section class="scene lb"><div class="in"><h1 data-i="hH">Bấm là tách, chơi là cười.</h1><p class="say" data-i="hP"></p><div class="acts2"><a class="btn lac" href="#moi" data-i="ctaNew">Xem hai bộ mới</a><a class="btn pap" href="#figures" data-i="ctaFig">Mua tượng lẻ</a></div></div>{figs(["bau","do","cua","la","ga","lam","nai","soi"],("ga","nai","la"))}</section>
<ul class="trust">
    <li><b data-i="t1">Phím cơ thật</b><span data-i="t1t"></span></li><li><b data-i="t2">In 3D tại Hà Nội</b><span data-i="t2t"></span></li><li><b data-i="t3">Song ngữ Việt–Anh</b><span data-i="t3t"></span></li><li><b data-i="t4">Cọc 30%, ship COD</b><span data-i="t4t"></span></li>
</ul>
<section class="spread s1" id="moi"><div class="g2"><div class="clips"><figure class="film"><video id="vid" controls playsinline preload="none"></video></figure><div class="tabv" id="clipT"></div></div>
<div><h2><img class="ttl" src="assets/lbcc/title.webp" alt="Lắc Bầu Cua Click!" width="900" height="450"></h2><p data-i="lbP"></p><ul class="mini3">{li("assets/lbcc/d_ga.webp","lb1")}{li("assets/lbcc/fig_cua.webp","lb2")}{li("assets/lbcc/radoi.webp","lb3")}</ul>
<div class="pay2"><span class="p" data-price="lbc-box"></span><button class="btn lac" data-addbox="lbc-box" data-i="gBuy">Đặt cọc</button><a class="btn pap" href="lac-bau-cua-click.html" data-i="more">Luật và video</a><a class="btn pap" href="choi-lac-bau-cua/" data-i="tryNow">Chơi thử</a></div></div></div></section>
<section class="spread s2" id="de"><div class="g2"><div><h2 class="vtitle">Về Nhà Thôi!</h2><p data-i="vnP"></p><ul class="mini3">{li("choi-ve-nha-thoi/shake.webp","vn1")}{li("choi-ve-nha-thoi/hop.webp","vn2")}{li("choi-ve-nha-thoi/click.webp","vn3")}</ul>
<div class="pay2"><span class="p" data-price="vnt-box"></span><button class="btn lac" data-addbox="vnt-box" data-i="gBuy">Đặt cọc</button><a class="btn pap" href="ve-nha-thoi.html" data-i="more">Luật và video</a><a class="btn pap" href="choi-ve-nha-thoi/" data-i="tryNow">Chơi thử</a></div></div>
<a class="boxart" href="ve-nha-thoi.html"><img src="choi-ve-nha-thoi/lid.webp" alt="Hộp Về Nhà Thôi!" width="1300" height="784" loading="lazy"></a></div>{figs(["do","la","lam","bong","mun","vang","soi"],("bong","la"))}<div class="path" aria-hidden="true"></div></section>
'''
foot=s[s.index('<footer class="foot">'):s.index('</footer>')+9].replace('bau-cua-tach.html">Bầu Cua Tách!</a>','lac-bau-cua-click.html">Lắc Bầu Cua Click!</a> · <a href="ve-nha-thoi.html">Về Nhà Thôi!</a>')
OLD="<script>(function(){var h=location.hash.slice(1);if(['story','real','play','guide','try','box','legends'].indexOf(h)>-1)location.replace('o-an-quan-ma.html#'+h)})()</script>\n"
CL=[dict(id='tvc',vi='Lắc Bầu Cua Click!',en='Lắc Bầu Cua Click!',src='assets/lbcc/video/tvc.mp4',tall='assets/lbcc/video/tvc_doc.mp4'),dict(id='cach',vi='Cách chơi 28 giây',en='Rules in 28 s',src='assets/lbcc/video/cach_choi.mp4')]
W('index.html',head('VuVo Studio | Boardgame dân gian Việt in 3D, bấm là tách','Lắc Bầu Cua Click!, Về Nhà Thôi!, Ô Ăn Quan Ma, Đại Chiến Lãnh Thổ: boardgame dân gian Việt in 3D tại Hà Nội, tượng clicker phím cơ. Chơi thử miễn phí trên trình duyệt.','assets/lbcc/box_front.webp','home',OLD)+f'''<link rel="stylesheet" href="css/home.css?v=20261208b">
<link rel="stylesheet" href="css/decor.css?v=20261211a">
<link rel="stylesheet" href="css/fest.css?v={V}">
<link rel="preload" as="image" href="assets/lbcc/bg_front.webp" fetchpriority="high">
<script>window.PAGE='home';window.CLIPS={json.dumps(CL,ensure_ascii=False)}</script>
</head>
<body class="home">
<header class="nav" id="top"><a class="brand" href="index.html" aria-label="VuVo Studio"><img src="assets/media/logo_cream.png" alt="VuVo Studio"></a>
<nav class="links scroll"><a href="lac-bau-cua-click.html">Lắc Bầu Cua Click!</a><a href="ve-nha-thoi.html">Về Nhà Thôi!</a><a href="o-an-quan-ma.html">Ô Ăn Quan Ma</a><a href="dai-chien-lanh-tho.html">Đại Chiến Lãnh Thổ</a><a href="#figures" data-i="nFig">Tượng lẻ</a><a href="#buy" data-i="nBuy">Mua ở đâu</a><a href="#faq" data-i="nFaq">Hỏi đáp</a></nav>{TOOLS}</header>
<main>
{top}{body}</main>
{foot}
{SND}
{OVER}
{JS}
<script src="js/decor.js?v={V}"></script>
</body>
</html>
''')
