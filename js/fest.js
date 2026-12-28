/* Sounds, pressable figures, dice demo and page renderer shared by the store front and the two new game pages. */
(() => {
  const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lang = () => document.documentElement.lang === 'en' ? 'en' : 'vi', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ac; const buf = {}, SND = ['click', 'roll', 'hop', 'win'];
  const ctx = () => { try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { } return ac };
  const load = () => { if (!ctx() || load.on) return; load.on = 1; SND.forEach(n => fetch(`assets/sound/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => buf[n] = b).catch(() => { })) };
  const play = (n, v = .8, rate = 1) => { if (!ctx() || !buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(ac.destination); s.start() };
  addEventListener('pointerdown', load, { once: true, capture: true }); addEventListener('pointerover', () => { if (!load.on) fetch('assets/sound/click.mp3').catch(() => { }) }, { once: true });

  /* press a figure: the click is played as soon as the sample is decoded, also on the very first tap */
  const press = b => { load(); let k = 0; const go = () => buf.click ? play('click', .95, .92 + Math.random() * .16) : k++ < 20 && setTimeout(go, 30); go(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop', 'dn'); setTimeout(() => b.classList.remove('dn'), 110) };
  document.addEventListener('pointerdown', e => { const b = e.target.closest('.pf'); if (b) press(b) });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && document.activeElement?.matches?.('.pf')) press(document.activeElement) });

  /* festival music, off until asked for */
  const mb = $('.snd'); let au;
  const mlab = () => { if (mb) mb.querySelector('span').textContent = au && !au.paused ? { vi: 'Tắt nhạc', en: 'Music off' }[lang()] : { vi: 'Bật nhạc hội', en: 'Festival music' }[lang()] };
  mb?.addEventListener('click', () => { au = au || Object.assign(new Audio('assets/sound/hoi.mp3'), { loop: true, volume: .45 }); au.paused ? au.play().catch(() => { }) : au.pause(); mb.setAttribute('aria-pressed', !au.paused); mlab() });
  document.addEventListener('play', e => { if (e.target.tagName === 'VIDEO') { if (au && !au.paused) mb.click(); document.querySelectorAll('video').forEach(v => v !== e.target && v.pause()) } }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden && au && !au.paused) mb.click() });

  const PIP = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const die = n => `<span class="die${n === 6 ? ' six' : ''}" role="img" aria-label="${n}">${Array.from({ length: 9 }, (_, i) => PIP[n].includes(i) ? '<s></s>' : '<span></span>').join('')}</span>`;
  const K = ['bau', 'cua', 'tom', 'ca', 'ga', 'nai'], NM = { vi: ['Bầu', 'Cua', 'Tôm', 'Cá', 'Gà', 'Nai'], en: ['Gourd', 'Crab', 'Shrimp', 'Fish', 'Rooster', 'Deer'] }, PC = { vi: ['', 'bụi cỏ', 'bông lúa', 'hoa sen', 'rặng tre', 'giếng làng'], en: ['', 'grass', 'rice', 'lotus', 'bamboo', 'well'] };
  const R = n => Math.floor(Math.random() * n), P = window.PAGE, F = window.FEST = { data: null, last: null };
  const T = {
    'lac-bau-cua-click': {
      vi: { h: 'Lắc thử một lượt', b: 'Lắc bát', s: 'Bấm nút để xem ra con gì, và ai được click.', d: a => `Ba con khác nhau: ${a.join(', ')} mỗi con tiến 1 ô. Người lắc click 1 tượng bất kỳ.`, p: (a, b) => `Ra đôi ${a}! ${a} tiến 2 ô, ${b} tiến 1 ô. Cả bàn tranh nhau click ${a}, ai nhanh nhất được click thêm 1 tượng.`, t: a => `Ra ba ${a}! ${a} tiến 3 ô. Cả làng click, mỗi người 1 tượng.` },
      en: { h: 'Try a shake', b: 'Shake the bowl', s: 'Press the button to see what comes up, and who gets to click.', d: a => `All different: ${a.join(', ')} each move 1 space. The shaker clicks any 1 figure.`, p: (a, b) => `A pair: ${a}! ${a} moves 2, ${b} moves 1. Everyone races to click the ${a}; the fastest then clicks 1 more figure.`, t: a => `Three of a kind: ${a} moves 3. Everybody clicks 1 figure!` }
    },
    've-nha-thoi': {
      vi: { h: 'Lắc thử một lượt', b: 'Lắc xúc xắc', s: 'Bấm nút để xem Sói có tiến không, và dê nhảy tới đâu.', d: (a, b) => `Sói đứng yên. Chọn 1 viên: nhảy tới ${a} hoặc ${b} gần nhất còn trống.`, p: a => `Hai viên giống nhau, vẫn nhảy 1 lần: tới ${a} gần nhất còn trống.`, o: a => `Có một mặt 6: Sói tiến 1 bước. Bạn vẫn được nhảy tới ${a}.`, t: 'Hai mặt 6! Sói tiến 2 bước, bạn hết lượt.' },
      en: { h: 'Try a roll', b: 'Roll the dice', s: 'Press the button to see if the Wolf moves, and where your goat can hop.', d: (a, b) => `The Wolf stays. Pick 1 die: hop to the nearest free ${a} or ${b}.`, p: a => `Two the same is still one hop: to the nearest free ${a}.`, o: a => `One 6: the Wolf moves 1 step. You still hop to the ${a}.`, t: 'Two 6s! The Wolf moves 2 steps and your turn ends.' }
    }
  }[P];
  const pic = k => `<img src="assets/lbcc/d_${K[k]}.webp" alt="${NM[lang()][k]}">`, face = n => n === 6 ? die(6) : `${die(n)}<img src="assets/vnt/ic${n}.webp" alt="" style="width:52px;margin-left:-18px;align-self:flex-end">`;
  const show = () => {
    const t = T[lang()], el = $('#tray'); if (!el) return; $('#tryH').textContent = t.h; $('#tryB').textContent = t.b;
    const r = F.last || (P === 've-nha-thoi' ? [3, 1] : [0, 1, 4]);
    el.innerHTML = r.map(P === 've-nha-thoi' ? face : pic).join('');
    if (!F.last) { $('#tryT').textContent = t.s; return }
    let m; if (P === 've-nha-thoi') { const [a, b] = r, c = PC[lang()]; m = a === 6 && b === 6 ? t.t : a === 6 || b === 6 ? t.o(c[a === 6 ? b : a]) : a === b ? t.p(c[a]) : t.d(c[a], c[b]) }
    else { const n = r.map(i => NM[lang()][i]), s = new Set(r); m = s.size === 1 ? t.t(n[0]) : s.size === 3 ? t.d(n) : (([x]) => t.p(NM[lang()][x], NM[lang()][r.find(i => i !== x)]))(r.filter((v, i) => r.indexOf(v) !== i)) }
    $('#tryT').textContent = m;
  };
  let busy = 0;
  F.roll = () => { if (busy) return; busy = 1; load(); play('roll', .8); const el = $('#tray'), vn = P === 've-nha-thoi', mk = () => vn ? [1 + R(6), 1 + R(6)] : [R(6), R(6), R(6)]; el.classList.add('go'); const iv = calm ? 0 : setInterval(() => { el.innerHTML = mk().map(vn ? die : pic).join('') }, 110); setTimeout(() => { clearInterval(iv); el.classList.remove('go'); F.last = mk(); show(); play('click'); busy = 0 }, calm ? 50 : 900) };
  document.addEventListener('click', e => { if (e.target.closest('#tryB')) F.roll(); const v = e.target.closest('[data-clip]'); if (v) { F.clip = v.dataset.clip; clips(true) } });

  const clips = go => { const L = window.CLIPS; if (!L || !$('#vid')) return; const c = L.find(x => x.id === F.clip) || L[0], ph = matchMedia('(max-width:600px) and (orientation:portrait)').matches && c.tall, v = $('#vid'), src = ph ? c.tall : c.src; $('.film').classList.toggle('tall', !!ph); if (v.getAttribute('src') !== src) { v.poster = src.replace('.mp4', '.webp'); v.src = src } $('#clipT').innerHTML = L.length > 1 ? L.map(x => `<button data-clip="${x.id}" aria-pressed="${x === c}">${esc(x[lang()])}</button>`).join('') : ''; if (go) v.play().catch(() => { }) };

  F.render = () => {
    mlab(); clips(); const g = F.data?.[lang()]; if (!g) return; const h = (id, x) => { const e = $(id); if (e) e.innerHTML = x };
    h('#fMeta', g.meta.map(m => `<li>${esc(m)}</li>`).join('')); h('#sH', esc(g.story_h)); h('#sStory', g.story.map(p => `<p class="big">${esc(p)}</p>`).join('')); h('#goal', esc(g.goal));
    h('#stp', g.steps.map(s => `<li><div class="pics2">${s.img.map(i => `<img src="${i}" alt="" loading="lazy">`).join('')}</div><h3>${esc(s.h)}</h3><p>${esc(s.p)}</p></li>`).join(''));
    h('#tabH', esc(g.tab_h)); h('#tab', g.tab.map(r => `<li class="${r.hot ? 'hot' : ''}"><span class="ic">${r.dice ? r.dice.map(die).join('') : r.ic.map(i => `<img src="${i}" alt="" loading="lazy">`).join('')}</span><b>${esc(r.h)}</b><p>${esc(r.p)}</p></li>`).join(''));
    h('#setup', g.setup.map(x => `<li>${esc(x)}</li>`).join('')); h('#ends', g.ends.map(x => `<div class="end"><img src="${x.img}" alt="" loading="lazy"><div><h3>${esc(x.h)}</h3><p>${esc(x.p)}</p></div></div>`).join('')); h('#tips', g.tips.map(([a, b]) => `<h3>${esc(a)}</h3><p>${esc(b)}</p>`).join(''));
    h('#cdH', esc(g.cards_h)); h('#cdP', esc(g.cards_p)); h('#cd', g.cards.map(([i, n]) => `<button type="button" data-zoom="${i}" aria-label="${esc(n)}"><img src="${i}" alt="${esc(n)}" loading="lazy"></button>`).join(''));
    h('#fH', esc(g.faq_h)); h('#fList', g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(''));
    const lu = $('#luat'); if (lu) lu.src = `assets/lbcc/luat_${lang()}.webp`; if (T) show();
  };

  /* the goat runs along the path as the page scrolls */
  const run = $('.run'), pw = $('.pathw'); if (run && pw && !calm) { const f = () => { const r = pw.getBoundingClientRect(), k = Math.max(0, Math.min(1, 1 - r.top / innerHeight)), n = 9, s = k * n, u = s % 1, x = (Math.floor(s) + Math.min(1, u * 1.6)) / n; run.style.transform = `translate(${x * (innerWidth - run.offsetWidth)}px,${-Math.sin(Math.min(1, u * 1.6) * Math.PI) * 46}px)` }; addEventListener('scroll', f, { passive: true }); f() }
})();
