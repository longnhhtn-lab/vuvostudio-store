/* Bầu Cua Tách! – mini-game chơi thử (VuVo Studio). Đơn giản hoá: không dùng thẻ Mẹo, 4 thẻ Sự kiện. */
(() => {
'use strict';
const AN = ['bau', 'cua', 'tom', 'ca', 'ga', 'nai'];
const NM = {
  vi: { bau: 'Bầu', cua: 'Cua', tom: 'Tôm', ca: 'Cá', ga: 'Gà', nai: 'Nai' },
  en: { bau: 'Gourd', cua: 'Crab', tom: 'Shrimp', ca: 'Fish', ga: 'Rooster', nai: 'Deer' }
};
const LANE = { bau: '#3f9a4a', cua: '#c9473b', tom: '#e0703c', ca: '#2f7fd6', ga: '#d9a520', nai: '#6c6f78' };
const FIN = 9, RACES = 3;
const T = {
  vi: {
    back: '‹ Bầu Cua Tách!', h: 'Chơi thử', start: 'Bắt đầu', bots: 'Số đối thủ máy', speed: 'Tốc độ phản xạ máy', easy: 'Dễ', mid: 'Vừa', hard: 'Khó',
    intro: 'Bạn và 1–3 đối thủ máy cổ vũ cho các con vật trong cuộc đua về Đình. Thấy 2 viên xúc xắc giống nhau thì đập Mõ thật nhanh!',
    how: ['Mỗi người có 3 thóc và vài thẻ Cổ vũ bí mật.', 'Lắc bát: ra <b>đôi</b> thì bấm <b>MÕ</b> (hoặc phím Space) trước máy để được +1 thóc. Đập nhầm khi không có đôi: −1 thóc.', 'Ra <b>3 viên giống nhau</b>: rút thẻ Sự kiện.', 'Chọn 2 viên: mỗi con trên xúc xắc tiến 1 ô. Rồi <b>Tách</b> 1 lần: một con trên xúc xắc +1, hoặc đẩy lùi 1 con bất kỳ.', 'Con đầu tiên chạm Đình kết thúc chặng. Mỗi thẻ Cổ vũ: hạng 1 +5, hạng 2 +3, hạng 3 +1, bét −2. Chơi 3 chặng.'],
    mine: 'Thẻ Cổ vũ của bạn', credit: 'Thiết kế và sản xuất bởi VuVo Studio', buy: 'Mua bộ hộp 690.000đ',
    you: 'Bạn', bot: 'Máy', race: n => `Chặng ${n}/${RACES}`,
    yourTurn: 'Lượt của bạn: lắc bát!', roll: 'Lắc bát', rolling: p => `${p} đang lắc bát…`,
    pair: 'Có đôi! ĐẬP MÕ!', slapWin: p => `${p} đập Mõ nhanh nhất: +1 thóc`, slapNone: 'Không ai đập kịp.',
    falseSlap: 'Đập nhầm! Không có đôi: −1 thóc', pick2: 'Chọn 2 viên xúc xắc để tiến', tak: 'Tách 1 lần: chọn một nút',
    plus: a => `+1 ${a}`, minus: a => `−1 ${a}`, skip: 'Bỏ qua', botPick: (p, a, b) => `${p} chọn ${a} và ${b}`,
    botTak: (p, a, s) => `${p} tách: ${a} ${s > 0 ? '+1' : '−1'}`,
    triple: 'Ba viên giống nhau: rút thẻ Sự kiện!', reach: a => `${a} chạm Đình! Hết chặng.`,
    ev: {
      flood: ['Nước lên', 'Tôm, Cua, Cá cùng tiến 1 ô.'], dawn: ['Gà gáy sáng', 'Gà tiến 2 ô.'],
      wind: ['Gió lớn', 'Con dẫn đầu lùi 1 ô.'], moon: ['Trăng rằm', 'Mọi người +1 thóc.']
    },
    raceEnd: n => `Kết thúc chặng ${n}`, rank: 'Hạng', reveal: 'Thẻ Cổ vũ được lật', next: 'Chặng tiếp',
    final: 'Kết quả chung cuộc', winner: w => `${w} thắng!`, tie: w => `Đồng hạng nhất: ${w}`,
    again: 'Chơi lại', buyBox: 'Đặt cọc bộ hộp 690k', who: 'Người chơi', rice: 'Thóc', last: 'bét'
  },
  en: {
    back: '‹ Bau Cua Tak!', h: 'Try it', start: 'Start', bots: 'Computer opponents', speed: 'Computer reflexes', easy: 'Easy', mid: 'Normal', hard: 'Hard',
    intro: 'You and 1–3 computer players cheer for animals racing to the Đình. When two dice match, slap the Mõ fast!',
    how: ['Everyone starts with 3 rice and a few secret Cheer cards.', 'Roll the bowl: a <b>pair</b> means slap the <b>MÕ</b> (or press Space) before the computer for +1 rice. Slap with no pair: −1 rice.', '<b>Three of a kind</b>: draw an Event card.', 'Pick 2 dice: each animal on them moves 1. Then one <b>Tak</b>: a dice animal +1, or push any animal back 1.', 'The first animal to reach the Đình ends the race. Each Cheer card: 1st +5, 2nd +3, 3rd +1, last −2. Play 3 races.'],
    mine: 'Your Cheer cards', credit: 'Designed and made by VuVo Studio', buy: 'Buy the box 690,000₫',
    you: 'You', bot: 'CPU', race: n => `Race ${n}/${RACES}`,
    yourTurn: 'Your turn: roll the bowl!', roll: 'Roll', rolling: p => `${p} is rolling…`,
    pair: 'A pair! SLAP THE MÕ!', slapWin: p => `${p} slapped first: +1 rice`, slapNone: 'Nobody slapped in time.',
    falseSlap: 'False slap! No pair: −1 rice', pick2: 'Pick 2 dice to move', tak: 'One Tak: choose a button',
    plus: a => `+1 ${a}`, minus: a => `−1 ${a}`, skip: 'Skip', botPick: (p, a, b) => `${p} picks ${a} and ${b}`,
    botTak: (p, a, s) => `${p} · Tak: ${a} ${s > 0 ? '+1' : '−1'}`,
    triple: 'Three of a kind: draw an Event!', reach: a => `${a} reaches the Đình! Race over.`,
    ev: {
      flood: ['Flood tide', 'Shrimp, Crab and Fish each move 1.'], dawn: ['Dawn call', 'Rooster moves 2.'],
      wind: ['Strong wind', 'The leader moves back 1.'], moon: ['Full moon', 'Everyone gets +1 rice.']
    },
    raceEnd: n => `End of race ${n}`, rank: 'Rank', reveal: 'Cheer cards revealed', next: 'Next race',
    final: 'Final result', winner: w => `${w} wins!`, tie: w => `Shared win: ${w}`,
    again: 'Play again', buyBox: 'Reserve the box 690k', who: 'Player', rice: 'Rice', last: 'last'
  }
};
let L = (() => { try { return JSON.parse(localStorage.getItem('vv_lang')) || 'vi' } catch { return 'vi' } })();
if (!T[L]) L = 'vi';
const $ = s => document.querySelector(s);
const t = k => T[L][k];
const nm = a => NM[L][a];
const img = a => `assets/bct/x_${a}.webp`;
const SPD = /[?&]fast/.test(location.search) ? 10 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms / SPD));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a };

function applyLang() {
  document.documentElement.lang = L;
  document.querySelectorAll('[data-t]').forEach(e => { const v = t(e.dataset.t); if (typeof v === 'string') e.textContent = v });
  $('#how').innerHTML = t('how').map(x => `<li>${x}</li>`).join('');
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L));
  if (G) { renderPlayers(); renderCheer(); $('#raceN').textContent = t('race')(G.race) }
}
document.querySelectorAll('.lang button').forEach(b => b.onclick = () => {
  L = b.dataset.l; try { localStorage.setItem('vv_lang', JSON.stringify(L)) } catch {} applyLang();
});

/* ---------- state ---------- */
let G = null;
const S = { phase: 'idle', pair: false, slapped: false, slapTimers: [], resolve: null };

function newGame(nBots, lvl) {
  const ps = [{ id: 0, human: true, rice: 3, cheer: [] }];
  for (let i = 1; i <= nBots; i++) ps.push({ id: i, human: false, rice: 3, cheer: [] });
  G = { ps, lvl, race: 1, cur: rnd(ps.length), pos: {}, dice: [] };
}
const pname = p => p.human ? t('you') : `${t('bot')} ${p.id}`;

function dealRace() {
  AN.forEach(a => G.pos[a] = 0);
  const deck = shuffle(AN.flatMap(a => [a, a]));
  const k = G.ps.length <= 3 ? 3 : 2;
  G.ps.forEach(p => p.cheer = deck.splice(0, k));
}

/* ---------- render ---------- */
function buildBoard() {
  const b = $('#board'); b.innerHTML = '';
  AN.forEach(a => {
    const ln = document.createElement('div'); ln.className = 'lane'; ln.style.background = LANE[a];
    for (let c = 0; c <= FIN; c++) {
      const d = document.createElement('div');
      d.className = 'cell' + (c === 0 ? ' s' : c === FIN ? ' f' : '');
      if (c === 0) d.innerHTML = `<img src="${img(a)}" alt="">`;
      if (c === FIN) d.textContent = 'ĐÌNH';
      ln.appendChild(d);
    }
    b.appendChild(ln);
  });
  AN.forEach((a, i) => {
    const tk = document.createElement('div'); tk.className = 'tok'; tk.id = 'tk_' + a;
    tk.innerHTML = `<img src="${img(a)}" alt="${nm(a)}">`;
    b.appendChild(tk);
  });
  placeTokens();
}
function placeTokens() {
  const lh = $('#board .lane').offsetHeight;
  AN.forEach((a, i) => { const tk = $('#tk_' + a); tk.style.left = (G.pos[a] * 10) + '%'; tk.style.top = (i * lh) + 'px'; tk.style.height = lh + 'px' });
}
addEventListener('resize', () => G && placeTokens());
function renderPlayers() {
  $('#players').innerHTML = G.ps.map((p, i) => `<span class="pl${i === G.cur ? ' on' : ''}">${pname(p)} · <i>${p.rice} 🌾</i></span>`).join('');
}
function renderCheer() {
  $('#cheer').innerHTML = G.ps[0].cheer.map(a => `<img src="assets/bct/card_${a}.webp" alt="${nm(a)}" title="${nm(a)}">`).join('');
}
function renderDice(rolling) {
  $('#dice').innerHTML = G.dice.map((a, i) => `<div class="die${rolling ? ' roll' : ''}" data-i="${i}"><img src="${img(rolling ? AN[rnd(6)] : a)}" alt="${nm(a)}"></div>`).join('');
}
const msg = s => $('#msg').innerHTML = s;
const act = html => $('#act').innerHTML = html;
function log(s) { const li = document.createElement('li'); li.innerHTML = s; $('#log').prepend(li) }
function flash(s) { const d = document.createElement('div'); d.className = 'flash'; d.textContent = s; document.body.appendChild(d); setTimeout(() => d.remove(), 750) }

function move(a, s) {
  const np = Math.max(0, Math.min(FIN, G.pos[a] + s));
  if (np === G.pos[a]) return false;
  G.pos[a] = np; placeTokens();
  const tk = $('#tk_' + a); tk.classList.add('bump'); setTimeout(() => tk.classList.remove('bump'), 250);
  return true;
}
const finished = () => AN.some(a => G.pos[a] >= FIN);

/* ---------- audio click ---------- */
let AC = null;
function click(hi) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'square'; o.frequency.value = hi ? 1800 : 900;
    g.gain.setValueAtTime(.25, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + .06);
    o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + .07);
  } catch {}
}

/* ---------- Mõ ---------- */
function slap(p) {
  if (S.phase !== 'dice') return;
  const mo = $('#mo'); mo.classList.add('hit'); setTimeout(() => mo.classList.remove('hit'), 90); click(true);
  if (S.pair && !S.slapped) {
    S.slapped = true; S.slapTimers.forEach(clearTimeout); p.rice++;
    $('#mo').classList.remove('hot'); flash('TÁCH!'); msg(t('slapWin')(pname(p))); log(t('slapWin')(pname(p)));
    renderPlayers(); S.resolve && S.resolve();
  } else if (!S.pair && p.human) {
    if (p.rice > 0) p.rice--; msg(t('falseSlap')); log(t('falseSlap')); renderPlayers();
  }
}
$('#mo').onclick = () => G && slap(G.ps[0]);
addEventListener('keydown', e => { if (e.code === 'Space' && G && !$('#game').hidden) { e.preventDefault(); slap(G.ps[0]) } });

function slapWindow() {
  return new Promise(res => {
    S.slapped = false; S.resolve = res; $('#mo').classList.add('hot');
    const [lo, hi] = [[900, 1700], [600, 1150], [380, 720]][G.lvl];
    S.slapTimers = G.ps.filter(p => !p.human).map(p => setTimeout(() => slap(p), (lo + rnd(hi - lo)) / SPD));
    S.slapTimers.push(setTimeout(() => { if (!S.slapped) { S.slapped = true; $('#mo').classList.remove('hot'); msg(t('slapNone')); res() } }, 2600 / SPD));
  });
}

/* ---------- events ---------- */
async function doEvent() {
  const k = ['flood', 'dawn', 'wind', 'moon'][rnd(4)], [h, d] = t('ev')[k];
  msg(`<b>${t('triple')}</b><br>${h}: ${d}`); log(`🎴 ${h}: ${d}`); await sleep(900);
  if (k === 'flood') ['tom', 'cua', 'ca'].forEach(a => move(a, 1));
  if (k === 'dawn') move('ga', 2);
  if (k === 'wind') { const m = Math.max(...AN.map(a => G.pos[a])); AN.filter(a => G.pos[a] === m).forEach(a => move(a, -1)) }
  if (k === 'moon') G.ps.forEach(p => p.rice++);
  renderPlayers(); await sleep(900);
}

/* ---------- AI ---------- */
function val(p, a) { // how much the bot likes moving animal a forward
  const c = p.cheer.filter(x => x === a).length;
  return c ? c * (1 + G.pos[a] / FIN) : -0.3 * (G.pos[a] / FIN);
}
function botPick(p) {
  let best = [0, 1], bv = -1e9;
  [[0, 1], [0, 2], [1, 2]].forEach(([i, j]) => { const v = val(p, G.dice[i]) + val(p, G.dice[j]) + Math.random() * .2; if (v > bv) { bv = v; best = [i, j] } });
  return best;
}
function botTak(p) {
  const up = [...new Set(G.dice)].filter(a => G.pos[a] < FIN).sort((a, b) => val(p, b) - val(p, a))[0];
  const rivals = AN.filter(a => !p.cheer.includes(a) && G.pos[a] > 0).sort((a, b) => G.pos[b] - G.pos[a]);
  if (up && val(p, up) > 0) return [up, 1];
  if (rivals.length) return [rivals[0], -1];
  return up ? [up, 1] : null;
}

/* ---------- human input ---------- */
function humanRoll() {
  return new Promise(res => { msg(t('yourTurn')); act(`<button id="bRoll">${t('roll')}</button>`); $('#bRoll').onclick = () => { act(''); res() } });
}
function humanPick() {
  return new Promise(res => {
    msg(t('pick2')); const sel = new Set();
    document.querySelectorAll('.die').forEach(d => {
      d.classList.add('pk');
      d.onclick = () => {
        const i = +d.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); d.classList.toggle('sel', sel.has(i)); click(false);
        if (sel.size === 2) { document.querySelectorAll('.die').forEach(x => { x.onclick = null; x.classList.remove('pk') }); res([...sel]) }
      };
    });
  });
}
function humanTak() {
  return new Promise(res => {
    msg(t('tak'));
    const ups = [...new Set(G.dice)].filter(a => G.pos[a] < FIN), downs = AN.filter(a => G.pos[a] > 0);
    act(ups.map(a => `<button data-a="${a}" data-s="1">${t('plus')(nm(a))}</button>`).join('') +
      downs.map(a => `<button class="alt" data-a="${a}" data-s="-1">${t('minus')(nm(a))}</button>`).join('') +
      `<button class="alt" data-s="0">${t('skip')}</button>`);
    document.querySelectorAll('#act button').forEach(b => b.onclick = () => { act(''); res(+b.dataset.s ? [b.dataset.a, +b.dataset.s] : null) });
  });
}

/* ---------- turn ---------- */
async function turn() {
  const p = G.ps[G.cur]; renderPlayers();
  if (p.human) await humanRoll(); else { msg(t('rolling')(pname(p))); await sleep(700) }
  G.dice = [0, 0, 0].map(() => AN[rnd(6)]);
  renderDice(true); const spin = setInterval(() => renderDice(true), 90); await sleep(750); clearInterval(spin); renderDice(false); click(false);
  const cnt = {}; G.dice.forEach(a => cnt[a] = (cnt[a] || 0) + 1); const mx = Math.max(...Object.values(cnt));
  S.pair = mx === 2; S.phase = 'dice';
  log(`${pname(p)}: ${G.dice.map(nm).join(' · ')}`);
  if (S.pair) { msg(`<b>${t('pair')}</b>`); await slapWindow(); await sleep(700) }
  else await sleep(p.human ? 350 : 650);
  S.pair = false;
  if (mx === 3) await doEvent();
  if (finished()) { S.phase = 'idle'; return }
  // pick 2
  const pk = p.human ? await humanPick() : botPick(p);
  S.phase = 'idle';
  document.querySelectorAll('.die').forEach((d, i) => d.classList.toggle(pk.includes(i) ? 'sel' : 'used', true));
  if (!p.human) { msg(t('botPick')(pname(p), nm(G.dice[pk[0]]), nm(G.dice[pk[1]]))); await sleep(600) }
  for (const i of pk) { move(G.dice[i], 1); click(false); await sleep(380); if (finished()) return }
  // tak
  const tk = p.human ? await humanTak() : botTak(p);
  if (tk) {
    move(tk[0], tk[1]); click(true); flash('TÁCH!'); log(t('botTak')(pname(p), nm(tk[0]), tk[1]));
    if (!p.human) { msg(t('botTak')(pname(p), nm(tk[0]), tk[1])); await sleep(700) } else await sleep(400);
  }
}

/* ---------- race / game ---------- */
function scoreRace() {
  const pos = AN.map(a => G.pos[a]), mn = Math.min(...pos);
  const rank = a => 1 + AN.filter(b => G.pos[b] > G.pos[a]).length;
  const gain = a => { const r = rank(a); return r === 1 ? 5 : r === 2 ? 3 : r === 3 ? 1 : G.pos[a] === mn ? -2 : 0 };
  const rows = G.ps.map(p => { const g = p.cheer.reduce((s, a) => s + gain(a), 0); p.rice = Math.max(0, p.rice + g); return [p, g] });
  return { rank, gain, rows };
}
function overlay(html) { $('#obox').innerHTML = html; $('#over').hidden = false }

async function playRace() {
  dealRace(); buildBoard(); renderCheer(); renderPlayers(); $('#raceN').textContent = t('race')(G.race);
  G.dice = ['bau', 'cua', 'ca']; renderDice(false);
  while (!finished()) { await turn(); G.cur = (G.cur + 1) % G.ps.length }
  const w = AN.find(a => G.pos[a] >= FIN); msg(`<b>${t('reach')(nm(w))}</b>`); log(t('reach')(nm(w))); flash('ĐÌNH!'); await sleep(1300);
  const { rank, gain, rows } = scoreRace(); renderPlayers();
  const order = [...AN].sort((a, b) => G.pos[b] - G.pos[a]);
  const lastGame = G.race >= RACES;
  overlay(`<h2>${t('raceEnd')(G.race)}</h2>
   <table><tr><th>${t('rank')}</th><th></th><th></th></tr>${order.map(a => `<tr><td>${rank(a)}</td><td>${nm(a)}</td><td>${gain(a) > 0 ? '+' : ''}${gain(a) || ''}</td></tr>`).join('')}</table>
   <b>${t('reveal')}</b>
   <table>${rows.map(([p, g]) => `<tr><td>${pname(p)}</td><td>${p.cheer.map(nm).join(', ')}</td><td>${g >= 0 ? '+' : ''}${g}</td><td>${p.rice} 🌾</td></tr>`).join('')}</table>
   <div class="row"><button class="go" id="bNext">${lastGame ? t('final') : t('next')}</button></div>`);
  await new Promise(r => $('#bNext').onclick = r);
  $('#over').hidden = true;
}

async function playGame() {
  $('#setup').hidden = true; $('#game').hidden = false; $('#log').innerHTML = '';
  newGame(+$('#nBots').value, +$('#lvl').value);
  for (G.race = 1; G.race <= RACES; G.race++) await playRace();
  G.race = RACES;
  const top = Math.max(...G.ps.map(p => p.rice)), ws = G.ps.filter(p => p.rice === top).map(pname);
  overlay(`<h2>${t('final')}</h2>
   <table><tr><th>${t('who')}</th><th>${t('rice')}</th></tr>${[...G.ps].sort((a, b) => b.rice - a.rice).map(p => `<tr><td>${pname(p)}</td><td>${p.rice} 🌾</td></tr>`).join('')}</table>
   <p><b>${ws.length > 1 ? t('tie')(ws.join(', ')) : t('winner')(ws[0])}</b></p>
   <div class="row"><button class="go" id="bAgain">${t('again')}</button><a class="ln" href="bau-cua-tach.html#box">${t('buyBox')}</a></div>`);
  $('#bAgain').onclick = () => { $('#over').hidden = true; $('#game').hidden = true; $('#setup').hidden = false; G = null };
}
$('#start').onclick = () => playGame();
applyLang();
window.__bct = { get G() { return G }, S };
})();
