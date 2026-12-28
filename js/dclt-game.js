/* Đại Chiến Lãnh Thổ · Pixel Territory Wars — web trial (Recruit rules). VuVo Studio. */
(() => {
const D = window.DCLT, SQ = D.sq, N = SQ.length;
const $ = s => document.querySelector(s);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
let L = store.get('vv_lang', 'vi');
const A = 'assets/dclt/game/';
const RULE = { hq: 15, mine: 10, atk: 3, barToll: 2, maxBar: 2, maxLand: 8, stock: 12, start: [63, 62, 61, 60] };
const EL = 'assets/dclt/el/';
const IMG = (n, c = 'ei') => `<img class="${c}" src="${EL}${n}.webp" alt="">`;
const ICON = { base: '🏰', hosp: '⛺', air: '✈️', mine: IMG('coin', 'ic2'), TT: '📦', NV: IMG('medal', 'ic2') };

const T = {
  vi: { back: '‹ Đại Chiến Lãnh Thổ', h: 'Chơi thử', intro: 'Người chơi chỉ huy 1 phe, đấu với 1–3 tướng máy theo luật Lính mới. Mua đất, cắm cờ, xây doanh trại, bấm tướng “CLICK!” để chiếm đất. Hết vòng cuối, nhiều SAO nhất thắng!',
    pick: 'Người chơi chọn phe', bots: 'Số tướng máy', lvl: 'Độ khó', easy: 'Lính mới (dễ)', hard: 'Khó', len: 'Độ dài', short: 'Ván nhanh · 8 vòng', full: 'Đủ luật · 12 vòng', start: 'VÀO TRẬN!',
    credit: 'Thiết kế và sản xuất bởi VuVo Studio', buy: 'Xem bộ hộp (tạm dừng order đến 01/2027)',
    how: ['<b>Đổ xúc xắc</b> (phím Space) và đi. Hoặc dùng <b>máy bay</b>: chọn đi 1–9 ô.', '<b>Đất trống:</b> mua và cắm cờ. Đất đầu tiên có thêm <b>xe tăng</b> giữ đất (+2 phòng thủ).', '<b>Đất đối thủ:</b> trả phí, hoặc trả 3 xu, bấm <b>CLICK!</b> để thách đấu. <b>Pháo</b> +2 cho người thách đấu; xe tăng +2 và mỗi doanh trại +1 cho chủ đất.', 'Qua <b>CĂN CỨ</b>: +15 xu, dựng lại vũ khí, xây doanh trại. <b>MỎ VÀNG</b> +10 xu. <b>SÂN BAY</b> dựng lại máy bay.', '<b>SAO</b> = sao đất + 1/doanh trại + 2/huy chương + 1 cho mỗi 20 xu.'],
    round: 'Vòng', of: '/', you: 'NGƯỜI CHƠI', coins: 'xu', stars: 'sao',
    yourTurn: 'Lượt của người chơi! Đổ xúc xắc hay dùng máy bay?', roll: '🎲 Đổ xúc xắc', plane: '✈ Máy bay', planeAsk: 'Máy bay cất cánh! Chọn số ô muốn đi:', cancel: 'Thôi',
    buyQ: (n, p) => `<b>${n}</b> còn trống. Mua với giá <b>${p} xu</b>?`, buyB: p => `Mua · ${p} xu`, skip: 'Bỏ qua', noMoney: 'Không đủ xu để mua.', full8: 'Người chơi đã cắm hết 8 cờ.',
    ownQ: (n, c) => `Đất của mình: <b>${n}</b>. Xây doanh trại giá <b>${c} xu</b>? (+1 sao, phí +2, thủ +1)`, buildB: c => `Xây · ${c} xu`,
    rivalQ: (n, o, t) => `<b>${n}</b> là đất của <b>${o}</b>. Phí: <b>${t} xu</b>. Trả phí hay THÁCH ĐẤU (3 xu)?`, pay: t => `Trả phí · ${t} xu`, chal: 'THÁCH ĐẤU · 3 xu',
    protQ: (n, o, t) => `<b>${n}</b> vừa bị <b>${o}</b> chiếm, cờ đang nằm (được bảo vệ). Trả phí ${t} xu.`, ok: 'OK',
    pressT: 'Cầm tướng lên và bấm: CLICK!', tach: 'CLICK!', cannonQ: 'Bắn pháo trước khi đổ? (+2)', fire: '💥 Bắn pháo! +2', noFire: 'Không dùng pháo',
    duelH: 'THÁCH ĐẤU!', atk: 'Thách đấu', def: 'Chủ đất', rollD: '🎲 Đổ xúc xắc!', won: 'CHIẾM ĐẤT!', held: 'THỦ VỮNG!', tie: 'Hoà là chủ đất giữ đất.',
    capT: (a, n, o, c) => `${a} chiếm <b>${n}</b> của ${o}, đền bù ${c} xu.`, failT: (a, n, t) => `${a} thua trận ở <b>${n}</b>, trả phí ${t} xu.`,
    paid: (a, t, o) => `${a} trả ${t} xu phí cho ${o}.`, bought: (a, n, p) => `${a} mua <b>${n}</b> (${p} xu).`, built: (a, n) => `${a} xây doanh trại ở <b>${n}</b>.`,
    passHQ: a => `${a} qua CĂN CỨ: +15 xu, dựng lại vũ khí.`, hqBuild: 'Căn cứ: chọn 1 lãnh thổ để xây doanh trại', hqBuildFree: 'Căn cứ: đặt doanh trại trong tay (miễn phí) lên 1 lãnh thổ', hqTank: 'Đặt xe tăng lên 1 lãnh thổ của mình', hqMoveTank: 'Dời xe tăng sang lãnh thổ khác?', keep: 'Giữ nguyên',
    tankP: (a, n) => `${a} đặt xe tăng ở <b>${n}</b>.`, mineT: a => `${a} đào được 10 xu ở MỎ VÀNG!`, airT: a => `${a} dựng lại máy bay ở SÂN BAY.`, restT: a => `${a} nghỉ ở TRẠM NGHỈ.`,
    TT: 'TIẾP TẾ', NV: 'NHIỆM VỤ', medal: 'Đúng rồi! Giữ thẻ: HUY CHƯƠNG +2 sao!', noMedal: 'Chưa đúng: nhận 5 xu.', medalT: a => `${a} nhận HUY CHƯƠNG!`,
    plDice: (a, n) => `${a} đổ được ${n}.`, plPlane: (a, n) => `${a} dùng máy bay, bay ${n} ô!`, botThink: a => `${a} đang tính...`,
    end: 'HẾT TRẬN!', winYou: 'NGƯỜI CHƠI THẮNG! 🏆', winBot: a => `${a} thắng!`, again: 'Chơi lại', buyBox: 'Xem bộ hộp (tạm dừng order đến 01/2027)', see: 'Xem bộ game',
    sc: ['Phe', 'Đất', 'Trại', 'Huy chương', 'Xu', 'SAO'], tip: 'Mẹo', freeBuild: 'Chọn đất để xây doanh trại miễn phí',
    relief: 'Cứu trợ: phe ít cờ nhất nhận 10 xu.', wind: 'Gió thuận! Đi tiếp 2 ô.', ready: 'Pháo và máy bay đã sẵn sàng!',
    first: 'Mẹo: đất đầu tiên của người chơi có xe tăng giữ, nên mua đất 2–3 sao nếu đủ xu.', sqInfo: (n, p, t, s, b) => `<b>${n}</b> · giá ${p} · xây ${b} · phí ${t} (+2/trại) · ${s}★`,
    nobody: 'chưa ai', owner: 'chủ', order: 'Thứ tự đi', bank: 'ngân hàng' },
  en: { back: '‹ Pixel Territory Wars', h: 'Play online', intro: 'Command one army against 1–3 computer generals on Recruit rules. Buy land, plant flags, build barracks and press your general, “CLICK!”, to capture land. After the last round, the most STARS wins!',
    pick: 'Pick your army', bots: 'Computer generals', lvl: 'Difficulty', easy: 'Recruit (easy)', hard: 'Hard', len: 'Length', short: 'Quick game · 8 rounds', full: 'Full rules · 12 rounds', start: 'TO BATTLE!',
    credit: 'Designed and made by VuVo Studio', buy: 'See the boxed set (orders paused until Jan 2027)',
    how: ['<b>Roll the die</b> (Space key) and move. Or use your <b>plane</b>: move 1–9 spaces.', '<b>Empty land:</b> buy it and plant a flag. Your first land also gets your <b>tank</b> (+2 defence).', '<b>Rival land:</b> pay the toll, or pay 3 coins and press <b>CLICK!</b> to challenge. <b>Cannon</b> +2 for you; tank +2 and +1 per barracks for the owner.', 'Pass <b>HQ</b>: +15 coins, ready weapons, build barracks. <b>GOLD MINE</b> +10. <b>AIRFIELD</b> readies your plane.', '<b>STARS</b> = land stars + 1/barracks + 2/medal + 1 per 20 coins.'],
    round: 'Round', of: '/', you: 'YOU', coins: 'coins', stars: 'stars',
    yourTurn: 'Your turn! Roll the die or take the plane?', roll: '🎲 Roll', plane: '✈ Plane', planeAsk: 'Plane takes off! Pick how many spaces:', cancel: 'Back',
    buyQ: (n, p) => `<b>${n}</b> is free. Buy it for <b>${p} coins</b>?`, buyB: p => `Buy · ${p}`, skip: 'Skip', noMoney: 'Not enough coins.', full8: 'All 8 of your flags are planted.',
    ownQ: (n, c) => `Your land: <b>${n}</b>. Build barracks for <b>${c} coins</b>? (+1 star, toll +2, defence +1)`, buildB: c => `Build · ${c}`,
    rivalQ: (n, o, t) => `<b>${n}</b> belongs to <b>${o}</b>. Toll: <b>${t} coins</b>. Pay, or CHALLENGE (3 coins)?`, pay: t => `Pay toll · ${t}`, chal: 'CHALLENGE · 3',
    protQ: (n, o, t) => `<b>${n}</b> was just captured by <b>${o}</b>; its flag is lying (protected). Pay the ${t} toll.`, ok: 'OK',
    pressT: 'Pick up your general and press: CLICK!', tach: 'CLICK!', cannonQ: 'Fire the cannon before rolling? (+2)', fire: '💥 Fire! +2', noFire: 'No cannon',
    duelH: 'CHALLENGE!', atk: 'Challenger', def: 'Owner', rollD: '🎲 Roll!', won: 'LAND CAPTURED!', held: 'HELD THE LINE!', tie: 'A tie: the owner keeps the land.',
    capT: (a, n, o, c) => `${a} captures <b>${n}</b> from ${o}, paying ${c} compensation.`, failT: (a, n, t) => `${a} loses the battle at <b>${n}</b> and pays the ${t} toll.`,
    paid: (a, t, o) => `${a} pays ${t} coins toll to ${o}.`, bought: (a, n, p) => `${a} buys <b>${n}</b> (${p}).`, built: (a, n) => `${a} builds barracks on <b>${n}</b>.`,
    passHQ: a => `${a} passes HQ: +15 coins, weapons ready.`, hqBuild: 'HQ: pick a territory to build barracks', hqBuildFree: 'HQ: place a barracks from your hand (free) on a territory', hqTank: 'Place your tank on one of your territories', hqMoveTank: 'Move your tank to another territory?', keep: 'Keep it',
    tankP: (a, n) => `${a} parks the tank on <b>${n}</b>.`, mineT: a => `${a} digs 10 coins at the GOLD MINE!`, airT: a => `${a} readies the plane at the AIRFIELD.`, restT: a => `${a} rests at the REST CAMP.`,
    TT: 'SUPPLY', NV: 'MISSION', medal: 'True! Keep it: a MEDAL, +2 stars!', noMedal: 'Not yet: take 5 coins.', medalT: a => `${a} wins a MEDAL!`,
    plDice: (a, n) => `${a} rolls ${n}.`, plPlane: (a, n) => `${a} takes the plane, ${n} spaces!`, botThink: a => `${a} is thinking...`,
    end: 'BATTLE OVER!', winYou: 'YOU WIN! 🏆', winBot: a => `${a} wins!`, again: 'Play again', buyBox: 'See the boxed set (orders paused until Jan 2027)', see: 'See the game',
    sc: ['Army', 'Lands', 'Barracks', 'Medals', 'Coins', 'STARS'], tip: 'Tip', freeBuild: 'Pick a land for a free barracks',
    relief: 'Relief: the army with the fewest flags gets 10 coins.', wind: 'Tailwind! Move 2 more spaces.', ready: 'Cannon and plane are ready!',
    first: 'Tip: your first land gets the tank, so a 2–3 star land is a great first buy.', sqInfo: (n, p, t, s, b) => `<b>${n}</b> · price ${p} · build ${b} · toll ${t} (+2/barracks) · ${s}★`,
    nobody: 'nobody', owner: 'owner', order: 'Turn order', bank: 'the bank' }
};
const t = k => T[L][k];
const nm = s => s[L] || s.vi;

/* ---------- sound (WebAudio synth) ---------- */
let AC = null, SND = store.get('dclt_snd', true);
function ac() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)() } catch { } return AC }
function tone(f, d, type = 'square', v = .08, when = 0, slide = 0) {
  const c = ac(); if (!c || !SND) return; const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
  g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + d + .02)
}
function noise(d, v = .2, when = 0, lp = 2000) {
  const c = ac(); if (!c || !SND) return; const n = c.sampleRate * d, b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = lp; g.gain.value = v;
  s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + when)
}
const sfx = {
  click() { noise(.03, .5, 0, 6000); tone(2400, .03, 'square', .06); noise(.02, .35, .07, 5000); tone(1800, .02, 'square', .04, .07) },
  step() { tone(520, .05, 'square', .035) }, coin() { tone(988, .07, 'square', .05); tone(1319, .18, 'square', .05, .07) },
  pay() { tone(440, .08, 'square', .045); tone(330, .14, 'square', .045, .08) },
  dice() { for (let i = 0; i < 6; i++) noise(.03, .18, i * .06, 3000) }, boom() { noise(.6, .6, 0, 700); tone(110, .5, 'sawtooth', .12, 0, 40) },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'square', .06, i * .12)) }, lose() { [392, 330, 262].forEach((f, i) => tone(f, .22, 'triangle', .08, i * .14)) },
  card() { tone(700, .06, 'triangle', .06); tone(1050, .1, 'triangle', .06, .06) }, plane() { tone(300, .7, 'sawtooth', .04, 0, 900) },
  fanfare() { [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, .16, 'square', .06, i * .13)) }
};

/* ---------- board layout: ring index -> grid cell (9 x 7), HQ bottom-right, clockwise ---------- */
function cell(i) {
  if (i === 0) return [9, 7]; if (i <= 7) return [9 - i, 7]; if (i === 8) return [1, 7];
  if (i <= 13) return [1, 7 - (i - 8)]; if (i === 14) return [1, 1]; if (i <= 21) return [1 + (i - 14), 1];
  if (i === 22) return [9, 1]; return [9, 1 + (i - 22)];
}

/* ---------- state ---------- */
let G = null, busy = false;
const SPEED = /fast/.test(location.search) ? .02 : 1;
const wait = ms => new Promise(r => setTimeout(r, ms * SPEED));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
const deck = spec => shuffle(spec.flatMap((c, i) => Array(c.n).fill(i)));
const d6 = () => 1 + (Math.random() * 6 | 0);

function newGame(army, nBots, lvl, rounds) {
  const others = shuffle([0, 1, 2, 3].filter(a => a !== army)).slice(0, nBots);
  const order = shuffle([army, ...others]);
  G = { round: 1, rounds, lvl, turn: 0, owner: {}, bld: {}, prot: {}, stock: RULE.stock, TT: deck(D.supply), NV: deck(D.missions), tips: {},
    P: order.map((a, k) => ({ a, bot: a !== army, name: nm(D.armies[a]), money: RULE.start[k], pos: 0, plane: true, cannon: true, tank: null, tankHand: true, hand: 0, medals: 0 })) };
}
const me = () => G.P.find(p => !p.bot);
const lands = p => Object.keys(G.owner).map(Number).filter(q => G.owner[q] === p);
const ownerP = q => G.owner[q] === undefined ? null : G.owner[q];
const toll = q => SQ[q].toll + RULE.barToll * (G.bld[q] || 0);
const pairOf = (p, g) => SQ.every((s, q) => s.k !== 'land' || s.g !== g || G.owner[q] === p);
function stars(p) {
  const P = G.P[p], L_ = lands(p), bar = L_.reduce((s, q) => s + (G.bld[q] || 0), 0);
  return { lands: L_.length, land: L_.reduce((s, q) => s + SQ[q].stars, 0), bar, medals: P.medals, coins: P.money, total: L_.reduce((s, q) => s + SQ[q].stars, 0) + bar + 2 * P.medals + Math.floor(P.money / 20) }
}
function mission(key, p) {
  const L_ = lands(p), P = G.P[p];
  return { lands4: L_.length >= 4, pair: [0, 1, 2, 3, 4, 5, 6, 7].some(g => pairOf(p, g)), bar2: L_.reduce((s, q) => s + (G.bld[q] || 0), 0) >= 2,
    tank23: P.tank !== null && SQ[P.tank].stars >= 2, coins40: P.money >= 40, star3: L_.some(q => SQ[q].stars === 3),
    rows3: new Set(L_.map(q => SQ[q].row)).size >= 3, bar3star: L_.some(q => SQ[q].stars === 3 && (G.bld[q] || 0) > 0) }[key]
}

/* ---------- render ---------- */
function sqName(q) { const s = SQ[q]; return s.k === 'land' || s.vi ? nm(s) : t(s.k) }
function renderBoard() {
  const b = $('#board'); if (!b.children.length) {
    b.innerHTML = SQ.map((s, i) => { const [c, r] = cell(i); return `<div class="sq ${s.k === 'land' ? 'land' : (s.k === 'TT' || s.k === 'NV') ? 'card ' + s.k : 'corner ' + s.k}" data-q="${i}" style="grid-column:${c};grid-row:${r}"></div>` }).join('');
  }
  SQ.forEach((s, q) => {
    const el = b.children[q], o = ownerP(q); let h = '';
    if (s.k === 'land') {
      h = `<div class="art" style="background-image:url(${A}${s.art})"></div><span class="stars">${'★'.repeat(s.stars)}</span><div class="nm">${nm(s)}</div><div class="pr"><span>${IMG('coin')}${s.price}</span><span>⚔${toll(q)}</span></div>`;
      if (o !== null) h += `<img class="flag${G.prot[q] !== undefined ? ' lying' : ''}" src="${A}fla_${G.P[o].a}.webp" alt="">`;
      if (G.bld[q]) h += `<div class="bars">${'<img src="' + A + 'bar.webp" alt="">'.repeat(G.bld[q])}</div>`;
      const tk = G.P.findIndex(p => p.tank === q); if (tk > -1) h += `<img class="tank" src="${A}tan_${G.P[tk].a}.webp" alt="">`;
    } else h = `<div class="ic">${ICON[s.k]}</div><div class="lb">${sqName(q)}</div>`;
    const here = G.P.map((p, i) => [p, i]).filter(([p]) => p.pos === q);
    if (here.length) h += `<div class="toks">${here.map(([p, i]) => `<img src="${A}gen_${p.a}.webp" data-p="${i}" alt="">`).join('')}</div>`;
    el.innerHTML = h; el.className = el.className.replace(/ own\d/g, '') + (o !== null ? ' own' + G.P[o].a : '');
  });
}
function renderPlayers() {
  $('#players').innerHTML = G.P.map((p, i) => { const s = stars(i); return `<div class="pc c${p.a}${i === G.turn ? ' on' : ''}" id="pc${i}">
    ${p.bot ? '' : `<span class="you">${t('you')}</span>`}<img class="g" src="${A}gen_${p.a}.webp" alt=""><b>${p.name}</b>
    <div class="nums"><span>${IMG('coin')} ${p.money}</span><span>${IMG('star')} ${s.total}</span><span>🚩 ${s.lands}/8</span>${p.medals ? `<span>${IMG('medal')}${p.medals}</span>` : ''}</div>
    <div class="w"><img src="${A}tan_${p.a}.webp" class="${p.tank === null ? 'used' : ''}" alt="tank"><img src="${A}pla_${p.a}.webp" class="${p.plane ? '' : 'used'}" alt="plane"><img src="${A}can_${p.a}.webp" class="${p.cannon ? '' : 'used'}" alt="cannon"></div></div>` }).join('');
  $('#round').textContent = `${t('round')} ${Math.min(G.round, G.rounds)}${t('of')}${G.rounds}`;
}
function render() { renderBoard(); renderPlayers() }
function msg(h) { $('#msg').innerHTML = h }
function log(h) { const li = document.createElement('li'); li.innerHTML = h; $('#log').prepend(li); while ($('#log').children.length > 60) $('#log').lastChild.remove() }
function dieFace(el, n) { const on = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n] || []; el.innerHTML = Array.from({ length: 9 }, (_, i) => `<i class="${on.includes(i) ? 'on' : ''}"></i>`).join('') }
async function rollDie(el) { sfx.dice(); el.classList.add('roll'); for (let i = 0; i < 8; i++) { dieFace(el, d6()); await wait(60) } el.classList.remove('roll'); const n = d6(); dieFace(el, n); return n }

/* ---------- fx ---------- */
function burst(text, red) { const d = document.createElement('div'); d.className = 'burst' + (red ? ' red' : ''); d.innerHTML = `<span>${text}</span>`; $('#fx').append(d); setTimeout(() => d.remove(), 950) }
function boom() { const d = document.createElement('img'); d.className = 'boom'; d.src = EL + 'explosion.webp'; $('#fx').append(d); setTimeout(() => d.remove(), 1100) }
function floatAt(i, v) { const c = $('#pc' + i); if (!c) return; const r = c.getBoundingClientRect(), d = document.createElement('div'); d.className = 'float ' + (v > 0 ? 'p' : 'm'); d.textContent = (v > 0 ? '+' : '') + v; d.style.left = r.left + r.width * .55 + 'px'; d.style.top = r.top + 'px'; $('#fx').append(d); setTimeout(() => d.remove(), 1250) }
function shake() { const s = $('.stage'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake') }
function confetti() { const cs = ['#e2372b', '#2a6fdb', '#f5c400', '#1f9d55', '#fff']; for (let i = 0; i < 90; i++) { const d = document.createElement('div'); d.className = 'conf'; d.style.left = Math.random() * 100 + 'vw'; d.style.background = cs[i % 5]; d.style.animationDuration = 1.8 + Math.random() * 2 + 's'; d.style.animationDelay = Math.random() * .8 + 's'; $('#fx').append(d); setTimeout(() => d.remove(), 5000) } }
function money(i, v) { if (!v) return; G.P[i].money = Math.max(0, G.P[i].money + v); floatAt(i, v); v > 0 ? sfx.coin() : sfx.pay(); renderPlayers() }
function transfer(from, to, amt) { amt = Math.min(amt, G.P[from].money); if (!amt) return 0; money(from, -amt); if (to !== null) { G.P[to].money += amt; setTimeout(() => floatAt(to, amt), 250) } renderPlayers(); return amt }

/* ---------- human input ---------- */
let resolver = null;
function ask(html, buttons) {   // buttons: [label, value, cls, disabled]
  msg(html); $('#act').innerHTML = buttons.map(([l, v, c, dis], k) => `<button class="btn ${c || ''}" data-k="${k}" ${dis ? 'disabled' : ''}>${l}</button>`).join('');
  return new Promise(r => { resolver = k => { $('#act').innerHTML = ''; resolver = null; r(buttons[k][1]) } })
}
function pickSquare(html, list, skipLabel) {
  msg(html); $('#act').innerHTML = skipLabel ? `<button class="btn" data-skip>${skipLabel}</button>` : '';
  list.forEach(q => $('#board').children[q].classList.add('pick'));
  return new Promise(r => { resolver = q => { document.querySelectorAll('.sq.pick').forEach(e => e.classList.remove('pick')); $('#act').innerHTML = ''; resolver = null; r(q) }; resolver.list = list })
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); ac();
  if (b && b.dataset.l) { L = b.dataset.l; store.set('vv_lang', L); i18n(); if (G) render(); return }
  if (b && b.id === 'snd') { SND = !SND; store.set('dclt_snd', SND); b.textContent = SND ? '🔊' : '🔇'; return }
  if (b && b.dataset.k !== undefined && resolver && !resolver.list) { resolver(+b.dataset.k); return }
  if (b && b.hasAttribute('data-skip') && resolver) { resolver(null); return }
  const sq = e.target.closest('.sq');
  if (sq) { const q = +sq.dataset.q; if (resolver && resolver.list && resolver.list.includes(q)) { resolver(q); return } showInfo(q) }
});
document.addEventListener('keydown', e => {
  if (e.code === 'Space' && resolver && !resolver.list) { const b = $('#act .btn:not([disabled])'); if (b) { e.preventDefault(); b.click() } }
  if (e.code === 'Space' && $('#over:not([hidden]) .btn')) { e.preventDefault(); $('#over .btn').click() }
});
function showInfo(q) {
  const s = SQ[q]; document.querySelectorAll('.sq.hl').forEach(e => e.classList.remove('hl')); $('#board').children[q].classList.add('hl');
  if (s.k !== 'land') { $('#info').innerHTML = `<b>${sqName(q)}</b>`; return }
  const o = ownerP(q); $('#info').innerHTML = t('sqInfo')(nm(s), s.price, toll(q), s.stars, s.build) + ` · ${t('owner')}: ${o === null ? t('nobody') : G.P[o].name}`;
}
function overlay(html) { $('#obox').innerHTML = html; $('#over').hidden = false }
function closeOver() { $('#over').hidden = true }
function overBtn(label) { return new Promise(r => { const b = $('#obox .btn.go2'); b.textContent = label; b.onclick = () => { closeOver(); r() } }) }

/* ---------- bots ---------- */
const smart = () => G.lvl > 0;
function valueAt(i, q, crossHQ) {
  const P = G.P[i], s = SQ[q]; let v = crossHQ ? 10 : 0;
  if (s.k === 'land') { const o = ownerP(q); if (o === null) v += P.money >= s.price + 3 && lands(i).length < 8 ? 6 + 4 * s.stars : 0; else if (o === i) v += 2; else v -= toll(q) }
  else if (s.k === 'mine') v += 10; else if (s.k === 'TT') v += 4; else if (s.k === 'NV') v += 4; else if (s.k === 'air') v += P.plane ? 0 : 3;
  return v
}
function botPlane(i) {
  const P = G.P[i]; if (!P.plane) return 0;
  if (!smart()) return Math.random() < .12 ? 1 + (Math.random() * 9 | 0) : 0;
  let avg = 0; for (let n = 1; n <= 6; n++) avg += valueAt(i, (P.pos + n) % N, P.pos + n >= N) / 6;
  let best = 0, bv = -1e9; for (let n = 1; n <= 9; n++) { const v = valueAt(i, (P.pos + n) % N, P.pos + n >= N); if (v > bv) { bv = v; best = n } }
  return bv > avg + 7 ? best : 0
}
function winChance(i, q, cannon) {
  const o = ownerP(q), db = (G.P[o].tank === q ? 2 : 0) + (G.bld[q] || 0), ab = cannon ? 2 : 0; let w = 0;
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (x + ab > y + db) w++; return w / 36
}
function botChallenge(i, q) {
  const P = G.P[i], s = SQ[q], pw = winChance(i, q, P.cannon), cost = RULE.atk + s.build;
  if (P.money < RULE.atk || lands(i).length >= 8) return false;
  if (!smart()) return Math.random() < .3 && P.money >= cost;
  const gain = s.stars * 5 + toll(q) + (G.bld[q] || 0) * 3;
  return P.money >= cost + 4 && pw > .4 && pw * gain > cost * .9 + (1 - pw) * toll(q) * .5
}
const botBuy = (i, q) => { const P = G.P[i], p = SQ[q].price; return smart() ? P.money >= p + 4 || (P.money >= p && G.round > G.rounds - 3) : P.money >= p && Math.random() < .65 };
const botBuild = (i, q) => smart() ? G.P[i].money >= SQ[q].build + 6 : G.P[i].money >= SQ[q].build && Math.random() < .4;
const bestLand = (i, L_) => L_.sort((a, b) => (SQ[b].stars * 3 + toll(b)) - (SQ[a].stars * 3 + toll(a)))[0];

/* ---------- rules ---------- */
async function moveBy(i, n) {
  const P = G.P[i]; let crossed = false;
  for (let k = 0; k < n; k++) { P.pos = (P.pos + 1) % N; if (P.pos === 0) crossed = true; sfx.step(); renderBoard(); const tk = $(`#board .toks img[data-p="${i}"]`); if (tk) tk.classList.add('hop'); await wait(170) }
  if (crossed) await passHQ(i);
  await landOn(i);
}
async function passHQ(i) {
  const P = G.P[i]; log(t('passHQ')(P.name)); money(i, RULE.hq); P.plane = P.cannon = true; renderPlayers(); await wait(350);
  const mine_ = lands(i); if (!mine_.length) return;
  // tank
  if (P.tankHand) { const q = P.bot ? bestLand(i, [...mine_]) : (mine_.length === 1 ? mine_[0] : await pickSquare(t('hqTank'), mine_)); P.tank = q; P.tankHand = false; log(t('tankP')(P.name, sqName(q))); render() }
  else if (!P.bot && mine_.length > 1) { const others = mine_.filter(q => q !== P.tank); const q = await pickSquare(t('hqMoveTank'), others, t('keep')); if (q !== null) { P.tank = q; log(t('tankP')(P.name, sqName(q))); render() } }
  else if (P.bot && smart()) { const q = bestLand(i, [...mine_]); if (q !== P.tank) { P.tank = q; render() } }
  // barracks
  const can = mine_.filter(q => (G.bld[q] || 0) < RULE.maxBar);
  if (!can.length) return;
  if (P.hand > 0) {
    const q = P.bot ? bestLand(i, [...can]) : await pickSquare(t('hqBuildFree'), can, t('skip'));
    if (q !== null) { P.hand--; G.bld[q] = (G.bld[q] || 0) + 1; log(t('built')(P.name, sqName(q))); render() } return
  }
  if (G.stock <= 0) return;
  const aff = can.filter(q => P.money >= SQ[q].build); if (!aff.length) return;
  let q = null;
  if (P.bot) { const c = bestLand(i, [...aff]); if (botBuild(i, c)) q = c } else q = await pickSquare(t('hqBuild'), aff, t('skip'));
  if (q !== null) await build(i, q);
}
async function build(i, q, free) {
  if (G.stock <= 0 || (G.bld[q] || 0) >= RULE.maxBar) return;
  if (!free) money(i, -SQ[q].build); G.stock--; G.bld[q] = (G.bld[q] || 0) + 1; sfx.click(); log(t('built')(G.P[i].name, sqName(q))); render(); await wait(300)
}
async function landOn(i) {
  const P = G.P[i], q = P.pos, s = SQ[q];
  if (s.k === 'land') return landLand(i, q);
  if (s.k === 'TT' || s.k === 'NV') return drawCard(i, s.k);
  if (s.k === 'mine') { log(t('mineT')(P.name)); msg(t('mineT')(P.name)); money(i, RULE.mine); return wait(600) }
  if (s.k === 'air') { P.plane = true; log(t('airT')(P.name)); msg(t('airT')(P.name)); renderPlayers(); return wait(600) }
  if (s.k === 'hosp') { msg(t('restT')(P.name)); return wait(500) }
}
async function landLand(i, q) {
  const P = G.P[i], s = SQ[q], o = ownerP(q), n = nm(s);
  if (o === null) {
    if (lands(i).length >= RULE.maxLand) { if (!P.bot) { await ask(t('full8'), [[t('ok'), 0, 'y']]) } return }
    let yes;
    if (P.bot) { yes = botBuy(i, q); await wait(450) }
    else { if (!lands(i).length && !G.tips.first) { G.tips.first = 1; log('💡 ' + t('first')) } yes = await ask(t('buyQ')(n, s.price) + (P.money < s.price ? `<br><small>${t('noMoney')}</small>` : ''), [[t('buyB')(s.price), 1, 'y', P.money < s.price], [t('skip'), 0]]) }
    if (yes) {
      const firstLand = !lands(i).length; money(i, -s.price); G.owner[q] = i; sfx.click(); log(t('bought')(P.name, n, s.price));
      if (firstLand && P.tankHand) { P.tank = q; P.tankHand = false; log(t('tankP')(P.name, n)) }
      render(); await wait(400)
    }
    return
  }
  if (o === i) {
    if ((G.bld[q] || 0) >= RULE.maxBar || G.stock <= 0) return;
    let yes; if (P.bot) { yes = botBuild(i, q); await wait(300) }
    else yes = await ask(t('ownQ')(n, s.build), [[t('buildB')(s.build), 1, 'y', P.money < s.build], [t('skip'), 0]]);
    if (yes) await build(i, q); return
  }
  // rival land
  const tl = toll(q), O = G.P[o];
  if (G.prot[q] !== undefined) { if (!P.bot) await ask(t('protQ')(n, O.name, tl), [[t('pay')(tl), 0, 'y']]); const pd = transfer(i, o, tl); log(t('paid')(P.name, pd, O.name)); return }
  let chal;
  if (P.bot) { chal = botChallenge(i, q); msg(t('botThink')(P.name)); await wait(500) }
  else chal = await ask(t('rivalQ')(n, O.name, tl), [[t('pay')(tl), 0], [t('chal'), 1, 'r', P.money < RULE.atk || lands(i).length >= RULE.maxLand]]);
  if (!chal) { const pd = transfer(i, o, tl); log(t('paid')(P.name, pd, O.name)); return wait(300) }
  await battle(i, q);
}
async function battle(i, q) {
  const P = G.P[i], o = ownerP(q), O = G.P[o], s = SQ[q], n = nm(s);
  money(i, -RULE.atk);
  if (!P.bot) { msg(t('pressT')); $('#act').innerHTML = `<button class="tach" id="tachB">${t('tach')}</button>`; await new Promise(r => { $('#tachB').onclick = r; resolver = { list: null }; const kd = e => { if (e.code === 'Space') { e.preventDefault(); document.removeEventListener('keydown', kd); r() } }; document.addEventListener('keydown', kd) }); resolver = null; $('#act').innerHTML = '' }
  sfx.click(); burst(t('tach')); shake(); await wait(600);
  setTimeout(() => sfx.click(), 250);
  let cannon = false;
  if (P.cannon) cannon = P.bot ? (smart() || Math.random() < .6) : await ask(t('cannonQ'), [[t('fire'), true, 'r'], [t('noFire'), false]]);
  if (cannon) { P.cannon = false; sfx.boom(); boom(); burst(L === 'vi' ? 'BẮN PHÁO!' : 'FIRE!', true); shake(); renderPlayers(); await wait(700) }
  const tb = O.tank === q ? 2 : 0, bb = G.bld[q] || 0, ab = cannon ? 2 : 0;
  overlay(`<h3>${t('duelH')} · ${n}</h3><div class="duel">
    <figure><img src="${A}gen_${P.a}.webp" alt=""><b>${P.name}</b><div class="die" id="dA"></div><div class="sc" id="sA">?</div><div class="bd">${t('atk')}${ab ? ' · 💥+2' : ''}</div></figure>
    <div class="vs">VS</div>
    <figure><img src="${A}gen_${O.a}.webp" alt=""><b>${O.name}</b><div class="die" id="dB"></div><div class="sc" id="sB">?</div><div class="bd">${t('def')}${tb ? ' · 🛡️+2' : ''}${bb ? ` · 🏠+${bb}` : ''}</div></figure></div>
    <div class="res" id="res"></div><button class="btn y go2" id="dBtn">${t('rollD')}</button>`);
  dieFace($('#dA'), 1); dieFace($('#dB'), 1);
  if (!P.bot || !O.bot) await new Promise(r => { $('#dBtn').onclick = r }); else await wait(500);
  $('#dBtn').hidden = true;
  const [ra, rd] = await Promise.all([rollDie($('#dA')), rollDie($('#dB'))]);
  const A_ = ra + ab, B_ = rd + tb + bb; $('#sA').textContent = A_; $('#sB').textContent = B_;
  const win = A_ > B_; await wait(300);
  const humanWon = (win && !P.bot) || (!win && !O.bot), humanIn = !P.bot || !O.bot;
  $('#res').className = 'res ' + (humanIn ? (humanWon ? 'win' : 'lose') : ''); $('#res').innerHTML = win ? t('won') : t('held') + (A_ === B_ ? `<br><small>${t('tie')}</small>` : '');
  if (win) { sfx.boom(); shake(); boom() } humanIn ? (humanWon ? sfx.win() : sfx.lose()) : 0;
  $('#dBtn').hidden = false; $('#dBtn').textContent = t('ok'); $('#dBtn').classList.add('go2');
  if (!P.bot || !O.bot) await overBtn(t('ok')); else { await wait(1300); closeOver() }
  if (win) {
    const firstLand = !lands(i).length;
    const c = transfer(i, o, s.build);
    G.owner[q] = i; G.prot[q] = i;
    if (G.bld[q]) { O.hand += G.bld[q]; G.bld[q] = 0 }
    if (O.tank === q) { O.tank = null; O.tankHand = true }
    if (firstLand && P.tankHand) { P.tank = q; P.tankHand = false }
    log('⚔️ ' + t('capT')(P.name, n, O.name, c));
  } else { const pd = transfer(i, o, tl2(q)); log('🛡️ ' + t('failT')(P.name, n, pd)) }
  render();
}
const tl2 = q => toll(q);
async function drawCard(i, k) {
  const P = G.P[i]; let txt = '', after = null;
  if (k === 'TT') {
    if (!G.TT.length) G.TT = deck(D.supply); const c = G.TT.shift(), C = D.supply[c]; G.TT.push(c); txt = nm(C);
    const fx = C.fx;
    after = async () => {
      if (fx[0] === 'coins') money(i, fx[1]);
      else if (fx[0] === 'ready') { P.plane = P.cannon = true; renderPlayers() }
      else if (fx[0] === 'free_build') { const L_ = lands(i).filter(q => (G.bld[q] || 0) < RULE.maxBar); if (L_.length && G.stock > 0) { const q = P.bot ? bestLand(i, [...L_]) : await pickSquare(t('freeBuild'), L_); await build(i, q, true) } }
      else if (fx[0] === 'move') { await moveBy(i, fx[1]) }
      else if (fx[0] === 'relief') { const fl = G.P.map((_, j) => lands(j).length), mn = Math.min(...fl); fl.forEach((f, j) => { if (f === mn) money(j, fx[1]) }) }
    };
  } else {
    if (!G.NV.length) G.NV = deck(D.missions); const c = G.NV.shift(), C = D.missions[c]; const ok = mission(C.key, i);
    txt = nm(C) + `<br><br>${ok ? '✅ ' + t('medal') : '❌ ' + t('noMedal')}`;
    if (!ok) G.NV.push(c);
    after = async () => { if (ok) { P.medals++; burst('+2★'); log('🎖️ ' + t('medalT')(P.name)); sfx.fanfare(); renderPlayers() } else money(i, 5) };
  }
  sfx.card();
  overlay(`<h3>${P.name}</h3><div class="cardv ${k}"><span class="ck">${t(k)}</span>${txt}</div><button class="btn y go2">${t('ok')}</button>`);
  if (P.bot) { await wait(1500); closeOver() } else await overBtn(t('ok'));
  log(`${P.name} · ${t(k)}: ${txt.split('<br>')[0]}`);
  await after();
}

/* ---------- turn loop ---------- */
async function turn() {
  const i = G.turn, P = G.P[i]; renderPlayers();
  Object.keys(G.prot).forEach(q => { if (G.prot[q] === i) delete G.prot[q] }); renderBoard();
  let steps = 0;
  if (P.bot) {
    msg(t('botThink')(P.name)); await wait(600);
    const pl = botPlane(i);
    if (pl) { P.plane = false; steps = pl; sfx.plane(); msg(t('plPlane')(P.name, pl)); log('✈️ ' + t('plPlane')(P.name, pl)); renderPlayers(); await wait(500) }
    else { steps = await rollDie($('#die')); msg(t('plDice')(P.name, steps)); await wait(300) }
  } else {
    for (;;) {
      const c = await ask(t('yourTurn'), [[t('roll') + '<small>Space</small>', 'roll', 'y'], [t('plane') + '<small>1–9</small>', 'plane', 'b', !P.plane]]);
      if (c === 'roll') { steps = await rollDie($('#die')); msg(t('plDice')(P.name, steps)); break }
      const n = await new Promise(r => { msg(t('planeAsk')); $('#act').innerHTML = `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button class="btn b" data-n="${k}">${k}</button>`).join('')}</div><button class="btn" data-n="0">${t('cancel')}</button>`;
        $('#act').onclick = e => { const b = e.target.closest('[data-n]'); if (b) { $('#act').onclick = null; r(+b.dataset.n) } };
        $('#act').onmouseover = e => { const b = e.target.closest('[data-n]'); document.querySelectorAll('.sq.hl').forEach(x => x.classList.remove('hl')); if (b && +b.dataset.n) $('#board').children[(P.pos + +b.dataset.n) % N].classList.add('hl') } });
      $('#act').onmouseover = null; document.querySelectorAll('.sq.hl').forEach(x => x.classList.remove('hl'));
      if (n) { P.plane = false; steps = n; sfx.plane(); log('✈️ ' + t('plPlane')(P.name, n)); renderPlayers(); break }
    }
  }
  await moveBy(i, steps);
  renderPlayers();
  await wait(P.bot ? 450 : 200);
  G.turn = (G.turn + 1) % G.P.length;
  if (G.turn === 0) { G.round++; if (G.round > G.rounds) return endGame(); renderPlayers(); burst(`${t('round')} ${G.round}`); await wait(700) }
  turn();
}
function endGame() {
  const rows = G.P.map((p, i) => ({ p, s: stars(i) })).sort((a, b) => b.s.total - a.s.total || b.s.lands - a.s.lands || b.s.coins - a.s.coins);
  const top = rows[0], winners = rows.filter(r => r.s.total === top.s.total && r.s.lands === top.s.lands && r.s.coins === top.s.coins);
  const youWin = winners.some(r => !r.p.bot);
  if (youWin) { sfx.fanfare(); confetti() } else sfx.lose();
  const H = t('sc');
  overlay(`<h3>${t('end')}</h3><div class="res ${youWin ? 'win' : 'lose'}">${youWin ? t('winYou') : t('winBot')(winners.map(r => r.p.name).join(' & '))}</div>
    <table class="score"><tr>${H.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr class="${winners.includes(r) ? 'win' : ''}"><td>${r.p.name}${r.p.bot ? '' : ' (' + t('you') + ')'}</td><td>${r.s.lands} · ${r.s.land}★</td><td>${r.s.bar}</td><td>${r.s.medals}</td><td>${r.s.coins}</td><td><b>${r.s.total}</b></td></tr>`).join('')}</table>
    <div class="ctaR"><button class="btn y" id="again">${t('again')}</button><a class="btn r" href="dai-chien-lanh-tho.html#box">${t('buyBox')}</a></div>`);
  $('#again').onclick = () => { closeOver(); $('#game').hidden = true; $('#setup').hidden = false; $('#board').innerHTML = ''; $('#log').innerHTML = ''; window.scrollTo(0, 0) };
}

/* ---------- setup ---------- */
let pickA = store.get('dclt_army', 0);
function i18n() {
  document.documentElement.lang = L;
  document.querySelectorAll('[data-t]').forEach(e => { const v = T[L][e.dataset.t]; if (typeof v === 'string') e.textContent = v });
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L));
  $('#ttl').src = `assets/dclt/logo_${L}.webp`; $('#snd').textContent = SND ? '🔊' : '🔇';
  $('#how').innerHTML = t('how').map(x => `<li>${x}</li>`).join('');
  $('#armyPick').innerHTML = D.armies.map((a, i) => `<button data-army="${i}" aria-pressed="${i === pickA}"><img src="${A}gen_${i}.webp" alt=""><span>${nm(a)}</span><small>${['🔴', '🔵', '🟡', '🟢'][i]}</small></button>`).join('');
}
$('#armyPick').addEventListener('click', e => { const b = e.target.closest('[data-army]'); if (!b) return; pickA = +b.dataset.army; store.set('dclt_army', pickA); sfx.click(); i18n() });
$('#start').addEventListener('click', () => {
  ac(); sfx.click(); newGame(pickA, +$('#nBots').value, +$('#lvl').value, +$('#len').value);
  $('#setup').hidden = true; $('#game').hidden = false; $('#board').innerHTML = ''; render(); dieFace($('#die'), 6);
  log(`${t('order')}: ${G.P.map(p => p.name).join(' → ')}`); burst(L === 'vi' ? 'VÀO TRẬN!' : 'BATTLE!'); setTimeout(turn, 900);
});
i18n();
})();
