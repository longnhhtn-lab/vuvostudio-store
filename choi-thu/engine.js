/* Ô Ăn Quan Ma — rules engine, LUẬT v12 "Ô ăn quan dân gian + chọn 3 trong 6 nhân vật" (08/12/2026).
   v12: every side has 6 characters, each with a one-turn spell; before the game each player picks 3 (pit 2, pit 4, Shrine),
   the other 3 wait in the tray. New spells: Pull a soul (keo_hon) and Stop (dung_tay); Carry two (ganh_doi) back from v10.
   Folk Ô ăn quan: sow, keep sowing from the next pit, empty-then-souls = capture (chain), Quan pit or 2 empty pits = stop.
   Young Quan: a Quan pit with fewer than 10 white souls cannot be captured (the turn stops).
   Out of villagers: at the start of your turn, all 5 of your pits empty -> put 1 captured soul in each pit (from pit 1);
   short of souls: borrow the rest from your opponent, give them back at the end. Nothing anywhere: the game ends.
   End: both golden Quan souls have been captured. Souls in your 5 pits are yours; souls left in Quan pits do not count.
   Score: white 1, golden Quan soul 10. Ghosts go first; the Humans start with 4 bonus souls (54 white souls in the box: 50 + 4) in their bowl.
   3 one-shot spells per side (max 1 per turn, cast before sowing): Fly over (first soul skips 1 pit),
   Reverse (once, at a relay pick-up, sow back the other way), Extra turn (play again after this turn).
   Deterministic; the Reverse choice is asked through ctx.decide (or fixed by m.relay). */
(function (root) {
  'use strict';
  const RING = ['h0', 'h1', 'h2', 'h3', 'h4', 'R', 'g4', 'g3', 'g2', 'g1', 'g0', 'L'];
  const IDX = Object.fromEntries(RING.map((k, i) => [k, i]));
  const OWN = { H: ['h0', 'h1', 'h2', 'h3', 'h4'], G: ['g0', 'g1', 'g2', 'g3', 'g4'] };
  const LEFT = { H: OWN.H, G: OWN.G.slice().reverse() };          // pit 1..5 from each player's own left
  const OPP = { H: 'G', G: 'H' };
  const CFG = { QUAN_MIN: 10, EXTRA: 'always', RESEED: 'borrow', KOMI: 4, FIRST: 'G', END: 'gold', NOISE: 0.3, STOP: 'take' };   // chosen by 1,000-game runs (08/12/2026)
  const LAP_CAP = 40;
  // all 6 figures stand on the board; 3 of them carry the spells (slot = pit number - 1 from the owner's left, 5 = Shrine)
  const FIGS = {
    H: [['tu', 'bay_sang'], ['minh', 'doi_chieu'], ['vy', 'them_luot'], ['co_lan', 'ganh_doi'], ['hanh', 'keo_hon'], ['hung', 'dung_tay']],
    G: [['ma_lai', 'bay_sang'], ['ma_tranh', 'doi_chieu'], ['ma_da', 'them_luot'], ['ma_xo', 'ganh_doi'], ['co_ao_trang', 'keo_hon'], ['quy_nhap_trang', 'dung_tay']]
  };
  const RIVAL = { tu: 'ma_lai', minh: 'ma_tranh', vy: 'ma_da', co_lan: 'ma_xo', hanh: 'co_ao_trang', hung: 'quy_nhap_trang' };
  Object.keys(RIVAL).forEach(k => RIVAL[RIVAL[k]] = k);
  const SPELLS = ['bay_sang', 'doi_chieu', 'them_luot', 'ganh_doi', 'keo_hon', 'dung_tay'];
  const FIRST_TEAM = { H: ['tu', 'vy', 'minh'], G: ['ma_lai', 'ma_da', 'ma_tranh'] };
  const TEAM_SLOTS = [1, 3, 5];                                                      // pit 2, pit 4, Shrine (pit index from the owner's left)
  const isQuan = k => k === 'L' || k === 'R';

  function newGame(team) {
    team = team || FIRST_TEAM;
    const s = { c: {}, gold: { L: 1, R: 1 }, store: { H: 0, G: 0 }, sgold: { H: 0, G: 0 }, fig: { H: [], G: [] }, turn: CFG.FIRST, turns: 0, end: null, extra: null };
    s.store[CFG.FIRST === 'G' ? 'H' : 'G'] = CFG.KOMI;
    RING.forEach(k => s.c[k] = isQuan(k) ? 0 : 5);
    for (const P of 'HG') {
      const pick = team[P];
      s.fig[P] = FIGS[P].map(([id, sk]) => {
        const j = pick.indexOf(id);
        if (j < 0) return { id, sk, slot: -1, st: 'tray' };
        const pitIdx = TEAM_SLOTS[j];
        const slot = pitIdx === 5 ? 5 : OWN[P].indexOf(LEFT[P][pitIdx]);           // ring slot (OWN index) the figure stands behind
        return { id, sk, slot, st: 'front' };
      });
    }
    return s;
  }
  const clone = s => JSON.parse(JSON.stringify(s));
  const nxt = (i, d) => (i + d + 12) % 12;
  const hasSouls = (s, k) => s.c[k] > 0 || (isQuan(k) && s.gold[k] > 0);

  /* ---- turn start: out of villagers ---- */
  function prepare(s) {
    const P = s.turn;
    if (OWN[P].some(k => s.c[k] > 0)) return 'ok';
    let n = Math.min(5, s.store[P]); s.store[P] -= n;
    if (n < 5 && CFG.RESEED === 'borrow') { const O = OPP[P], b = Math.min(5 - n, s.store[O]); s.store[O] -= b; s.debt = s.debt || { H: 0, G: 0 }; s.debt[P] += b; n += b; }
    if (n === 0 || (n < 5 && CFG.RESEED === 'end')) { s.store[P] += n; s.end = 'starve'; s.starved = P; return 'starve'; }
    for (let i = 0; i < n; i++) s.c[LEFT[P][i]] += 1;
    return 'reseed';
  }

  /* ---- moves: {pit, dir, sk?, fid?, relay?} ---- */
  const spells = (s, P) => s.fig[P].filter(f => f.sk && f.st === 'front');
  /* Carry two: the next pit in the sowing direction must be one of your own small pits with souls */
  function pair(P, pit, dir) { const k = RING[nxt(IDX[pit], dir)]; return OWN[P].includes(k) ? k : null; }
  function startable(s, P) { return OWN[P].filter(k => s.c[k] > 0); }
  function legalMoves(s, P, opts) {
    opts = opts || {}; const mv = [];
    const fs = opts.noSpell ? [] : spells(s, P);
    for (const pit of startable(s, P)) for (const dir of [1, -1]) {
      mv.push({ pit, dir });
      for (const f of fs) {
        if ((f.sk === 'doi_chieu' || f.sk === 'dung_tay') && opts.ai) { for (let r = 1; r <= (f.sk === 'dung_tay' ? 6 : 3); r++) mv.push({ pit, dir, sk: f.sk, fid: f.id, relay: r }); continue; }
        if (f.sk === 'ganh_doi') { const p2 = pair(P, pit, dir); if (p2) mv.push({ pit, dir, sk: f.sk, fid: f.id }); continue; }
        if (f.sk === 'keo_hon') { for (const from of OWN[OPP[P]]) if (s.c[from] > 0) mv.push({ pit, dir, sk: f.sk, fid: f.id, from }); continue; }
        mv.push({ pit, dir, sk: f.sk, fid: f.id });
      }
    }
    return mv;
  }

  /* ---- apply ---- */
  function apply(s, P, m, ctx) {
    ctx = ctx || {}; const ev = ctx.events || null;
    const rec = (t, extra) => { if (ev) ev.push(Object.assign({ t, c: Object.assign({}, s.c), gold: Object.assign({}, s.gold), store: Object.assign({}, s.store), sgold: Object.assign({}, s.sgold) }, extra || {})); };
    const ask = (kind, info) => ctx.decide ? ctx.decide(P, kind, info, s) : false;
    const f = m.fid ? s.fig[P].find(x => x.id === m.fid) : null;
    if (f) { f.st = 'back'; rec('cast', { side: P, fid: f.id, sk: f.sk }); }
    const res = sow(s, P, m, rec, ask);
    if (m.sk === 'them_luot' && (CFG.EXTRA === 'always' || res.cap === 0)) s.extra = P;
    if (CFG.END === 'quan' && !s.gold.L && !s.gold.R && !s.c.L && !s.c.R) s.end = 'quan';
    else if (CFG.END === 'gold' && !s.gold.L && !s.gold.R) s.end = 'quan';
    else if (s.turns > 400) s.end = 'cap';
    if (s.end) s.extra = null;
    return res;
  }
  function capture(s, P, k, rec) {
    if (isQuan(k) && s.c[k] < CFG.QUAN_MIN) { rec('young', { pit: k, n: s.c[k] }); return 'young'; }
    const n = s.c[k]; s.store[P] += n; s.c[k] = 0;
    let gold = 0;
    if (isQuan(k) && s.gold[k]) { gold = s.gold[k]; s.sgold[P] += gold; s.gold[k] = 0; }
    rec('cap', { pit: k, n, goldN: gold, side: P });
    return true;
  }
  function sow(s, P, m, rec, ask) {
    let d = m.dir, i = IDX[m.pit], hand = s.c[m.pit]; s.c[m.pit] = 0;
    rec('pick', { pit: m.pit, hand });
    if (m.sk === 'keo_hon' && m.from && s.c[m.from] > 0) { s.c[m.from] -= 1; hand += 1; rec('pull', { pit: m.from, hand }); }
    if (m.sk === 'ganh_doi') { const p2 = pair(P, m.pit, d); if (p2) { i = IDX[p2]; hand += s.c[p2]; s.c[p2] = 0; rec('carry', { pit: p2, hand }); } }
    if (m.sk === 'bay_sang') { i = nxt(i, d); rec('fly', { pit: RING[i], hand }); }
    let laps = 0, cap = 0, reversed = false;
    for (;;) {
      while (hand > 0) { i = nxt(i, d); s.c[RING[i]] += 1; hand--; rec('drop', { pit: RING[i], hand }); }
      const n1 = nxt(i, d), k1 = RING[n1];
      if (isQuan(k1)) { rec('stopq', { pit: k1 }); break; }
      if (s.c[k1] > 0) {
        if (++laps > LAP_CAP) break;
        if (m.sk === 'dung_tay') {
          const stop = m.relay !== undefined ? laps === m.relay : ask('stop', { pit: k1, n: s.c[k1] });
          if (stop) {
            rec('halt', { pit: k1 });
            if (CFG.STOP === 'take' && !isQuan(k1)) { const n = s.c[k1]; s.c[k1] = 0; s.store[P] += n; cap++; rec('cap', { pit: k1, n, goldN: 0, side: P }); }
            else if (CFG.STOP === 'one' && !isQuan(k1)) { s.c[k1] -= 1; s.store[P] += 1; rec('cap', { pit: k1, n: 1, goldN: 0, side: P }); }
            break;
          }
        }
        hand = s.c[k1]; s.c[k1] = 0; i = n1; rec('pick', { pit: k1, hand });
        if (m.sk === 'doi_chieu' && !reversed) {
          const yes = m.relay !== undefined ? laps === m.relay : ask('reverse', { pit: k1, hand });
          if (yes) { d = -d; reversed = true; rec('rev', { pit: k1 }); }
        }
        continue;
      }
      let e1 = n1;                                                     // empty pit: capture chain
      for (;;) {
        const n2 = nxt(e1, d), k2 = RING[n2];
        if (!hasSouls(s, k2)) { rec('stop2', { pit: k2 }); break; }
        if (capture(s, P, k2, rec) === 'young') break;
        cap++;
        const n3 = nxt(n2, d), k3 = RING[n3];
        if (hasSouls(s, k3)) break;
        e1 = n3;
      }
      break;
    }
    return { cap };
  }
  function score(s, collect) {
    const t = collect ? clone(s) : s;
    if (collect) for (const P of 'HG') OWN[P].forEach(k => { t.store[P] += t.c[k]; t.c[k] = 0; });
    const sc = {};
    const db = t.debt || { H: 0, G: 0 };
    for (const P of 'HG') { const w = t.store[P] - db[P] + db[OPP[P]]; sc[P] = { white: w, gold: t.sgold[P], total: w + 10 * t.sgold[P] }; }
    return sc;
  }
  function finish(s) {
    const sc = score(s, true);
    const win = sc.H.total === sc.G.total ? 'draw' : sc.H.total > sc.G.total ? 'H' : 'G';
    return { sc, win };
  }
  /* full turn for P (handles Extra turn and the next player's start) */
  function nextTurn(s) {
    if (s.end) return;
    if (s.extra) { s.extra = null; }           // same player again
    else s.turn = OPP[s.turn];
    s.turns++; prepare(s);
  }

  /* ---- AI: 2-ply ---- */
  const val = (s, P) => { const sc = score(s, false); return sc[P].total - sc[OPP[P]].total + 0.12 * (OWN[P].reduce((a, k) => a + s.c[k], 0) - OWN[OPP[P]].reduce((a, k) => a + s.c[k], 0)); };
  function best1(s, P, opts) { let bv = -1e9, bm = null; for (const m of legalMoves(s, P, opts)) { const t = clone(s); apply(t, P, m, {}); const v = val(t, P); if (v > bv) { bv = v; bm = m; } } return [bm, bv]; }
  function aiMove(s, P, level, rnd, opts) {
    rnd = rnd || Math.random; opts = Object.assign({ ai: true }, opts || {});
    const moves = legalMoves(s, P, opts);
    if (!moves.length) return null;
    if (level === 'easy' && rnd() < 0.5) { const plain = moves.filter(m => !m.sk); return plain[Math.floor(rnd() * plain.length)]; }
    if (level === 'greedy') { let bv = -1e9, bm = null; for (const m of moves) { const t = clone(s); apply(t, P, m, {}); const v = val(t, P) - (m.sk ? 1.5 : 0) + rnd() * CFG.NOISE; if (v > bv) { bv = v; bm = m; } } return bm; }
    let bm = null, bv = -1e9;
    for (const m of moves) {
      const t = clone(s); apply(t, P, m, {}); let v;
      if (t.end) { const f = finish(t); v = f.win === P ? 99 : f.win === 'draw' ? 0 : -99; }
      else {
        if (t.extra === P) { t.extra = null; const [m2] = best1(t, P, { noSpell: true }); if (m2) apply(t, P, m2, {}); }
        const O = OPP[P]; t.turn = O; prepare(t);
        if (t.end) { const f = finish(t); v = f.win === P ? 99 : f.win === 'draw' ? 0 : -99; }
        else v = -best1(t, O, { noSpell: true })[1];
        if (m.sk) v -= level === 'easy' ? 0.4 : 1.5;
      }
      v += rnd() * CFG.NOISE; if (v > bv) { bv = v; bm = m; }
    }
    return bm;
  }

  const API = { RING, OWN, LEFT, OPP, FIGS, RIVAL, SPELLS, FIRST_TEAM, CFG, isQuan, newGame, clone, prepare, legalMoves, startable, spells, apply, score, finish, nextTurn, aiMove };
  if (typeof module !== 'undefined') module.exports = API; else root.OAQ = API;
})(this);
