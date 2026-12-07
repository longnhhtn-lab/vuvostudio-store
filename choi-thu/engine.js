/* Ô Ăn Quan Ma — rules engine, LUẬT v10 (bản rút gọn, 07/12/2026). Same rules as the v10 guide.
   - Each figure = a one-shot spell: cast before sowing, then it stays turned away; a turned-away figure is captured with its pit (+3).
   - Quan guardians block automatically the first valid capture of the Quan pit next to them (anyone's).
   - Quan non: < 4 white souls. Empty house (5 pits empty at turn start): marker +1, call back up to 5 souls from your own left, no borrowing.
   - End: marker reaches 6 (dawn) · both Quan pits empty at the end of a move · nobody to call back.
   Deterministic: no randomness inside apply(). Mid-sow choices (Reverse) are asked through ctx.decide. */
(function (root) {
  'use strict';
  const RING = ['h0', 'h1', 'h2', 'h3', 'h4', 'R', 'g4', 'g3', 'g2', 'g1', 'g0', 'L'];
  const IDX = Object.fromEntries(RING.map((k, i) => [k, i]));
  const OWN = { H: ['h0', 'h1', 'h2', 'h3', 'h4'], G: ['g0', 'g1', 'g2', 'g3', 'g4'] };
  const LEFT = { H: OWN.H, G: OWN.G.slice().reverse() };          // pit 1..5 from each player's own left
  const OPP = { H: 'G', G: 'H' };
  const QUAN_OF = { H: 'L', G: 'R' };                              // which Quan pit each guardian stands next to
  const GUARD_AT = { L: 'H', R: 'G' };
  const QUAN_MIN = 4, DAWN = 6, DAWN_BASIC = 6, KOMI = 1, LAP_CAP = 36;
  const FIGS = {
    H: [['minh', 'doi_chieu'], ['hanh', 'tran_o'], ['tu', 'bay_sang'], ['vy', 'them_luot'], ['co_lan', 'ganh_doi'], ['hung', 'giu_nha']],
    G: [['ma_tranh', 'doi_chieu'], ['co_ao_trang', 'tran_o'], ['ma_lai', 'bay_sang'], ['ma_da', 'them_luot'], ['ma_xo', 'ganh_doi'], ['quy_nhap_trang', 'giu_nha']]
  };
  const GUARDIAN = { H: 'bach_ma', G: 'cao_bien' };
  const isQuan = k => k === 'L' || k === 'R';

  function newGame(order, mode) {      // mode 'first' = the learning game (3 figures, marker starts on 2, no bonus soul)
    const first = mode === 'first';
    const s = {
      mode: first ? 'first' : 'basic', c: {}, gold: { L: 1, R: 1 }, store: { H: first ? 0 : KOMI, G: 0 }, sgold: { H: 0, G: 0 }, capf: { H: 0, G: 0 },
      fig: { H: [], G: [] }, gd: { H: 'front', G: 'front' }, seals: { H: null, G: null }, shield: { H: false, G: false }, night: first ? 2 : 0,
      turn: 'G', turns: 0, end: null, extra: null
    };
    RING.forEach(k => s.c[k] = isQuan(k) ? 0 : 5);
    for (const P of 'HG') {
      let ids = (order && order[P]) || FIGS[P].map(f => f[0]);
      s.fig[P] = ids.map((id, slot) => ({ id, sk: FIGS[P].find(f => f[0] === id)[1], slot, st: 'front' }));
      if (first) s.fig[P] = s.fig[P].filter(f => ['doi_chieu', 'bay_sang', 'them_luot'].includes(f.sk))
        .map(f => Object.assign(f, { slot: { doi_chieu: 5, bay_sang: P === 'H' ? 1 : 3, them_luot: P === 'H' ? 3 : 1 }[f.sk] }));   // pit 2 and pit 4 from each player's own left
    }
    return s;
  }
  const clone = s => JSON.parse(JSON.stringify(s));
  const sealPit = s => [s.seals.H, s.seals.G].filter(Boolean);
  const isSealed = (s, k) => s.seals.H === k || s.seals.G === k;
  function nxt(s, i, d) { for (;;) { i = (i + d + 12) % 12; if (!isSealed(s, RING[i])) return i; } }
  function guardOf(s, side, pit) {
    const k = OWN[side].indexOf(pit); if (k < 0) return null;
    return s.fig[side].find(f => f.slot === k && f.st !== 'cap') || null;
  }
  const hasSouls = (s, k) => s.c[k] > 0 || (isQuan(k) && s.gold[k] > 0);

  /* ---- turn start: take your talisman back; empty house ---- */
  function startTurn(s) { const P = s.turn; s.seals[P] = null; s.shield[P] = false; return []; }   // v10: nothing to wake
  function wake() {}
  function prepare(s) {
    const P = s.turn;
    if (OWN[P].every(k => s.c[k] === 0)) {                                    // Cạn nhà – gà gáy
      if (s.store[P] < 1) { s.end = 'starve'; s.starved = P; return 'starve'; }
      s.night += 1;
      if (s.night >= DAWN) { s.end = 'dawn'; return 'dawn'; }
      const n = Math.min(5, s.store[P]); for (let i = 0; i < n; i++) s.c[LEFT[P][i]] += 1; s.store[P] -= n;
      return 'reseed';
    }
    if (!OWN[P].some(k => s.c[k] > 0 && !isSealed(s, k))) { s.seals.H = s.seals.G = null; }   // every pit you could sow is under a talisman: lift it
    return 'ok';
  }

  /* ---- moves: {pit, dir, sk?, fid?, seal?, relay?} ---- */
  function canCast(s, P, f) { return f.st === 'front'; }
  function spellPits(s, P) { return OWN[P].slice(); }
  function startable(s, P) { return OWN[P].filter(k => s.c[k] > 0 && !isSealed(s, k)); }
  function ganhOk(s, P, pit, dir) { const j = RING[nxt(s, IDX[pit], dir)]; return OWN[P].includes(j) && s.c[j] > 0; }
  function firstHand(s, P, pit, dir) { let i = IDX[pit]; const out = []; for (let n = 0; n < s.c[pit]; n++) { i = nxt(s, i, dir); out.push(RING[i]); } return out; }
  function legalMoves(s, P, opts) {
    opts = opts || {}; const mv = [];
    const pits = startable(s, P);
    const fs = opts.noSpell ? [] : s.fig[P].filter(f => canCast(s, P, f));
    for (const pit of pits) for (const dir of [1, -1]) {
      mv.push({ pit, dir });
      for (const f of fs) {
        if (f.sk === 'tran_o') continue;
        if (f.sk === 'ganh_doi' && !ganhOk(s, P, pit, dir)) continue;
        if (f.sk === 'doi_chieu' && opts.ai) { for (let r = 1; r <= 3; r++) mv.push({ pit, dir, sk: f.sk, fid: f.id, relay: r }); continue; }
        mv.push({ pit, dir, sk: f.sk, fid: f.id });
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
    ctx = ctx || {}; const ev = ctx.events || null;
    const rec = (t, extra) => { if (ev) ev.push(Object.assign({ t, c: Object.assign({}, s.c), gold: Object.assign({}, s.gold), store: Object.assign({}, s.store), sgold: Object.assign({}, s.sgold) }, extra || {})); };
    const ask = (side, kind, info) => ctx.decide ? ctx.decide(side, kind, info, s) : false;
    const f = m.fid ? s.fig[P].find(x => x.id === m.fid) : null;
    if (f) { f.st = 'back'; rec('cast', { side: P, fid: f.id, sk: f.sk }); }
    if (m.sk === 'tran_o') { s.seals[P] = m.seal; rec('seal', { pit: m.seal }); }
    if (m.sk === 'giu_nha') { s.shield[P] = true; rec('shield', { side: P }); }
    const res = sow(s, P, m, rec, ask);
    if (m.sk === 'them_luot' && res.cap === 0 && !res.blocked && !s.end) s.extra = P;
    endCheck(s);
    return res;
  }
  function capture(s, P, k, rec) {
    const O = OPP[P];
    if (isQuan(k) && s.c[k] < QUAN_MIN) { rec('young', { pit: k }); return 'young'; }
    if (OWN[O].includes(k) && s.shield[O]) { rec('shielded', { pit: k, side: O }); return 'blocked'; }
    if (isQuan(k)) { const gs = GUARD_AT[k]; if (s.gd[gs] === 'front') { s.gd[gs] = 'back'; rec('block', { side: gs, fid: GUARDIAN[gs], pit: k }); return 'blocked'; } }
    const n = s.c[k]; s.store[P] += n; s.c[k] = 0;
    let gold = 0;
    if (isQuan(k) && s.gold[k]) { gold = s.gold[k]; s.sgold[P] += gold; s.gold[k] = 0; }
    rec('cap', { pit: k, n, goldN: gold, side: P });
    const g = OWN[O].includes(k) ? guardOf(s, O, k) : null;
    if (g && g.st === 'back') { g.st = 'cap'; s.capf[P] += 1; rec('figcap', { side: P, fid: g.id }); }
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
    let laps = 0, cap = 0, reversed = false;
    for (;;) {
      while (hand > 0) { i = nxt(s, i, d); s.c[RING[i]] += 1; hand--; rec('drop', { pit: RING[i], hand }); }
      const n1 = nxt(s, i, d), k1 = RING[n1];
      if (isQuan(k1)) { rec('stopq', { pit: k1 }); break; }
      if (s.c[k1] > 0) {
        if (++laps > LAP_CAP) break;
        hand = s.c[k1]; s.c[k1] = 0; i = n1; rec('pick', { pit: k1, hand });
        if (m.sk === 'doi_chieu' && !reversed) {
          const yes = m.relay !== undefined ? laps === m.relay : ask(P, 'reverse', { pit: k1, hand });
          if (yes) { d = -d; reversed = true; rec('rev', { pit: k1 }); }
        }
        continue;
      }
      let e1 = n1;                                                     // empty pit: capture chain
      for (;;) {
        const n2 = nxt(s, e1, d), k2 = RING[n2];
        if (!hasSouls(s, k2)) { rec('stop2', { pit: k2 }); break; }
        const r = capture(s, P, k2, rec);
        if (r === 'blocked') return { cap, blocked: true };
        if (r === 'young') break;
        cap++;
        const n3 = nxt(s, n2, d), k3 = RING[n3];
        if (hasSouls(s, k3)) break;
        e1 = n3;
      }
      break;
    }
    return { cap, blocked: false };
  }
  function endCheck(s) {
    if (s.end) return;
    if (!s.gold.L && !s.gold.R && !s.c.L && !s.c.R) { s.end = 'quan'; return; }
    if (s.turns > 300) s.end = 'cap';
  }
  function score(s, collect) {
    const t = collect ? clone(s) : s;
    if (collect) for (const P of 'HG') OWN[P].forEach(k => { t.store[P] += t.c[k]; t.c[k] = 0; });
    const sc = {};
    for (const P of 'HG') sc[P] = { white: t.store[P], gold: t.sgold[P], figs: t.capf[P], total: t.store[P] + 10 * t.sgold[P] + 3 * t.capf[P] };
    return sc;
  }
  function finish(s) {
    const sc = score(s, true);
    let win;
    if (sc.H.total !== sc.G.total) win = sc.H.total > sc.G.total ? 'H' : 'G';
    else if (sc.H.figs !== sc.G.figs) win = sc.H.figs > sc.G.figs ? 'H' : 'G';
    else win = 'draw';
    return { sc, win };
  }

  /* ---- AI: 2-ply (my move, then the opponent's best plain reply); 'easy' plays loosely ---- */
  const val = (s, P) => { const sc = score(s, false); return sc[P].total - sc[OPP[P]].total + 0.12 * (OWN[P].reduce((a, k) => a + s.c[k], 0) - OWN[OPP[P]].reduce((a, k) => a + s.c[k], 0)); };
  function best1(s, P, opts) { let bv = -1e9, bm = null; for (const m of legalMoves(s, P, opts)) { const t = clone(s); apply(t, P, m, {}); const v = val(t, P); if (v > bv) { bv = v; bm = m; } } return [bm, bv]; }
  function aiReact() { return false; }
  function aiWake(s, P, list) { return list[0] && list[0].id; }
  function aiMove(s, P, level, rnd, opts) {
    rnd = rnd || Math.random; opts = Object.assign({ ai: true }, opts || {});
    let moves = legalMoves(s, P, opts);
    if (!moves.length) return null;
    if (level === 'easy' && rnd() < 0.5) { const plain = moves.filter(m => !m.sk); return plain[Math.floor(rnd() * plain.length)]; }
    const seals = moves.filter(m => m.sk === 'tran_o');
    moves = moves.filter(m => m.sk !== 'tran_o').concat(seals.filter(() => rnd() < 0.12));
    let bm = null, bv = -1e9;
    for (const m of moves) {
      const t = clone(s); apply(t, P, m, {}); let v;
      if (t.end) { const f = finish(t); v = f.win === P ? 99 : f.win === 'draw' ? 0 : -99; }
      else {
        if (t.extra === P) { t.extra = null; const [m2] = best1(t, P, { noSpell: true }); if (m2) apply(t, P, m2, {}); }
        const O = OPP[P]; t.turn = O; startTurn(t); prepare(t);
        if (t.end) { const f = finish(t); v = f.win === P ? 99 : -99; }
        else v = -best1(t, O, { noSpell: true })[1];
        if (m.sk) v -= level === 'easy' ? 0.4 : 1.2;
      }
      v += rnd() * 0.3; if (v > bv) { bv = v; bm = m; }
    }
    return bm;
  }

  const API = { RING, OWN, OPP, QUAN_OF, GUARDIAN, FIGS, QUAN_MIN, DAWN, DAWN_BASIC, KOMI, isQuan, newGame, clone, startTurn, wake, prepare,
    legalMoves, startable, spellPits, canCast, ganhOk, firstHand, apply, Interrupt, score, finish, aiMove, aiReact, aiWake, guardOf, sealPit };
  if (typeof module !== 'undefined') module.exports = API; else root.OAQ = API;
})(this);
