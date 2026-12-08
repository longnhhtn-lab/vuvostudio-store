/* Ô Ăn Quan Ma – play page UI. Engine in engine.js, strings in i18n.js. */
(() => {
'use strict';
const E = window.OAQ, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
let L = store.get('vv_lang', 'vi'); if (!I18N[L]) L = 'vi';
let sound = store.get('vv_sound', true), speed = store.get('vv_speed', 1);
const T = k => I18N[L][k];
const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? '');
const nm = id => T('names')[id];
const FIGSK = Object.fromEntries([...E.FIGS.H, ...E.FIGS.G]);
const ABORT = Symbol('abort');
const FIG = id => `../assets/fig/${id}.webp`;

const cfg = { side: 'H', lv: 'normal', mode: store.get('vv_mode', 'basic'), order: { H: E.FIGS.H.map(f => f[0]), G: E.FIGS.G.map(f => f[0]) } };
let G = null, setupSel = null, lastMsg = null;

/* ---------- sound ---------- */
let ac = null;
function tone(f, d, type = 'sine', v = .08, when = 0) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02);
  } catch {}
}
const sfx = {
  drop: () => tone(820 + Math.random() * 160, .06, 'triangle', .05),
  click: () => { tone(2400, .012, 'square', .09); tone(1200, .03, 'square', .05, .012) },
  cap: () => { tone(523, .12, 'triangle', .07); tone(659, .12, 'triangle', .07, .08); tone(784, .18, 'triangle', .07, .16) },
  bad: () => tone(180, .25, 'sawtooth', .05),
  gold: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .07, i * .08))
};

/* ---------- helpers ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms / speed));
async function sleep(ms, g) { await wait(ms); if (G !== g) throw ABORT; }
function show(id) { $$('.screen').forEach(s => s.hidden = s.id !== id); window.scrollTo(0, 0); }
function toast(text, bad) {
  const d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = text;
  $('#toasts').appendChild(d); setTimeout(() => d.remove(), 2200 / Math.max(1, speed * .8));
  while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove();
}
function setMsg(key, o, extraHTML) { lastMsg = [key, o, extraHTML]; $('#msg').textContent = key ? fmt(T(key), o || {}) : ''; }
function acts(html) { $('#acts').innerHTML = html || ''; }
const sideLabel = P => T('sideName')[P];
const MIR = () => !!(G && G.me === 'G');                       // playing the Ghosts: mirror the board so your pit 1 is on your left
const vcol = c => MIR() ? 8 - c : c;
const dirRight = () => 1;
const colOf = k => vcol(k === 'L' ? 1 : k === 'R' ? 7 : (E.OWN.H.includes(k) ? E.OWN.H : E.OWN.G).indexOf(k) + 2);
const pitNo = k => E.OWN.H.includes(k) ? E.OWN.H.indexOf(k) + 1 : 5 - E.OWN.G.indexOf(k);   // numbered from each owner's own left
const rowOf = k => E.isQuan(k) ? 1 : (E.OWN[G.me].includes(k) ? 2 : 1);

/* ---------- i18n ---------- */
function applyLang() {
  document.documentElement.lang = L;
  $$('[data-i]').forEach(el => { const v = T(el.dataset.i); if (typeof v === 'string') el.textContent = v; });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L));
  document.title = (L === 'vi' ? 'Chơi thử Ô Ăn Quan Ma' : 'Play Ô Ăn Quan Ma') + ' · VuVo Studio';
  if (!$('#scrSetup').hidden) renderSetup();
  if (G) { renderAll(); if (lastMsg) setMsg(...lastMsg); if (G.tut) coach(); }
}
$$('.lang button').forEach(b => b.onclick = () => { L = b.dataset.l; store.set('vv_lang', L); applyLang(); });
$('#bSound').onclick = () => { sound = !sound; store.set('vv_sound', sound); $('#bSound').setAttribute('aria-pressed', sound); };
$('#bSound').setAttribute('aria-pressed', sound);
$('#bSpeed').onclick = () => { speed = speed >= 3 ? 1 : speed + 1; store.set('vv_speed', speed); $('#spdV').textContent = speed + '×'; };
$('#spdV').textContent = speed + '×';

/* ---------- dialog ---------- */
const dlg = $('#dlg');
function openDlg(html) { $('#dlgIn').innerHTML = html; if (!dlg.open) dlg.showModal(); return $('#dlgIn'); }
function closeDlg() { if (dlg.open) dlg.close(); }
dlg.addEventListener('cancel', e => { if (dlg.dataset.lock) e.preventDefault(); });
$('#bRules').onclick = () => {
  const sp = P => E.FIGS[P].map(([id, sk]) => `<li><b>${nm(id)}</b> – ${T('sp')[sk]}: ${T('spd')[sk]}</li>`).join('');
  openDlg(`<h2>${T('rules_h')}</h2>${T('rules_html')}<h3>${sideLabel('H')}</h3><ul>${sp('H')}<li><b>${nm('bach_ma')}</b> – ${T('sp').guardian}: ${T('spd').guardian}</li></ul><h3>${sideLabel('G')}</h3><ul>${sp('G')}<li><b>${nm('cao_bien')}</b> – ${T('sp').guardian}: ${T('spd').guardian}</li></ul><div class="row"><button class="btn gold sm" id="dOk">${T('ok')}</button></div>`);
  $('#dOk').onclick = closeDlg;
};

/* ---------- home / setup ---------- */
$('#bPlay').onclick = () => { show('scrSetup'); renderSetup(); };
$('#bTut').onclick = startTutorial;
$$('.side').forEach(b => b.onclick = () => { cfg.side = b.dataset.side; setupSel = null; renderSetup(); });
$$('.seg button[data-lv]').forEach(b => b.onclick = () => { cfg.lv = b.dataset.lv; renderSetup(); });
$$('.seg button[data-mode]').forEach(b => b.onclick = () => { cfg.mode = b.dataset.mode; store.set('vv_mode', cfg.mode); setupSel = null; renderSetup(); });
$('#bShuffle').onclick = () => { shuffle(cfg.order[cfg.side]); setupSel = null; renderSetup(); };
$('#bStart').onclick = () => newGame();
$('#bNew').onclick = () => { G = null; closeDlg(); show('scrSetup'); renderSetup(); };
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const SLOTS = () => cfg.side === 'H' ? [0, 1, 2, 3, 4, 5] : [4, 3, 2, 1, 0, 5];   // shown in pit order from the player's own left
const slotNo = k => cfg.side === 'H' ? k + 1 : 5 - k;
function renderSetup() {
  $$('.side').forEach(b => b.setAttribute('aria-pressed', b.dataset.side === cfg.side));
  $$('.seg button[data-lv]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv === cfg.lv));
  $$('.seg button[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === cfg.mode));
  const first = cfg.mode === 'first';
  $('#arrH').textContent = T(first ? 'arrange_first' : 'arrange'); $('#arrD').textContent = T(first ? 'arrange_first_d' : 'arrange_d');
  $('#bShuffle').hidden = first;
  if (first) {     // learning game: 3 fixed figures (Reverse in the Shrine, Fly over in slot 2, Extra turn in slot 4)
    const fs = E.newGame(null, 'first').fig[cfg.side];
    $('#arr').innerHTML = SLOTS().map(k => { const f = fs.find(x => x.slot === k);
      return `<div class="acard${k === 5 ? ' shr' : ''}${f ? '' : ' none'}"><span class="lab">${k < 5 ? T('slot') + ' ' + slotNo(k) : T('shrine')}</span>${f ? `<img src="${FIG(f.id)}" alt=""><b>${nm(f.id)}</b><i>${T('sp')[f.sk]}</i>` : '<b>–</b>'}</div>`; }).join('');
    return;
  }
  const o = cfg.order[cfg.side];
  $('#arr').innerHTML = SLOTS().map(k => { const id = o[k]; return `<button class="acard${k === 5 ? ' shr' : ''}${setupSel === k ? ' sel' : ''}" data-k="${k}"><span class="lab">${k < 5 ? T('slot') + ' ' + slotNo(k) : T('shrine')}</span><img src="${FIG(id)}" alt=""><b>${nm(id)}</b><i>${T('sp')[FIGSK[id]]}</i></button>`; }).join('');
  $$('#arr .acard').forEach(b => b.onclick = () => {
    const k = +b.dataset.k;
    if (setupSel === null) setupSel = k;
    else { [o[setupSel], o[k]] = [o[k], o[setupSel]]; setupSel = null; }
    renderSetup();
  });
}

/* ---------- board ---------- */
const POS = (() => {      // scattered soul positions in a square pit (percent)
  const p = []; let seed = 7; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const grid = [[38, 38], [14, 18], [62, 16], [12, 58], [62, 58], [38, 4], [38, 70], [0, 38], [76, 38], [22, 76], [56, 78], [0, 0], [78, 2], [2, 80], [76, 78]];
  grid.forEach(([x, y]) => p.push([x + r() * 6 - 3, y + r() * 6 - 3]));
  return p;
})();
const POSQ = (() => { const p = []; for (let i = 0; i < 16; i++) p.push([8 + (i % 3) * 28 + (i % 2) * 6, 26 + Math.floor(i / 3) * 12]); return p; })();
function buildBoard() {
  const b = $('#board'); b.innerHTML = '';
  for (const k of E.RING) {
    const el = document.createElement('button'); el.className = 'pit' + (E.isQuan(k) ? ' q' : ''); el.dataset.pit = k;
    el.style.gridColumn = colOf(k); el.style.gridRow = E.isQuan(k) ? '1 / span 2' : rowOf(k);
    el.innerHTML = '<div class="souls"></div><span class="n"></span>' + (E.isQuan(k) ? '' : `<span class="pno${E.OWN[G.me].includes(k) ? ' me' : ''}">${pitNo(k)}</span>`);
    el.onclick = () => onPit(k);
    b.appendChild(el);
  }
}
const TALI = '<svg viewBox="0 0 18 9" width="78%" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="M0 0h18v1H0zM0 8h18v1H0zM0 1h1v7H0zM17 1h1v7h-1zM2 2h1v5H2zM3 3h1v1H3zM3 5h1v1H3zM15 2h1v5h-1zM14 3h1v1h-1zM14 5h1v1h-1zM6 2h6v1H6zM6 6h6v1H6zM6 3h1v3H6zM11 3h1v3h-1zM8 4h2v1H8z"/></svg>';
function drawPits(view, extra) {
  view = view || G.s; extra = extra || {};
  const seals = extra.seals !== undefined ? extra.seals : G.s.seals;
  for (const k of E.RING) {
    const el = $(`.pit[data-pit="${k}"]`); if (!el) continue;
    const n = view.c[k], gd = E.isQuan(k) ? view.gold[k] : 0, P = E.isQuan(k) ? POSQ : POS;
    let h = '';
    if (gd) h += `<svg class="g" viewBox="0 0 20 24" style="left:33%;top:2%"><use href="#gdrop"/></svg>`;
    for (let i = 0; i < Math.min(n, P.length - 1); i++) h += `<svg viewBox="0 0 20 24" style="left:${P[i][0]}%;top:${P[i][1]}%"><use href="#drop"/></svg>`;
    el.querySelector('.souls').innerHTML = h;
    el.querySelector('.n').textContent = n + (gd ? ' + ★' : '');
    el.setAttribute('aria-label', `${k}: ${n}${gd ? ' + gold' : ''}`);
    el.querySelectorAll('.seal,.hand,.dirs,.revn').forEach(x => x.remove());
    for (const by of 'HG') if (seals && seals[by] === k) el.insertAdjacentHTML('beforeend', `<div class="seal ${by}" title="bùa">${TALI}</div>`);
    if (extra.hand && extra.hand.pit === k && extra.hand.n > 0) el.insertAdjacentHTML('beforeend', `<span class="hand">✋ ${extra.hand.n}</span>`);
    el.classList.toggle('hot', extra.hot === k);
  }
}
function figCell(side, f, col) {
  if (!f) return `<div class="fig empty" style="grid-column:${col}"></div>`;
  return `<button class="fig ${f.st}" data-fid="${f.id}" data-side="${side}" style="grid-column:${col}"><img src="${FIG(f.id)}" alt="${nm(f.id)}"><span class="tag">${nm(f.id)}</span></button>`;
}
function renderFigs() {
  const s = G.s;
  for (const [side, row] of [[G.me, '#rowMe'], [G.ai, '#rowOpp']]) {
    let h = '';
    const gq = E.QUAN_OF[side], gcol = vcol(gq === 'L' ? 1 : 7), scol = 8 - gcol;
    h += figCell(side, { id: E.GUARDIAN[side], st: s.gd[side] }, gcol);
    for (let k = 0; k < 6; k++) {
      const f = s.fig[side].find(x => x.slot === k && x.st !== 'cap');
      const col = k === 5 ? scol : vcol(k + 2);
      h += f ? figCell(side, f, col) : `<div class="fig empty" style="grid-column:${col}">${k === 5 ? `<span class="shr">${T('shrine')}</span>` : ''}</div>`;
    }
    $(row).innerHTML = h;
  }
  $$('.fig[data-fid]').forEach(b => b.onclick = () => onFig(b.dataset.side, b.dataset.fid));
}
function bar(side, view) {
  const s = G.s, v = view || s;
  const caps = s.fig[E.OPP[side]].filter(f => f.st === 'cap').map(f => f.id);
  if (s.gd[E.OPP[side]] === 'cap') caps.push(E.GUARDIAN[E.OPP[side]]);
  const tot = v.store[side] + 10 * v.sgold[side] + 3 * s.capf[side];
  let night = '';
  if (side === G.me) { night = `<span class="night">${T('night')} `; const D = s.mode === 'basic' ? E.DAWN_BASIC : E.DAWN; for (let i = 1; i <= D; i++) night += `<i class="${i <= s.night ? 'on' : ''}${i === D ? ' last' : ''}"></i>`; night += '</span>'; }
  return `<span class="who"><span class="dot"></span>${sideLabel(side)} · ${side === G.me ? T('you') : T('ai')}</span>
   <span class="stat" title="${T('bowl')}"><svg viewBox="0 0 20 24"><use href="#drop"/></svg>${v.store[side]}</span>
   <span class="stat"><svg viewBox="0 0 20 24"><use href="#gdrop"/></svg>${v.sgold[side]}</span>
   ${s.shield[side] ? `<span class="shieldtag">${T('sp').giu_nha}</span>` : ''}<span class="caps">${caps.map(id => `<img src="${FIG(id)}" alt="${nm(id)}" title="${nm(id)}">`).join('')}</span>${night}
   <span class="score">= <b>${tot}</b></span>`;
}
function renderBars(view) {
  $('#barMe').innerHTML = bar(G.me, view); $('#barOpp').innerHTML = bar(G.ai, view);
  $('#barMe').classList.toggle('on', G.s.turn === G.me && !G.s.end); $('#barOpp').classList.toggle('on', G.s.turn === G.ai && !G.s.end);
}
function renderAll() {
  if (!G) return;
  drawPits(); renderFigs(); renderBars(); markInteractive(); applyHL();
}

/* ---------- human input ---------- */
function allowedPits() {
  const s = G.s, me = G.me;
  if (G.phase !== 'move') return [];
  if (G.armed && FIGSK[G.armed] === 'tran_o' && !G.sealPick) return E.RING.filter(k => !E.isQuan(k) && !E.sealPit(s).includes(k));
  let p = E.startable(s, me).filter(k => k !== G.sealPick);
  if (G.armed && FIGSK[G.armed] !== 'tran_o') {
    const f = s.fig[me].find(x => x.id === G.armed);
    p = p.filter(k => E.spellPits(s, me, f).includes(k));
    if (f.sk === 'ganh_doi') p = p.filter(k => E.ganhOk(s, me, k, 1) || E.ganhOk(s, me, k, -1));
  }
  if (G.tut) { const x = TUT[G.tut.i].expect; p = x && x.pit ? p.filter(k => k === x.pit) : []; if (x && x.arm && !G.armed) p = []; }
  return p;
}
function castable() {
  if (G.phase !== 'move' || (G.opts && G.opts.noSpell)) return [];
  let f = G.s.fig[G.me].filter(x => E.canCast(G.s, G.me, x)).map(x => x.id);
  if (G.tut) { const x = TUT[G.tut.i].expect; f = x && x.arm ? f.filter(id => id === x.arm) : []; }
  return f;
}
function markInteractive() {
  const ok = allowedPits();
  $$('.pit').forEach(el => { el.classList.toggle('can', ok.includes(el.dataset.pit) && G.sel !== el.dataset.pit); el.classList.toggle('sel', G.sel === el.dataset.pit); });
  const cf = castable();
  $$('#rowMe .fig[data-fid]').forEach(el => {
    const id = el.dataset.fid;
    el.classList.toggle('can', cf.includes(id) && G.armed !== id);
    el.classList.toggle('armed', G.armed === id);
    el.classList.toggle('wakec', G.phase === 'wake' && G.wakeList.includes(id));
  });
  if (G.phase === 'move' && G.sel) {
    const el = $(`.pit[data-pit="${G.sel}"]`), f = G.armed ? FIGSK[G.armed] : null, R = dirRight();
    const okd = d => (f !== 'ganh_doi' || E.ganhOk(G.s, G.me, G.sel, d)) && (!G.tut || !(TUT[G.tut.i].expect || {}).dir || TUT[G.tut.i].expect.dir === d);
    el.insertAdjacentHTML('beforeend', `<div class="dirs"><button data-d="${-R}" ${okd(-R) ? '' : 'disabled'} aria-label="←">◀</button><button data-d="${R}" ${okd(R) ? '' : 'disabled'} aria-label="→">▶</button></div>`);
    el.querySelectorAll('.dirs button').forEach(b => b.onclick = ev => { ev.stopPropagation(); onDir(+b.dataset.d); });
  }
  if (G.phase === 'rev') {
    G.revList.forEach((k, i) => { const el = $(`.pit[data-pit="${k}"]`); if (el && !el.querySelector('.revn')) el.insertAdjacentHTML('beforeend', `<span class="revn">${i + 1}</span>`); });
  }
}
function spellCard(id) {
  const sk = E.GUARDIAN.H === id || E.GUARDIAN.G === id ? 'guardian' : FIGSK[id];
  return `<div class="spcard"><img src="${FIG(id)}" alt=""><div><b>${nm(id)} · ${T('sp')[sk]}</b><p>${T('spd')[sk]}</p></div></div>`;
}
function promptMove() {
  if (G.phase !== 'move') return;
  if (G.armed) {
    const f = G.s.fig[G.me].find(x => x.id === G.armed);
    let how;
    if (f.sk === 'tran_o') how = G.sealPick ? T('sealed_pick') : T('how_seal');
    else how = fmt(T('how_sow'), { pits: E.spellPits(G.s, G.me, f).map(k => E.OWN[G.me].indexOf(k) + 1).join(', ') });
    setMsg('armed', { f: nm(f.id), sp: T('sp')[f.sk], how });
    acts(`<button class="chip" id="aCancel">${T('cancel')}</button>`); $('#aCancel').onclick = () => { G.armed = null; G.sealPick = null; G.sel = null; renderAll(); promptMove(); };
    $('#acts').insertAdjacentHTML('beforeend', spellCard(f.id));
  } else {
    setMsg(G.opts && G.opts.noSpell ? 'extra' : G.sel ? 'choose_dir' : 'your_turn'); acts('');
  }
}
function humanMove(opts) {
  return new Promise(res => { Object.assign(G, { phase: 'move', opts: opts || {}, armed: null, sel: null, sealPick: null, resolve: res }); renderAll(); promptMove(); });
}
function humanWake(list) {
  return new Promise(res => { G.phase = 'wake'; G.wakeList = list.map(f => f.id); G.resolve = res; renderAll(); setMsg('wake_pick'); acts(''); });
}
function onPit(k) {
  if (!G) return;
  if (G.phase === 'rev') {
    const i = G.revList.indexOf(k); if (i < 0) return;
    finishMove(Object.assign(G.pending, { rev: i + 1 })); return;
  }
  if (G.phase !== 'move') return;
  const ok = allowedPits(); if (!ok.includes(k)) return;
  if (G.armed && FIGSK[G.armed] === 'tran_o' && !G.sealPick) { if (!E.startable(G.s, G.me).some(x => x !== k)) { sfx.bad(); return; } G.sealPick = k; sfx.click(); renderAll(); drawSealPreview(); promptMove(); return; }
  G.sel = G.sel === k ? null : k; renderAll(); if (G.sealPick) drawSealPreview(); promptMove();
}
function drawSealPreview() { const el = $(`.pit[data-pit="${G.sealPick}"]`); if (el && !el.querySelector('.seal')) el.insertAdjacentHTML('beforeend', `<div class="seal ${G.me}" title="bùa">${TALI}</div>`); }
function onDir(d) {
  const m = { pit: G.sel, dir: d };
  if (G.armed) { const f = G.s.fig[G.me].find(x => x.id === G.armed); m.sk = f.sk; m.fid = f.id; if (f.sk === 'tran_o') m.seal = G.sealPick; }
  finishMove(m);   // v10: Reverse is asked at the moment of a relay pick-up (askReact 'reverse')
}
function finishMove(m) { const r = G.resolve; G.phase = null; G.sel = null; G.armed = null; G.sealPick = null; G.resolve = null; acts(''); setMsg(null); renderAll(); r(m); }
function onFig(side, id) {
  if (!G) return;
  if (G.phase === 'wake' && side === G.me && G.wakeList.includes(id)) { const r = G.resolve; G.phase = null; r(id); return; }
  if (G.phase === 'move' && side === G.me && castable().includes(id)) {
    if (G.armed === id) { G.armed = null; G.sealPick = null; }
    else { G.armed = id; G.sealPick = null; G.sel = null; sfx.click(); const el = $(`.fig[data-fid="${id}"]`); }
    renderAll(); promptMove();
    if (G.tut && TUT[G.tut.i].expect && TUT[G.tut.i].expect.arm === id) tutNext();
    return;
  }
  if (G.tut) return;
  // info only
  if (G.phase === 'move' && G.armed) { promptMove(); return; }
  acts(spellCard(id));
}

/* ---------- reactions ---------- */
function askReact(q) {
  return new Promise(res => {
    const id = q.info.fid, opp = sideLabel(G.ai);
    const isRev = q.kind === 'reverse';
    const txt = isRev ? fmt(T('ask_rev'), { n: q.info.hand }) : q.kind === 'giu_nha' ? fmt(T('react_giu'), { opp, n: q.info.n, f: nm(id) }) : fmt(T('react_gd'), { opp, n: q.info.n, f: nm(id), g: q.info.gold ? T('with_gold') : '' });
    const pic = isRev ? (G.s.fig[G.me].find(f => f.sk === 'doi_chieu') || {}).id : id;
    dlg.dataset.lock = 1;
    openDlg(`<div class="react"><img src="${FIG(pic)}" alt=""><p>${txt}</p></div><div class="row"><button class="btn line sm" id="rNo">${isRev ? T('rev_no') : T('no_keep')}</button><button class="btn gold sm" id="rYes">${isRev ? T('rev_yes') : T('yes_click')}</button></div>`);
    $('#rYes').onclick = () => { delete dlg.dataset.lock; closeDlg(); sfx.click(); res(true); };
    $('#rNo').onclick = () => { delete dlg.dataset.lock; closeDlg(); res(false); };
  });
}

/* ---------- executing a move with animation ---------- */
async function execute(P, m) {
  const g = G, base = E.clone(G.s), dec = []; let shown = 0;
  for (;;) {
    const t = E.clone(base), ev = []; let q = null, di = 0;
    const decide = (side, kind, info, st) => {
      if (g.tut) return false;
      if (side === g.me) { if (di < dec.length) return dec[di++]; throw new E.Interrupt({ kind, info }); }
      return E.aiReact(side, kind, info, st);
    };
    try { E.apply(t, P, m, { events: ev, decide }); } catch (e) { if (e instanceof E.Interrupt) q = e.q; else throw e; }
    await animate(ev.slice(shown), P, g, m); shown = ev.length;
    if (q) { const yes = await askReact(q); if (G !== g) throw ABORT; dec.push(yes); continue; }
    G.s = t; break;
  }
  renderAll();
}
async function animate(evs, P, g, m) {
  let seals = Object.assign({}, G.s.seals);
  for (const e of evs) {
    const view = e, hand = e.hand !== undefined ? { pit: e.pit, n: e.hand } : null;
    if (e.t === 'seal') seals = Object.assign({}, seals, { [P]: e.pit });
    drawPits(view, { seals, hand, hot: ['pick', 'drop', 'fly'].includes(e.t) ? e.pit : null }); renderBars(view);
    const fe = id => $(`.fig[data-fid="${id}"]`);
    switch (e.t) {
      case 'cast': { const el = fe(e.fid); if (el) { el.classList.add('click', 'back'); } sfx.click(); toast(fmt(T('ev_cast'), { f: nm(e.fid), sp: T('sp')[e.sk] })); await sleep(650, g); break; }
      case 'seal': toast(T('ev_seal')); await sleep(400, g); break;
      case 'shield': toast(fmt(T('ev_shield'), { s: sideLabel(e.side) })); await sleep(500, g); break;
      case 'shielded': sfx.bad(); toast(fmt(T('ev_shielded'), { s: sideLabel(e.side) }), 1); await sleep(900, g); break;
      case 'pick': await sleep(340, g); break;
      case 'fly': await sleep(300, g); break;
      case 'drop': sfx.drop(); await sleep(230, g); break;
      case 'rev': toast('↩ ' + T('sp').doi_chieu); await sleep(350, g); break;
      case 'stopq': await sleep(300, g); break;
      case 'stop2': await sleep(200, g); break;
      case 'cap': { const el = $(`.pit[data-pit="${e.pit}"]`); el.classList.remove('capfx'); void el.offsetWidth; el.classList.add('capfx');
        if (e.goldN) { sfx.gold(); toast(fmt(T('ev_capg'), { s: sideLabel(e.side), n: e.n })); } else { sfx.cap(); toast(fmt(T('ev_cap'), { s: sideLabel(e.side), n: e.n })); }
        await sleep(700, g); break; }
      case 'young': sfx.bad(); toast(T('ev_young'), 1); await sleep(800, g); break;
      case 'block': { const el = fe(e.fid); if (el) el.classList.add('click', 'back'); sfx.click(); toast(fmt(T('ev_block'), { f: nm(e.fid) }), 1); await sleep(900, g); break; }
      case 'stun': { const el = fe(e.fid); if (el) el.classList.add('back'); toast(fmt(T('ev_stun'), { f: nm(e.fid) })); await sleep(600, g); break; }
      case 'figcap': { const el = fe(e.fid); if (el) el.classList.add('cap'); sfx.click(); setTimeout(sfx.click, 120); setTimeout(sfx.click, 240); toast(fmt(T('ev_figcap'), { f: nm(e.fid) })); await sleep(900, g); break; }
      case 'rescue': toast(fmt(T('ev_rescue'), { f: nm(e.fid) })); await sleep(700, g); break;
      case 'gdcap': toast(fmt(T('ev_gdcap'), { f: nm(e.fid) })); await sleep(900, g); break;
    }
  }
}

/* ---------- game loop ---------- */
function newGame() {
  const me = cfg.side, ai = E.OPP[me];
  const order = { [me]: cfg.order[me].slice(), [ai]: shuffle(E.FIGS[ai].map(f => f[0])) };
  G = { s: E.newGame(order, cfg.mode === 'first' ? 'first' : null), me, ai, lv: cfg.lv, phase: null };
  document.body.classList.remove('tutorial'); $('#coach').hidden = true;
  show('scrGame'); buildBoard(); renderAll(); loop(G);
}
async function loop(g) {
  try {
    while (!g.s.end) {
      const s = g.s, P = s.turn; s.turns++;
      const backs = E.startTurn(s);
      if (backs.length) {
        let id;
        if (P === g.me) id = backs.length === 1 ? backs[0].id : await humanWake(backs);
        else id = E.aiWake(s, P, backs);
        if (G !== g) return;
        E.wake(s, P, id); renderAll(); toast(fmt(T(P === g.me ? 'woke' : 'ai_woke'), { f: nm(id) }));
      }
      const r = E.prepare(s); renderAll();
      if (r === 'reseed' || (r === 'dawn' && s.night)) { sfx.gold(); toast(fmt(T('reseed'), { s: sideLabel(P), n: s.night })); await sleep(1400, g); }
      if (s.end) break;
      if (r === 'pass') { toast(fmt(T('pass'), { s: sideLabel(P) })); await sleep(900, g); s.turn = E.OPP[P]; continue; }
      if (P === g.me) {
        const m = await humanMove(); if (G !== g) return;
        await execute(P, m);
      } else {
        setMsg('ai_turn'); acts(''); await sleep(700, g);
        const m = E.aiMove(G.s, P, g.lv); await execute(P, m);
      }
      if (G.s.extra === P && !G.s.end && E.startable(G.s, P).length) {
        G.s.extra = null;
        if (P === g.me) { toast(T('sp').them_luot + '!'); const m2 = await humanMove({ noSpell: true }); if (G !== g) return; await execute(P, m2); }
        else { toast(T('ai_extra')); await sleep(700, g); await execute(P, E.aiMove(G.s, P, g.lv, null, { noSpell: true })); }
      }
      G.s.extra = null;
      if (G.s.end) break;
      G.s.turn = E.OPP[P]; g.s = G.s;
    }
    renderAll(); await sleep(500, g); gameOver();
  } catch (e) { if (e !== ABORT) throw e; }
}
function gameOver() {
  const s = G.s, f = E.finish(s), me = G.me, ai = G.ai;
  const reason = s.end === 'quan' ? T('end_quan') : s.end === 'dawn' ? T('end_dawn') : s.end === 'starve' ? fmt(T('end_starve'), { s: sideLabel(s.starved) }) : s.end === 'figs' ? fmt(T('end_figs'), { s: sideLabel(s.allLost) }) : '';
  const head = f.win === 'draw' ? T('draw') : f.win === me ? T('win') : T('lose');
  const row = (lab, k) => `<tr><td>${lab}</td><td>${f.sc[me][k]}</td><td>${f.sc[ai][k]}</td></tr>`;
  setMsg(null); $('#msg').textContent = head + ' ' + reason; acts('');
  if (f.win === me) sfx.gold(); else sfx.bad();
  openDlg(`<div class="result"><p class="fine">${reason}</p><p class="big">${head}</p>
   <table><tr><th></th><th>${T('you')}</th><th>${T('ai')}</th></tr>${row(T('sc_white'), 'white')}${row(T('sc_gold'), 'gold')}${row(T('sc_figs'), 'figs')}<tr class="tot"><td>${T('sc_total')}</td><td>${f.sc[me].total}</td><td>${f.sc[ai].total}</td></tr></table>
   <p class="note">${T('buy_note')}</p>
   <div class="row"><button class="btn line sm" id="gAgain">${T('again')}</button><a class="btn gold sm" href="../o-an-quan-ma.html#box">${T('buy_cta')}</a></div></div>`);
  $('#gAgain').onclick = () => { closeDlg(); G = null; show('scrSetup'); renderSetup(); };
}

/* ---------- tutorial (v10.1: one idea per step, each move checked against the engine) ---------- */
const PRESET = {
  sow:   { c: { h0: 2, h1: 3, h2: 1, h3: 0, h4: 2, R: 5, g4: 3, g3: 1, g2: 4, g1: 2, g0: 3, L: 5 } },
  relay: { c: { h0: 2, h1: 0, h2: 0, h3: 1, h4: 0, R: 5, g4: 3, g3: 1, g2: 4, g1: 2, g0: 3, L: 5 } },
  chain: { c: { h0: 1, h1: 3, h2: 2, h3: 1, h4: 2, R: 5, g4: 1, g3: 0, g2: 3, g1: 0, g0: 2, L: 5 } },
  young: { c: { h0: 1, h1: 3, h2: 2, h3: 1, h4: 5, R: 5, g4: 1, g3: 2, g2: 3, g1: 1, g0: 0, L: 2 } },
  guard: { c: { h0: 1, h1: 2, h2: 3, h3: 1, h4: 0, R: 6, g4: 2, g3: 3, g2: 1, g1: 4, g0: 2, L: 5 } },
  fly:   { c: { h0: 2, h1: 3, h2: 2, h3: 1, h4: 2, R: 3, g4: 0, g3: 4, g2: 2, g1: 5, g0: 3, L: 2 } },
  figcap:{ c: { h0: 0, h1: 0, h2: 3, h3: 2, h4: 1, R: 4, g4: 2, g3: 1, g2: 3, g1: 1, g0: 2, L: 5 }, back: ['tu'], turn: 'G' },
  empty: { c: { h0: 0, h1: 0, h2: 0, h3: 0, h4: 0, R: 5, g4: 3, g3: 1, g2: 4, g1: 2, g0: 3, L: 5 }, store: { H: 3 }, night: 1 }
};
const TUT = [
  { preset: 'sow', hl: ['#board'] },                                            // 0 board, numbers
  { hl: ['.pit.q', '#barMe .score'] },                                          // 1 points
  { expect: { pit: 'h1', dir: 1 }, hl: ['.pit[data-pit="h1"]'] },              // 2 sow
  { hl: ['.pit[data-pit="R"]'] },                                               // 3 stop at a Quan pit
  { preset: 'relay', expect: { pit: 'h0', dir: 1 }, hl: ['.pit[data-pit="h0"]'] },   // 4 keep sowing
  { hl: ['.pit[data-pit="h3"]'] },                                              // 5
  { preset: 'chain', expect: { pit: 'h4', dir: 1 }, hl: ['.pit[data-pit="h4"]'] },   // 6 capture
  { hl: ['#rowOpp'] },                                                          // 7
  { preset: 'young', expect: { pit: 'h4', dir: 1 }, hl: ['.pit[data-pit="h4"]'] },   // 8 young Quan
  { hl: ['.pit[data-pit="L"]'] },                                               // 9
  { preset: 'guard', expect: { pit: 'h1', dir: 1 }, hl: ['.pit[data-pit="h1"]'] },   // 10 guardian
  { hl: ['.fig[data-fid="cao_bien"]', '.fig[data-fid="bach_ma"]'] },           // 11
  { hl: ['#rowMe'] },                                                           // 12 figures = spells
  { preset: 'fly', expect: { arm: 'tu' }, hl: ['.fig[data-fid="tu"]'] },        // 13 cast
  { expect: { pit: 'h2', dir: 1 }, hl: ['.pit[data-pit="h2"]'] },              // 14
  { hl: ['.fig[data-fid="tu"]'] },                                              // 15
  { preset: 'figcap', auto: { P: 'G', m: { pit: 'g0', dir: 1 } }, hl: ['.fig[data-fid="tu"]', '.pit[data-pit="h2"]'] },   // 16 opponent's turn
  { hl: ['#barOpp .caps', '#barOpp .score'] },                                  // 17 figure captured
  { hl: ['#rowMe'] },                                                           // 18 the six spells
  { preset: 'empty', prep: true, hl: ['.pit[data-pit^="h"]'] },   // 19 empty house
  { hl: ['.night'] },                                                           // 20 cock-crow
  { hl: ['.night', '.pit.q'] },                                                 // 21 game end
  { final: true }                                                               // 22
];
function presetState(p) {
  const P = PRESET[p], s = E.newGame(); Object.assign(s.c, P.c); s.turn = P.turn || 'H'; s.turns = 1;
  (P.back || []).forEach(id => { for (const side of 'HG') { const f = s.fig[side].find(x => x.id === id); if (f) f.st = 'back'; } });
  if (P.store) Object.assign(s.store, P.store); if (P.night !== undefined) s.night = P.night;
  return s;
}
function startTutorial() {
  G = { s: presetState('sow'), me: 'H', ai: 'G', lv: 'normal', phase: null, tut: { i: 0 } };
  document.body.classList.add('tutorial'); show('scrGame'); buildBoard(); tutGo(0);
}
function applyHL() {
  $$('.hl').forEach(e => e.classList.remove('hl'));
  if (G && G.tut && !$('#coach').hidden) (TUT[G.tut.i].hl || []).forEach(sel => $$(sel).forEach(e => e.classList.add('hl')));
}
function coach() {
  const st = TUT[G.tut.i];
  $('#coach').hidden = false; $('#coachT').textContent = T('tut')[G.tut.i];
  $('#coachN').textContent = `${G.tut.i + 1}/${TUT.length}`;
  $('#coachBar').style.width = `${100 * (G.tut.i + 1) / TUT.length}%`;
  $('#coachNext').hidden = !!st.expect; $('#coachNext').textContent = st.final ? T('tut_play') : st.auto || st.prep ? T('tut_watch') : T('next');
  $('#coachSkip').textContent = T('skip');
  applyHL();
}
async function tutGo(i) {
  const g = G; G.tut.i = i; const st = TUT[i];
  if (st.preset) { G.s = presetState(st.preset); }
  renderAll(); setMsg(null); acts(''); coach();
  if (st.expect && st.expect.pit && i > 0 && TUT[i - 1].expect && TUT[i - 1].expect.arm) return;  // move already pending
  if (st.expect) {
    try {
      const m = await humanMove(); if (G !== g) return;
      $('#coach').hidden = true; applyHL();
      await execute('H', m); if (G !== g) return;
      await sleep(500, g); tutGo(G.tut.i + 1);
    } catch (e) { if (e !== ABORT) throw e; }
  }
}
async function tutNext() {
  const i = G.tut.i, st = TUT[i], g = G;
  if (st.final) { endTutorial(); return; }
  if (st.auto || st.prep) {
    $('#coach').hidden = true; applyHL();
    try {
      if (st.auto) { setMsg('ai_turn'); await sleep(500, g); await execute(st.auto.P, st.auto.m); }
      else { const r = E.prepare(G.s); renderAll(); if (r === 'reseed') { sfx.gold(); toast(fmt(T('reseed'), { s: sideLabel('H'), n: G.s.night })); } }
      await sleep(900, g); tutGo(i + 1);
    } catch (e) { if (e !== ABORT) throw e; }
    return;
  }
  G.tut.i = i + 1; if (st.expect && st.expect.arm) { coach(); renderAll(); promptMove(); return; } tutGo(i + 1);
}
function endTutorial() { $('#coach').hidden = true; document.body.classList.remove('tutorial'); G = null; $$('.hl').forEach(e => e.classList.remove('hl')); show('scrSetup'); renderSetup(); }
$('#coachNext').onclick = () => tutNext();
$('#coachSkip').onclick = endTutorial;

applyLang();
if (location.hash === '#tutorial') startTutorial();
else if (location.hash === '#play') { show('scrSetup'); renderSetup(); }
})();
