/* Ô Ăn Quan Ma – play page UI, luật v14 (10/12/2026): ô ăn quan truyền thống, quan 5 viên, lượt phép không ăn quan, 6 phép, Lật kèo. Engine in engine.js, strings in i18n.js. */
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

const cfg = { side: 'H', lv: 'normal', team: E.FIRST_TEAM.H.slice() };
const SK_IDS = (P, sks) => sks.map(k => E.FIGS[P].find(f => f[1] === k)[0]);
const TEAM_PRESET = { first: null, strong: ['bay_sang', 'them_luot', 'chan_duong'], clever: ['doi_chieu', 'doi_ganh', 'keo_hon'] };
function randTeam(P) { const ids = E.FIGS[P].map(f => f[0]); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } return ids.slice(0, 3); }
function presetTeam(P, k) { return k === 'rnd' ? randTeam(P) : TEAM_PRESET[k] ? SK_IDS(P, TEAM_PRESET[k]) : E.FIRST_TEAM[P].slice(); }
let G = null, lastMsg = null;
const GUARDIAN = { H: 'bach_ma', G: 'cao_bien' }, QUAN_OF = { H: 'L', G: 'R' };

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
  const inG = (P, id) => G && G.s && G.s.fig[P].some(f => f.id === id && f.st !== 'tray');
  const sp = P => E.FIGS[P].map(([id, sk]) => `<li${inG(P, id) ? ' class="on"' : ''}><b>${nm(id)}</b> – ${T('sp')[sk]}: ${T('spd')[sk]}</li>`).join('');
  openDlg(`<h2>${T('rules_h')}</h2>${T('rules_html')}<h3>${sideLabel('H')}</h3><ul>${sp('H')}</ul><h3>${sideLabel('G')}</h3><ul>${sp('G')}</ul><div class="row"><button class="btn gold sm" id="dOk">${T('ok')}</button></div>`);
  $('#dOk').onclick = closeDlg;
};

/* ---------- home / setup ---------- */
$('#bPlay').onclick = () => { show('scrSetup'); renderSetup(); };
$('#bTut').onclick = startTutorial;
$$('.side').forEach(b => b.onclick = () => { if (cfg.side !== b.dataset.side) { cfg.side = b.dataset.side; cfg.team = E.FIRST_TEAM[cfg.side].slice(); } renderSetup(); });
$$('.seg button[data-lv]').forEach(b => b.onclick = () => { cfg.lv = b.dataset.lv; renderSetup(); });
$('#bStart').onclick = () => newGame();
$('#bNew').onclick = () => { G = null; closeDlg(); show('scrSetup'); renderSetup(); };
function renderSetup() {
  $$('.side').forEach(b => b.setAttribute('aria-pressed', b.dataset.side === cfg.side));
  $$('.seg button[data-lv]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv === cfg.lv));
  const P = cfg.side;
  $('#teamPre').innerHTML = Object.entries(T('team_presets')).map(([k, v]) => `<button class="chip" data-pre="${k}">${v}</button>`).join('');
  $$('#teamPre [data-pre]').forEach(b => b.onclick = () => { cfg.team = presetTeam(P, b.dataset.pre); renderSetup(); });
  $('#arr').innerHTML = E.FIGS[P].map(([id, sk]) => `<button class="acard${cfg.team.includes(id) ? ' sel' : ''}" data-id="${id}" aria-pressed="${cfg.team.includes(id)}"><img src="${FIG(id)}" alt=""><b>${nm(id)}</b><i>${T('sp')[sk]}</i><span class="lab">${T('spd')[sk]}</span><q>${T('quote')[id]}</q></button>`).join('');
  $$('#arr .acard').forEach(b => b.onclick = () => {
    const id = b.dataset.id, t = cfg.team;
    if (t.includes(id)) t.splice(t.indexOf(id), 1); else { if (t.length >= 3) t.shift(); t.push(id); }
    renderSetup();
  });
  $('#teamN').textContent = fmt(T('team_pick'), { n: cfg.team.length });
  $('#bStart').disabled = cfg.team.length !== 3;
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
function drawPits(view, extra) {
  view = view || G.s; extra = extra || {};
  for (const k of E.RING) {
    const el = $(`.pit[data-pit="${k}"]`); if (!el) continue;
    const n = view.c[k], gd = E.isQuan(k) ? view.gold[k] : 0, P = E.isQuan(k) ? POSQ : POS;
    let h = '';
    if (gd) h += `<svg class="g" viewBox="0 0 20 24" style="left:33%;top:2%"><use href="#gdrop"/></svg>`;
    for (let i = 0; i < Math.min(n, P.length - 1); i++) h += `<svg viewBox="0 0 20 24" style="left:${P[i][0]}%;top:${P[i][1]}%"><use href="#drop"/></svg>`;
    el.querySelector('.souls').innerHTML = h;
    el.querySelector('.n').textContent = E.isQuan(k) ? (n + gd < E.CFG.QUAN_MIN ? `${n + gd}/${E.CFG.QUAN_MIN}` : `${n + gd} ✓`) : n;
    el.classList.toggle('young', E.isQuan(k) && n + gd < E.CFG.QUAN_MIN);
    el.setAttribute('aria-label', `${k}: ${n}${gd ? ' + gold' : ''}`);
    el.querySelectorAll('.hand,.dirs').forEach(x => x.remove());
    if (extra.hand && extra.hand.pit === k && extra.hand.n > 0) el.insertAdjacentHTML('beforeend', `<span class="hand">✋ ${extra.hand.n}</span>`);
    el.classList.toggle('hot', extra.hot === k);
  }
}
function figCell(side, f, col, kind) {
  return `<button class="fig ${f.st || 'front'}${kind ? ' ' + kind : ''}" data-fid="${f.id}" data-side="${side}" style="grid-column:${col}"><img src="${FIG(f.id)}" alt="${nm(f.id)}"><span class="tag">${f.sk ? T('sp')[f.sk] : nm(f.id)}</span></button>`;
}
function renderFigs() {
  const s = G.s;
  for (const [side, row] of [[G.me, '#rowMe'], [G.ai, '#rowOpp']]) {
    const gcol = vcol(QUAN_OF[side] === 'L' ? 1 : 7), scol = 8 - gcol;
    let h = figCell(side, { id: GUARDIAN[side] }, gcol, 'deco');
    for (const f of s.fig[side]) if (f.st !== 'tray') h += figCell(side, f, f.slot === 5 ? scol : vcol(f.slot + 2), 'spell');
    $(row).innerHTML = h;
  }
  $$('.fig[data-fid]').forEach(b => b.onclick = () => onFig(b.dataset.side, b.dataset.fid));
}
function bar(side, view) {
  const s = G.s, v = view || s, db = (s.debt && s.debt[side]) || 0;
  const tot = v.store[side] + 10 * v.sgold[side];
  return `<span class="who"><span class="dot"></span>${sideLabel(side)} · ${side === G.me ? T('you') : T('ai')}</span>
   <span class="stat" title="${T('bowl')}"><svg viewBox="0 0 20 24"><use href="#drop"/></svg>${v.store[side]}</span>
   <span class="stat"><svg viewBox="0 0 20 24"><use href="#gdrop"/></svg>${v.sgold[side]}</span>
   ${db ? `<span class="shieldtag">${fmt(T('debt'), { n: db })}</span>` : ''}
   <span class="score">= <b>${tot}</b></span>`;
}
function renderBars(view) {
  $('#barMe').innerHTML = bar(G.me, view); $('#barOpp').innerHTML = bar(G.ai, view);
  $('#barMe').classList.toggle('on', G.s.turn === G.me && !G.s.end); $('#barOpp').classList.toggle('on', G.s.turn === G.ai && !G.s.end);
}
function renderAll() {
  if (!G) return;
  drawPits(G.phase === 'move' && G.view ? G.view : null); renderFigs(); renderBars(); markInteractive(); applyHL();
}

/* ---------- human input ---------- */
function allowedPits() {
  if (G.phase !== 'move') return [];
  let p = E.startable(G.view || G.s, G.me);
  if (G.armedSk === 'keo_hon') p = E.OWN[G.ai].filter(k => G.s.c[k] > 0);
  if (G.armedSk === 'doi_ganh' && G.sw.length < 2) p = E.OWN[G.me].filter(k => !G.sw.includes(k));
  if (G.tut) { const x = TUT[G.tut.i].expect; p = x && x.pit ? p.filter(k => k === x.pit) : []; if (x && x.arm && !G.armed) p = []; }
  return p;
}
function castable() {
  if (G.phase !== 'move' || (G.opts && G.opts.noSpell)) return [];
  const legal = new Set(E.legalMoves(G.s, G.me).filter(m => m.sk).map(m => m.fid));
  let f = E.spells(G.s, G.me).filter(x => legal.has(x.id)).map(x => x.id);
  if (G.tut) { const x = TUT[G.tut.i].expect; f = x && x.arm ? f.filter(id => id === x.arm) : []; }
  return f;
}
function markInteractive() {
  const ok = allowedPits();
  $$('.pit').forEach(el => { el.classList.toggle('can', ok.includes(el.dataset.pit) && G.sel !== el.dataset.pit); el.classList.toggle('sel', G.sel === el.dataset.pit); el.classList.toggle('pullsel', (G.sw || []).includes(el.dataset.pit)); });
  const cf = castable();
  $$('#rowMe .fig[data-fid]').forEach(el => { const id = el.dataset.fid; el.classList.toggle('can', cf.includes(id) && G.armed !== id); el.classList.toggle('armed', G.armed === id); });
  if (G.phase === 'move' && G.sel) {
    const el = $(`.pit[data-pit="${G.sel}"]`), R = E.OWN[G.me].includes(G.sel) ? dirRight() : -dirRight();
    const okd = d => !G.tut || !(TUT[G.tut.i].expect || {}).dir || TUT[G.tut.i].expect.dir === d;
    el.insertAdjacentHTML('beforeend', `<div class="dirs"><button data-d="${-R}" ${okd(-R) ? '' : 'disabled'} aria-label="←">◀</button><button data-d="${R}" ${okd(R) ? '' : 'disabled'} aria-label="→">▶</button></div>`);
    el.querySelectorAll('.dirs button').forEach(b => b.onclick = ev => { ev.stopPropagation(); onDir(+b.dataset.d); });
  }
}
function spellCard(id) {
  const f = [...G.s.fig.H, ...G.s.fig.G].find(x => x.id === id);
  const sk = f ? f.sk : null;
  const title = sk ? `${nm(id)} · ${T('sp')[sk]}` : nm(id), text = sk ? T('spd')[sk] : T('guardian_d');
  const extra = sk ? `<p class="q">"${T('quote')[id]}" · ${T('bio')[id]}</p>` : '';
  return `<div class="spcard"><img src="${FIG(id)}" alt=""><div><b>${title}</b><p>${text}</p>${extra}</div></div>`;
}
function promptMove() {
  if (G.phase !== 'move') return;
  if (G.armed) {
    const f = G.s.fig[G.me].find(x => x.id === G.armed);
    const how = f.sk === 'keo_hon' ? T('pull_pick') : f.sk === 'doi_ganh' ? T(G.sw.length < 2 ? 'swap_pick' : 'swap_then') : T('how_sow_' + f.sk) || T('how_sow');
    setMsg('armed', { f: nm(f.id), sp: T('sp')[f.sk], how });
    acts(`<button class="chip" id="aCancel">${T('cancel')}</button>`); $('#aCancel').onclick = () => { disarm(); renderAll(); promptMove(); };
    $('#acts').insertAdjacentHTML('beforeend', spellCard(f.id));
  } else { setMsg(G.opts && G.opts.noSpell ? 'extra' : G.sel ? 'choose_dir' : 'your_turn'); acts(''); }
}
function disarm() { Object.assign(G, { armed: null, armedSk: null, sw: [], view: null, sel: null }); }
function humanMove(opts) {
  return new Promise(res => { Object.assign(G, { phase: 'move', opts: opts || {}, resolve: res }); disarm(); renderAll(); promptMove(); });
}
function onPit(k) {
  if (!G || G.phase !== 'move') return;
  if (!allowedPits().includes(k)) return;
  if (G.armedSk === 'doi_ganh' && G.sw.length < 2) {
    G.sw.push(k); sfx.drop();
    if (G.sw.length === 2) {
      const [A, B] = G.sw;
      if (G.s.c[A] === G.s.c[B]) { toast(T('swap_same'), 1); G.sw = []; }
      else { G.view = E.clone(G.s); G.view.c[A] = G.s.c[B]; G.view.c[B] = G.s.c[A]; toast(fmt(T('ev_swap'), { a: pitNo(A), b: pitNo(B) })); }
    }
    renderAll(); promptMove(); return;
  }
  G.sel = G.sel === k ? null : k; renderAll(); promptMove();
}
function onDir(d) {
  const m = { pit: G.sel, dir: d };
  if (G.armed) {
    const f = G.s.fig[G.me].find(x => x.id === G.armed); m.sk = f.sk; m.fid = f.id;
    if (f.sk === 'doi_ganh') m.sw = G.sw.slice();
  }
  finishMove(m);
}
function finishMove(m) { const r = G.resolve; G.phase = null; disarm(); G.resolve = null; acts(''); setMsg(null); renderAll(); r(m); }
function onFig(side, id) {
  if (!G) return;
  if (G.phase === 'move' && side === G.me && castable().includes(id)) {
    const was = G.armed; disarm(); if (was !== id) { G.armed = id; G.armedSk = G.s.fig[G.me].find(x => x.id === id).sk; sfx.click(); }
    renderAll(); promptMove();
    if (G.tut && TUT[G.tut.i].expect && TUT[G.tut.i].expect.arm === id) tutNext();
    return;
  }
  if (G.tut) return;
  if (G.phase === 'move' && G.armed) { promptMove(); return; }
  acts(spellCard(id));
}

/* ---------- Reverse: asked at each relay pick-up ---------- */
function askReverse(kind, info) {
  return new Promise(res => {
    const sk = kind === 'stop' ? 'dung_tay' : 'doi_chieu';
    const pic = (G.s.fig[G.me].find(f => f.sk === sk) || {}).id;
    const q = kind === 'stop' ? fmt(T('ask_stop'), { n: info.n }) : fmt(T('ask_rev'), { n: info.hand });
    const [no, yes] = kind === 'stop' ? [T('stop_no'), T('stop_yes')] : [T('rev_no'), T('rev_yes')];
    dlg.dataset.lock = 1;
    openDlg(`<div class="react"><img src="${FIG(pic)}" alt=""><p>${q}</p></div><div class="row"><button class="btn line sm" id="rNo">${no}</button><button class="btn gold sm" id="rYes">${yes}</button></div>`);
    $('#rYes').onclick = () => { delete dlg.dataset.lock; closeDlg(); sfx.click(); res(true); };
    $('#rNo').onclick = () => { delete dlg.dataset.lock; closeDlg(); res(false); };
  });
}
class Ask { constructor(kind, info) { this.kind = kind; this.info = info; } }

/* ---------- executing a move with animation ---------- */
async function execute(P, m) {
  const g = G, base = E.clone(G.s), dec = []; let shown = 0;
  for (;;) {
    const t = E.clone(base), ev = []; let q = null, di = 0;
    const decide = (side, kind, info) => { if (g.tut || side !== g.me) return false; if (di < dec.length) return dec[di++]; throw new Ask(kind, info); };
    try { E.apply(t, P, m, { events: ev, decide }); } catch (e) { if (e instanceof Ask) q = e; else throw e; }
    await animate(ev.slice(shown), P, g); shown = ev.length;
    if (q) { const yes = await askReverse(q.kind, q.info); if (G !== g) throw ABORT; dec.push(yes); continue; }
    G.s = t; break;
  }
  renderAll();
}
async function animate(evs, P, g) {
  for (const e of evs) {
    const hand = e.hand !== undefined ? { pit: e.pit, n: e.hand } : null;
    drawPits(e, { hand, hot: ['pick', 'drop', 'fly', 'carry'].includes(e.t) ? e.pit : null }); renderBars(e);
    switch (e.t) {
      case 'cast': { const el = $(`.fig[data-fid="${e.fid}"]`); if (el) el.classList.add('click', 'back'); sfx.click(); toast(fmt(T('ev_cast'), { f: nm(e.fid), q: T('quote')[e.fid], sp: T('sp')[e.sk] })); await sleep(900, g); break; }
      case 'swap': sfx.drop(); if (P !== g.me) toast(fmt(T('ev_swap'), { a: pitNo(e.pit), b: pitNo(e.pit2) })); await sleep(700, g); break;
      case 'skip': await sleep(110, g); break;
      case 'unused': { const el = $(`.fig[data-fid="${e.fid}"]`); if (el) el.classList.remove('back'); toast(fmt(T('ev_unused'), { f: nm(e.fid) })); await sleep(1100, g); break; }
      case 'pick': await sleep(340, g); break;
      case 'fly': await sleep(300, g); break;
      case 'drop': sfx.drop(); await sleep(230, g); break;
      case 'rev': toast('↩ ' + T('sp').doi_chieu); await sleep(350, g); break;
      case 'stopq': await sleep(300, g); break;
      case 'stop2': await sleep(200, g); break;
      case 'cap': { const el = $(`.pit[data-pit="${e.pit}"]`); el.classList.remove('capfx'); void el.offsetWidth; el.classList.add('capfx');
        if (e.goldN) { sfx.gold(); toast(fmt(T('ev_capg'), { s: sideLabel(e.side), n: e.n })); } else { sfx.cap(); toast(fmt(T('ev_cap'), { s: sideLabel(e.side), n: e.n })); }
        await sleep(700, g); break; }
      case 'young': sfx.bad(); toast(fmt(T(e.spell ? 'ev_young_spell' : 'ev_young'), { n: e.n + ((e.gold && e.gold[e.pit]) || 0), q: E.CFG.QUAN_MIN }), 1); await sleep(1000, g); break;
    }
  }
}

/* ---------- game loop ---------- */
function newGame() {
  if (cfg.team.length !== 3) { toast(T('team_need'), 1); return; }
  const me = cfg.side, ai = E.OPP[me], team = { [me]: cfg.team.slice(), [ai]: randTeam(ai) };
  G = { s: E.newGame(team), me, ai, lv: cfg.lv, phase: null };
  document.body.classList.remove('tutorial'); $('#coach').hidden = true;
  show('scrGame'); buildBoard(); renderAll();
  const row = P => `<div class="rv"><b>${sideLabel(P)}</b><div>${team[P].map(id => `<span><img src="${FIG(id)}" alt=""><i>${nm(id)}</i><em>${T('sp')[FIGSK[id]]}</em></span>`).join('')}</div></div>`;
  const g = G;
  openDlg(`<h2>${T('reveal_h')}</h2>${row(ai)}${row(me)}<div class="row"><button class="btn gold sm" id="rvGo">${T('go')}</button></div>`);
  $('#rvGo').onclick = () => { closeDlg(); if (G === g) loop(g); };
}
async function startOfTurn(g, P) {
  const s = g.s, before = s.store[P], r = E.prepare(s); renderAll();
  if (r === 'reseed') { sfx.gold(); const b = (s.debt && s.debt[P]) || 0; toast(fmt(T(b ? 'reseed_borrow' : 'reseed'), { s: sideLabel(P) })); await sleep(1400, g); }
  if (r !== 'starve' && !g.tut && E.canRevive(G.s, P)) {
    let fid;
    if (P === g.me) fid = await askRevive(P); else fid = E.revive(G.s, P);
    if (fid && P === g.me) E.revive(G.s, P, fid);
    if (fid) { sfx.gold(); renderAll(); toast(fmt(T('ev_revive'), { s: sideLabel(P), f: nm(fid) })); await sleep(1500, g); }
  }
  return r;
}
function askRevive(P) {
  return new Promise(res => {
    const used = G.s.fig[P].filter(f => f.st === 'back');
    dlg.dataset.lock = 1;
    openDlg(`<h2>${T('revive_h')}</h2><p>${T('revive_p')}</p><div class="rv"><div>${used.map(f => `<button class="acard" data-id="${f.id}"><img src="${FIG(f.id)}" alt=""><b>${nm(f.id)}</b><i>${T('sp')[f.sk]}</i></button>`).join('')}</div></div>`);
    $$('#dlgIn [data-id]').forEach(b => b.onclick = () => { delete dlg.dataset.lock; closeDlg(); res(b.dataset.id); });
  });
}
async function loop(g) {
  try {
    while (!g.s.end) {
      const P = g.s.turn; g.s.turns++;
      await startOfTurn(g, P); if (G.s.end) break;
      if (P === g.me) { const m = await humanMove(); if (G !== g) return; await execute(P, m); }
      else { setMsg('ai_turn'); acts(''); await sleep(700, g); await execute(P, E.aiMove(G.s, P, g.lv)); }
      if (G.s.extra === P && !G.s.end) {
        G.s.extra = null; await sleep(400, g);
        if (!E.startable(G.s, P).length) { await startOfTurn(g, P); if (G.s.end) break; }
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
  const reason = s.end === 'quan' ? T('end_quan') : s.end === 'starve' ? T('end_starve') : '';
  const head = f.win === 'draw' ? T('draw') : f.win === me ? T('win') : T('lose');
  const row = (lab, k) => `<tr><td>${lab}</td><td>${f.sc[me][k]}</td><td>${f.sc[ai][k]}</td></tr>`;
  setMsg(null); $('#msg').textContent = head + ' ' + reason; acts('');
  if (f.win === me) sfx.gold(); else sfx.bad();
  openDlg(`<div class="result"><p class="fine">${reason}</p><p class="big">${head}</p>
   <table><tr><th></th><th>${T('you')}</th><th>${T('ai')}</th></tr>${row(T('sc_white'), 'white')}${row(T('sc_gold'), 'gold')}<tr class="tot"><td>${T('sc_total')}</td><td>${f.sc[me].total}</td><td>${f.sc[ai].total}</td></tr></table>
   <p class="note">${T('buy_note')}</p>
   <div class="row"><button class="btn line sm" id="gAgain">${T('again')}</button><a class="btn gold sm" href="../o-an-quan-ma.html#box">${T('buy_cta')}</a></div></div>`);
  $('#gAgain').onclick = () => { closeDlg(); G = null; show('scrSetup'); renderSetup(); };
}

/* ---------- tutorial (v13: 13 steps, each move checked against the engine) ---------- */
const PRESET = {
  sow:   { c: { h0: 2, h1: 3, h2: 1, h3: 0, h4: 2, R: 5, g4: 3, g3: 1, g2: 4, g1: 2, g0: 3, L: 5 } },
  relay: { c: { h0: 2, h1: 0, h2: 0, h3: 1, h4: 0, R: 5, g4: 3, g3: 1, g2: 4, g1: 2, g0: 3, L: 5 } },
  chain: { c: { h0: 1, h1: 3, h2: 2, h3: 1, h4: 2, R: 5, g4: 1, g3: 0, g2: 3, g1: 0, g0: 2, L: 5 } },
  young: { c: { h0: 1, h1: 3, h2: 2, h3: 1, h4: 5, R: 5, g4: 1, g3: 2, g2: 3, g1: 1, g0: 0, L: 2 } },
  fly:   { c: { h0: 2, h1: 3, h2: 2, h3: 1, h4: 2, R: 3, g4: 0, g3: 4, g2: 2, g1: 5, g0: 3, L: 2 } },
  empty: { c: { h0: 0, h1: 0, h2: 0, h3: 0, h4: 0, R: 5, g4: 3, g3: 1, g2: 4, g1: 2, g0: 3, L: 5 }, store: { H: 7 } }
};
const TUT = [
  { preset: 'sow', hl: ['#board'] },                                                 // 0 board, points
  { expect: { pit: 'h1', dir: 1 }, hl: ['.pit[data-pit="h1"]'] },                   // 1 sow
  { preset: 'relay', expect: { pit: 'h0', dir: 1 }, hl: ['.pit[data-pit="h0"]'] },  // 2 keep sowing
  { preset: 'chain', expect: { pit: 'h4', dir: 1 }, hl: ['.pit[data-pit="h4"]'] },  // 3 capture
  { preset: 'young', expect: { pit: 'h4', dir: 1 }, hl: ['.pit[data-pit="h4"]'] },  // 4 young Quan
  { preset: 'fly', expect: { arm: 'tu' }, hl: ['.fig[data-fid="tu"]'] },            // 5 spells
  { expect: { pit: 'h2', dir: 1 }, hl: ['.pit[data-pit="h2"]'] },                   // 6 Fly over
  { hl: ['#rowMe .spell'] },                                                         // 7 the 3 spells
  { hl: ['#rowMe .spell'] },                                                         // 8 picking teams (v12)
  { preset: 'empty', prep: true, hl: ['.pit[data-pit^="h"]', '#barMe .stat'] },     // 8 out of villagers
  { hl: ['.pit.q', '#barMe .score'] },                                               // 10 end of game
  { hl: ['#rowMe .spell', '#barMe .score'] },                                        // 11 comeback (v13)
  { final: true }                                                                    // 10
];
function presetState(p) {
  const P = PRESET[p], s = E.newGame(); Object.assign(s.c, P.c); s.turn = 'H'; s.turns = 1; s.store = { H: 0, G: 0 };
  if (P.store) Object.assign(s.store, P.store);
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
  $('#coachNext').hidden = !!st.expect; $('#coachNext').textContent = st.final ? T('tut_play') : st.prep ? T('tut_watch') : T('next');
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
  if (st.prep) {
    $('#coach').hidden = true; applyHL();
    try { await startOfTurn(g, 'H'); await sleep(600, g); tutGo(i + 1); } catch (e) { if (e !== ABORT) throw e; }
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
