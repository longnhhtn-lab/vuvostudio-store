/* Ô Ăn Quan Ma — rules engine, LUẬT v14 (10/12/2026): bám ô ăn quan truyền thống — ô quan xếp 1 Hồn Quan, ăn được khi có từ 5 viên;
   lượt dùng phép (và lượt được thêm) không được ăn ô quan. Phần còn lại như v13.
   LUẬT v13 (10/12/2026): quan ăn được khi có từ 10 viên (đếm cả Hồn Quan); 6 phép: Bay sang, Đổi chiều (tự quay ở lần rải tiếp đầu),
   Thêm lượt, Đổi gánh, Kéo hồn (khi đang thua: bốc 1 ô dân đối thủ), Chặn đường; luật Lật kèo (thua từ 15 điểm: dựng lại 1 nhân vật, tối đa 2 lần/ván).
   v12 notes below kept for history.
   LUẬT v12 "Ô ăn quan dân gian + chọn 3 trong 6 nhân vật" (08/12/2026).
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
  const CFG = { QUAN_MIN: 5, EXTRA: 'always', RESEED: 'borrow', KOMI: 4, FIRST: 'G', END: 'gold', NOISE: 0.3, QCOUNT: 'all', PULL_BEHIND: true, REVIVE: 15, RV_MAX: 2, SPELL_NOQUAN: true };   // v14, chosen by 1,000-game runs (10/12/2026)
  const LAP_CAP = 40;
  // all 6 figures stand on the board; 3 of them carry the spells (slot = pit number - 1 from the owner's left, 5 = Shrine)
  const FIGS = {
    H: [['tu', 'bay_sang'], ['minh', 'doi_chieu'], ['vy', 'them_luot'], ['co_lan', 'doi_ganh'], ['hanh', 'keo_hon'], ['hung', 'chan_duong']],
    G: [['ma_lai', 'bay_sang'], ['ma_tranh', 'doi_chieu'], ['ma_da', 'them_luot'], ['ma_xo', 'doi_ganh'], ['co_ao_trang', 'keo_hon'], ['quy_nhap_trang', 'chan_duong']]
  };
  const RIVAL = { tu: 'ma_lai', minh: 'ma_tranh', vy: 'ma_da', co_lan: 'ma_xo', hanh: 'co_ao_trang', hung: 'quy_nhap_trang' };
  Object.keys(RIVAL).forEach(k => RIVAL[RIVAL[k]] = k);
  const SPELLS = ['bay_sang', 'doi_chieu', 'them_luot', 'doi_ganh', 'keo_hon', 'chan_duong'];
  const FIRST_TEAM = { H: ['tu', 'vy', 'minh'], G: ['ma_lai', 'ma_da', 'ma_tranh'] };
  const TEAM_SLOTS = [1, 3, 5];                                                      // pit 2, pit 4, Shrine (pit index from the owner's left)
  const isQuan = k => k === 'L' || k === 'R';

  function newGame(team) {
    team = team || FIRST_TEAM;
    const s = { c: {}, gold: { L: 1, R: 1 }, store: { H: 0, G: 0 }, sgold: { H: 0, G: 0 }, fig: { H: [], G: [] }, turn: CFG.FIRST, turns: 0, end: null, extra: null };
    s.store[CFG.FIRST === 'G' ? 'H' : 'G'] = CFG.KOMI;
    RING.forEach(k => s.c[k] = isQuan(k) ? (CFG.QSTART || 0) : (CFG.DAN || 5));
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
  /* Pull (v13): only while you have fewer points than your opponent */
  function behind(s, P) { const sc = score(s, false); return sc[P].total < sc[OPP[P]].total; }
  function legalMoves(s, P, opts) {
    opts = opts || {}; const mv = [];
    const fs = opts.noSpell ? [] : spells(s, P);
    const own = startable(s, P);
    for (const pit of own) for (const dir of [1, -1]) {
      mv.push({ pit, dir });
      for (const f of fs) {
        if (f.sk === 'keo_hon') continue;
        if (f.sk === 'doi_ganh') {
          for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) { const A = OWN[P][a], B = OWN[P][b];
            if (s.c[A] === s.c[B]) continue;
            const after = pit === A ? s.c[B] : pit === B ? s.c[A] : s.c[pit]; if (after > 0) mv.push({ pit, dir, sk: f.sk, fid: f.id, sw: [A, B] }); }
          continue;
        }
        mv.push({ pit, dir, sk: f.sk, fid: f.id });
      }
    }
    if (CFG.CATCHUP && !opts.noSpell) { const sc = score(s, false); if (sc[OPP[P]].total - sc[P].total >= CFG.CATCHUP && (!CFG.CU_MAX || ((s.cu || {})[P] || 0) < CFG.CU_MAX)) for (const pit of OWN[OPP[P]]) if (s.c[pit] > 0) for (const dir of [1, -1]) mv.push({ pit, dir, catchup: true }); }
    for (const f of fs) if (f.sk === 'keo_hon' && (!CFG.PULL_BEHIND || behind(s, P)))
      for (const pit of OWN[OPP[P]]) if (s.c[pit] > 0) for (const dir of [1, -1]) mv.push({ pit, dir, sk: f.sk, fid: f.id });
    if (!own.length) for (const f of fs) if (f.sk === 'doi_ganh') {}
    return mv;
  }

  /* ---- apply ---- */
  function apply(s, P, m, ctx) {
    ctx = ctx || {}; const ev = ctx.events || null;
    const rec = (t, extra) => { if (ev) ev.push(Object.assign({ t, c: Object.assign({}, s.c), gold: Object.assign({}, s.gold), store: Object.assign({}, s.store), sgold: Object.assign({}, s.sgold) }, extra || {})); };
    const ask = (kind, info) => ctx.decide ? ctx.decide(P, kind, info, s) : false;
    const f = m.fid ? s.fig[P].find(x => x.id === m.fid) : null;
    if (f) { f.st = 'back'; rec('cast', { side: P, fid: f.id, sk: f.sk }); }
    if (m.catchup) { s.cu = s.cu || { H: 0, G: 0 }; s.cu[P]++; rec('catchup', { side: P }); }
    s._sk = !!m.sk || s._xt === P; s._xt = null; const res = sow(s, P, m, rec, ask); s._sk = false;
    if (f && f.sk === 'doi_chieu' && !res.reversed) { f.st = 'front'; rec('unused', { side: P, fid: f.id }); }   // no relay: the spell was not used
    if (m.sk === 'them_luot' && (CFG.EXTRA === 'always' || res.cap === 0)) { s.extra = P; s._xt = P; }
    if (CFG.END === 'quan' && !s.gold.L && !s.gold.R && !s.c.L && !s.c.R) s.end = 'quan';
    else if (CFG.END === 'gold' && !s.gold.L && !s.gold.R) s.end = 'quan';
    else if (s.turns > 400) s.end = 'cap';
    if (s.end) s.extra = null;
    return res;
  }
  function capture(s, P, k, rec) {
    if (isQuan(k)) {
      const cnt = CFG.QCOUNT === 'all' ? s.c[k] + (s.gold[k] || 0) : s.c[k];
      if (cnt < CFG.QUAN_MIN) { rec('young', { pit: k, n: s.c[k] }); return 'young'; }
      if (CFG.SPELL_NOQUAN && s._sk) { rec('young', { pit: k, n: s.c[k], spell: true }); return 'young'; }   // v14: no Quan capture in a spell turn
    }
    const n = s.c[k]; s.store[P] += n; s.c[k] = 0;
    let gold = 0;
    if (isQuan(k) && s.gold[k]) { gold = s.gold[k]; s.sgold[P] += gold; s.gold[k] = 0; }
    rec('cap', { pit: k, n, goldN: gold, side: P });
    return true;
  }
  function sow(s, P, m, rec, ask) {
    if (m.sk === 'doi_ganh' && m.sw) { const [A, B] = m.sw; const t = s.c[A]; s.c[A] = s.c[B]; s.c[B] = t; rec('swap', { pit: A, pit2: B }); }
    let d = m.dir, i = IDX[m.pit], hand = s.c[m.pit]; s.c[m.pit] = 0;
    rec('pick', { pit: m.pit, hand });
    const skipOpp = m.sk === 'chan_duong', oppPits = OWN[OPP[P]];
    if (m.sk === 'bay_sang') { i = nxt(i, d); rec('fly', { pit: RING[i], hand }); }
    let laps = 0, cap = 0, reversed = false;
    for (;;) {
      while (hand > 0) { i = nxt(i, d); if (skipOpp && oppPits.includes(RING[i])) { rec('skip', { pit: RING[i], hand }); continue; } s.c[RING[i]] += 1; hand--; rec('drop', { pit: RING[i], hand }); }
      const n1 = nxt(i, d), k1 = RING[n1];
      if (isQuan(k1)) { rec('stopq', { pit: k1 }); break; }
      if (s.c[k1] > 0) {
        if (++laps > LAP_CAP) break;
        hand = s.c[k1]; s.c[k1] = 0; i = n1; rec('pick', { pit: k1, hand });
        if (m.sk === 'doi_chieu' && !reversed) { d = -d; reversed = true; rec('rev', { pit: k1 }); }   // v13: automatic at the first relay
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
    return { cap, reversed };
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
    if (CFG.REVIVE_AUTO !== false) { const P = s.turn; if (canRevive(s, P)) revive(s, P); }
  }

  /* ---- Comeback (v13): at the start of your turn, 15+ points behind: stand one used character back up, at most 2 times a game ---- */
  function canRevive(s, P) {
    if (!CFG.REVIVE || s.end) return false; const sc = score(s, false); const rv = (s.rv || {})[P] || 0;
    return sc[OPP[P]].total - sc[P].total >= CFG.REVIVE && rv < (CFG.RV_MAX || 1) && s.fig[P].some(f => f.st === 'back');
  }
  function revive(s, P, fid) {
    const used = s.fig[P].filter(f => f.st === 'back'); if (!used.length) return null;
    const pref = ['keo_hon', 'them_luot', 'bay_sang', 'chan_duong', 'doi_ganh', 'doi_chieu'];
    const f = (fid && used.find(x => x.id === fid)) || used.sort((a, b) => pref.indexOf(a.sk) - pref.indexOf(b.sk))[0];
    f.st = 'front'; s.rv = s.rv || { H: 0, G: 0 }; s.rv[P]++; return f.id;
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

  const API = { canRevive, revive, behind, RING, OWN, LEFT, OPP, FIGS, RIVAL, SPELLS, FIRST_TEAM, CFG, isQuan, newGame, clone, prepare, legalMoves, startable, spells, apply, score, finish, nextTurn, aiMove };
  if (typeof module !== 'undefined') module.exports = API; else root.OAQ = API;
})(this);
