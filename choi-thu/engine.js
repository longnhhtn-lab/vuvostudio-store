/* Ô Ăn Quan Ma — rules engine (same rules as the printed v5 rulebook).
   Deterministic: no randomness inside apply(). Reactions are asked through ctx.decide. */
(function (root) {
  'use strict';
  const RING = ['h0', 'h1', 'h2', 'h3', 'h4', 'R', 'g4', 'g3', 'g2', 'g1', 'g0', 'L'];
  const IDX = Object.fromEntries(RING.map((k, i) => [k, i]));
  const OWN = { H: ['h0', 'h1', 'h2', 'h3', 'h4'], G: ['g0', 'g1', 'g2', 'g3', 'g4'] };
  const OPP = { H: 'G', G: 'H' };
  const QUAN_OF = { H: 'L', G: 'R' };          // Quan pit each side's guardian watches
  const QUAN_MIN = 4, DAWN = 10, DAWN_BASIC = 6, KOMI = 1, LAP_CAP = 36;   // v7: komi 1 (sim-balanced for both rule sets)
  const FIGS = {
    H: [['minh', 'doi_chieu'], ['hanh', 'tran_o'], ['tu', 'bay_sang'], ['vy', 'them_luot'], ['co_lan', 'ganh_doi'], ['hung', 'giu_nha']],
    G: [['ma_tranh', 'doi_chieu'], ['co_ao_trang', 'tran_o'], ['ma_lai', 'bay_sang'], ['ma_da', 'them_luot'], ['ma_xo', 'ganh_doi'], ['quy_nhap_trang', 'giu_nha']]
  };
  const GUARDIAN = { H: 'bach_ma', G: 'cao_bien' };
  const isQuan = k => k === 'L' || k === 'R';

  function newGame(order, mode) {      // order: {H:[ids in slot order 0..5], G:[...]}; mode: 'basic' (default) | 'adv'
    const s = {
      mode: mode === 'adv' ? 'adv' : 'basic', debt: { H: 0, G: 0 },
      c: {}, gold: { L: 1, R: 1 }, store: { H: KOMI, G: 0 }, sgold: { H: 0, G: 0 }, capf: { H: 0, G: 0 },
      fig: { H: [], G: [] }, gd: { H: 'front', G: 'front' }, seals: { H: null, G: null }, night: 0,
      turn: 'G', turns: 0, end: null, extra: null
    };
    RING.forEach(k => s.c[k] = isQuan(k) ? 0 : 5);
    for (const P of 'HG') {
      const ids = (order && order[P]) || FIGS[P].map(f => f[0]);
      s.fig[P] = ids.map((id, slot) => ({ id, sk: FIGS[P].find(f => f[0] === id)[1], slot, st: 'front' }));
    }
    return s;
  }
  const clone = s => JSON.parse(JSON.stringify(s));
  // v8.3: each side has its own talisman; both can be on the board at once (never on the same pit)
  const sealPit = s => [s.seals.H, s.seals.G].filter(Boolean);
  const isSealed = (s, k) => s.seals.H === k || s.seals.G === k;
  function nxt(s, i, d) { for (;;) { i = (i + d + 12) % 12; if (!isSealed(s, RING[i])) return i; } }
  function guardOf(s, side, pit) {
    const k = OWN[side].indexOf(pit); if (k < 0) return null;
    return s.fig[side].find(f => f.slot === k && f.st !== 'cap') || null;
  }
  const hasSouls = (s, k) => s.c[k] > 0 || (isQuan(k) && s.gold[k] > 0);

  /* ---- turn start ---- */
  function startTurn(s) {
    const P = s.turn;
    s.seals[P] = null;
    return s.fig[P].filter(f => f.st === 'back');      // caller picks one to wake (if any)
  }
  function wake(s, P, id) { const f = s.fig[P].find(f => f.id === id); if (f && f.st === 'back') f.st = 'front'; }
  // after waking: re-seed if needed. returns 'ok' | 'reseed' | 'pass' (and may set s.end)
  function prepare(s) {
    const P = s.turn;
    if (OWN[P].every(k => s.c[k] === 0)) {
      if (s.mode === 'basic' && s.store[P] < 5 && s.store[P] + s.store[OPP[P]] >= 5) {   // basic: borrow the shortfall, paid back at the end
        const need = 5 - s.store[P]; s.store[OPP[P]] -= need; s.store[P] += need; s.debt[P] += need;
      }
      if (s.store[P] >= 5) {
        OWN[P].forEach(k => s.c[k] += 1); s.store[P] -= 5; s.night += 1;
        if (s.night >= (s.mode === 'basic' ? DAWN_BASIC : DAWN)) { s.end = 'dawn'; return 'dawn'; }
        return 'reseed';
      }
      s.end = 'starve'; s.starved = P; return 'starve';
    }
    if (!OWN[P].some(k => s.c[k] > 0 && !isSealed(s, k))) return 'pass';
    return 'ok';
  }

  /* ---- moves ---- */
  // move: {pit, dir, sk?, fid?, seal?, rev?}  rev = reverse after the rev-th drop of the first hand
  function canCast(s, P, f) { return f.st === 'front' && f.sk !== 'giu_nha'; }
  function spellPits(s, P, f) {   // pits this figure's sowing spell can start from
    return (s.mode === 'basic' || f.slot === 5) ? OWN[P].slice() : [OWN[P][f.slot]];
  }
  function startable(s, P) { return OWN[P].filter(k => s.c[k] > 0 && !isSealed(s, k)); }
  function ganhOk(s, P, pit, dir) { const j = RING[nxt(s, IDX[pit], dir)]; return OWN[P].includes(j); }
  function firstHand(s, P, pit, dir, sk) {     // pits that receive the first hand (for the reverse picker)
    let i = IDX[pit], hand = s.c[pit];
    if (sk === 'ganh_doi') { const j = nxt(s, i, dir); hand += s.c[RING[j]]; i = j; }
    if (sk === 'bay_sang') i = nxt(s, i, dir);
    const out = []; for (let n = 0; n < hand; n++) { i = nxt(s, i, dir); out.push(RING[i]); }
    return out;
  }
  function legalMoves(s, P, opts) {
    opts = opts || {}; const mv = [];
    const pits = startable(s, P);
    const fs = opts.noSpell ? [] : s.fig[P].filter(f => canCast(s, P, f));
    for (const pit of pits) for (const dir of [1, -1]) {
      mv.push({ pit, dir });
      for (const f of fs) {
        if (f.sk === 'tran_o') continue;
        if (!spellPits(s, P, f).includes(pit)) continue;
        if (f.sk === 'ganh_doi' && !ganhOk(s, P, pit, dir)) continue;
        if (f.sk === 'doi_chieu') {
          const n = firstHand(s, P, pit, dir, null).length;
          for (let r = 1; r <= n; r++) mv.push({ pit, dir, sk: f.sk, fid: f.id, rev: r });
        } else mv.push({ pit, dir, sk: f.sk, fid: f.id });
      }
    }
    if (!opts.noSpell) {
      const t = fs.find(f => f.sk === 'tran_o');
      if (t) for (const sp of RING.filter(k => !isQuan(k) && !isSealed(s, k))) for (const pit of pits) if (pit !== sp) for (const dir of [1, -1])
        mv.push({ pit, dir, sk: 'tran_o', fid: t.id, seal: sp });
    }
    return mv;
  }

  /* ---- apply ---- */
  class Interrupt { constructor(q) { this.q = q; } }
  function apply(s, P, m, ctx) {
    ctx = ctx || {}; const O = OPP[P];
    const ev = ctx.events || null;
    const rec = (t, extra) => { if (ev) ev.push(Object.assign({ t, c: Object.assign({}, s.c), gold: Object.assign({}, s.gold), store: Object.assign({}, s.store), sgold: Object.assign({}, s.sgold) }, extra || {})); };
    const ask = (side, kind, info) => ctx.decide ? ctx.decide(side, kind, info, s) : false;
    let f = m.fid ? s.fig[P].find(x => x.id === m.fid) : null;
    if (f) { f.st = 'back'; rec('cast', { side: P, fid: f.id, sk: f.sk }); }
    if (m.sk === 'tran_o') { s.seals[P] = m.seal; rec('seal', { pit: m.seal }); }
    let res = sow(s, P, m, rec, ask);
    if (m.sk === 'them_luot' && res.cap === 0 && !res.blocked && !s.end) s.extra = P;   // v8.3: a blocked sowing ends the turn in both rule sets
    endCheck(s);
    return res;
  }
  function capture(s, P, k, rec, ask) {
    const O = OPP[P];
    if (isQuan(k) && s.c[k] < QUAN_MIN) { rec('young', { pit: k }); return 'young'; }
    // reactions
    if (OWN[O].includes(k)) {
      const gh = s.fig[O].find(f => f.sk === 'giu_nha' && f.st === 'front');
      if (gh && ask(O, 'giu_nha', { pit: k, n: s.c[k], fid: gh.id })) {
        gh.st = 'back'; rec('block', { side: O, fid: gh.id, pit: k }); return 'blocked';
      }
    }
    if (k === QUAN_OF[O] && s.gd[O] === 'front') {
      if (ask(O, 'guardian', { pit: k, n: s.c[k], gold: s.gold[k], fid: GUARDIAN[O] })) {
        s.gd[O] = 'back'; rec('block', { side: O, fid: GUARDIAN[O], pit: k }); return 'blocked';
      }
    }
    const n = s.c[k]; s.store[P] += n; s.c[k] = 0;
    let gold = 0;
    if (isQuan(k) && s.gold[k]) {
      gold = s.gold[k]; s.sgold[P] += gold; s.gold[k] = 0;
    }
    rec('cap', { pit: k, n, goldN: gold, side: P });
    if (gold && s.mode !== 'basic') {      // advanced: rescue one of my captured figures
      const lost = s.fig[P].filter(f => f.st === 'cap');
      const used = new Set(s.fig[P].filter(f => f.st !== 'cap').map(f => f.slot));
      const free = [0, 1, 2, 3, 4, 5].filter(i => !used.has(i));
      if (lost.length && free.length) {
        const f = lost[0]; f.st = 'back'; f.slot = free[0]; s.capf[O] -= 1; rec('rescue', { side: P, fid: f.id });
      }
    }
    if (s.mode !== 'basic' && k === QUAN_OF[O] && s.gd[O] === 'back') { s.gd[O] = 'cap'; s.capf[P] += 1; rec('gdcap', { side: P, fid: GUARDIAN[O] }); }
    const g = OWN[O].includes(k) ? guardOf(s, O, k) : null;
    if (g) {
      if (g.st === 'front') { g.st = 'back'; rec('stun', { side: O, fid: g.id }); }
      else { g.st = 'cap'; s.capf[P] += 1; rec('figcap', { side: P, fid: g.id }); }
    }
    return true;
  }
  function sow(s, P, m, rec, ask) {
    let d = m.dir, i = IDX[m.pit], hand = s.c[m.pit]; s.c[m.pit] = 0;
    rec('pick', { pit: m.pit, hand });
    if (m.sk === 'ganh_doi') {
      const j = nxt(s, i, d);
      if (OWN[P].includes(RING[j])) { hand += s.c[RING[j]]; s.c[RING[j]] = 0; i = j; rec('pick', { pit: RING[j], hand }); }
    }
    if (m.sk === 'bay_sang') { i = nxt(s, i, d); rec('fly', { pit: RING[i], hand }); }
    let drops = 0, laps = 0, cap = 0, first = true;
    for (;;) {
      while (hand > 0) {
        i = nxt(s, i, d); s.c[RING[i]] += 1; hand--; drops++;
        rec('drop', { pit: RING[i], hand });
        if (first && m.rev && drops === m.rev) { d = -d; rec('rev', { pit: RING[i] }); }
      }
      first = false;
      let n1 = nxt(s, i, d), k1 = RING[n1];
      if (isQuan(k1)) { rec('stopq', { pit: k1 }); break; }
      if (s.c[k1] > 0) {
        if (++laps > LAP_CAP) break;
        hand = s.c[k1]; s.c[k1] = 0; i = n1; rec('pick', { pit: k1, hand }); continue;
      }
      // empty: capture chain
      for (;;) {
        const n2 = nxt(s, n1, d), k2 = RING[n2];
        if (!hasSouls(s, k2)) { rec('stop2', { pit: k2 }); break; }
        const r = capture(s, P, k2, rec, ask);
        if (r === 'blocked') return { cap, blocked: true };
        if (r === 'young') break;
        cap++;
        if (s.end) break;
        const n3 = nxt(s, n2, d), k3 = RING[n3];
        if (hasSouls(s, k3)) break;
        n1 = n3;
      }
      break;
    }
    return { cap, blocked: false };
  }
  function endCheck(s) {
    if (s.end) return;
    if (s.mode !== 'basic' && !s.gold.L && !s.gold.R && !s.c.L && !s.c.R) { s.end = 'quan'; return; }   // advanced: both Quan pits empty
    if (s.mode !== 'basic') for (const P of 'HG') if (s.fig[P].every(f => f.st === 'cap')) { s.end = 'figs'; s.allLost = P; return; }
    if (s.turns > 300) s.end = 'cap';
  }
  function score(s, collect) {
    const t = collect ? clone(s) : s;
    if (collect) for (const P of 'HG') OWN[P].forEach(k => { t.store[P] += t.c[k]; t.c[k] = 0; });
    if (collect && t.debt) for (const P of 'HG') if (t.debt[P]) { t.store[P] -= t.debt[P]; t.store[OPP[P]] += t.debt[P]; t.debt[P] = 0; }
    const sc = {};
    for (const P of 'HG') sc[P] = { white: t.store[P], gold: t.sgold[P], figs: t.capf[P], total: t.store[P] + 10 * t.sgold[P] + 3 * t.capf[P] };
    return sc;
  }
  function finish(s) {
    const sc = score(s, true);
    let win;
    if (s.end === 'figs') win = OPP[s.allLost];
    else if (sc.H.total !== sc.G.total) win = sc.H.total > sc.G.total ? 'H' : 'G';
    else if (sc.H.figs !== sc.G.figs) win = sc.H.figs > sc.G.figs ? 'H' : 'G';
    else win = 'draw';
    return { sc, win };
  }
  const value = (s, P) => s.store[P] + 10 * s.sgold[P] + 3 * s.capf[P] + 0.15 * OWN[P].reduce((a, k) => a + s.c[k], 0);

  /* ---- AI ---- */
  function aiReact(side, kind, info, s) {
    if (kind === 'guardian') return info.gold > 0 || info.n >= 6;
    if (kind === 'giu_nha') { const g = guardOf(s, side, info.pit); return info.n >= 3 || !!(g && g.st === 'back'); }
    return false;
  }
  function aiWake(s, P, list) {     // wake the one guarding the richest pit, else first
    let best = list[0], bv = -1;
    for (const f of list) { const v = f.slot === 5 ? 3 : s.c[OWN[P][f.slot]] + (f.sk === 'giu_nha' ? 4 : 0); if (v > bv) { bv = v; best = f; } }
    return best.id;
  }
  function aiMove(s, P, level, rnd, opts) {
    rnd = rnd || Math.random;
    let moves = legalMoves(s, P, opts);
    if (!moves.length) return null;
    if (level === 'easy' && rnd() < 0.55) { const plain = moves.filter(m => !m.sk); return plain[Math.floor(rnd() * plain.length)]; }
    // sample seal moves (too many) to keep it fast
    const seals = moves.filter(m => m.sk === 'tran_o');
    moves = moves.filter(m => m.sk !== 'tran_o');
    if (seals.length) {
      const rich = OWN[P].slice().sort((a, b) => s.c[b] - s.c[a])[0];
      moves = moves.concat(seals.filter(m => m.seal === rich || rnd() < 0.08));
    }
    let best = null, bv = -1e9;
    const base = value(s, P) - value(s, OPP[P]);
    for (const m of moves) {
      const t = clone(s);
      apply(t, P, m, { decide: aiReact });
      let v = value(t, P) - value(t, OPP[P]) - base;
      if (t.end) { const f = finish(t); v += f.win === P ? 50 : f.win === 'draw' ? 0 : -50; }
      if (m.sk) v -= m.sk === 'tran_o' ? (m.seal === OWN[P].slice().sort((a, b) => s.c[b] - s.c[a])[0] ? 0.4 - s.c[m.seal] * 0.25 : 2) : 0.6;
      v += rnd() * 0.3;
      if (v > bv) { bv = v; best = m; }
    }
    return best;
  }

  const API = { RING, OWN, OPP, QUAN_OF, GUARDIAN, FIGS, QUAN_MIN, DAWN, DAWN_BASIC, KOMI, isQuan, newGame, clone, startTurn, wake, prepare,
    legalMoves, startable, spellPits, canCast, ganhOk, firstHand, apply, Interrupt, score, finish, aiMove, aiReact, aiWake, guardOf, sealPit };
  if (typeof module !== 'undefined') module.exports = API; else root.OAQ = API;
})(this);
