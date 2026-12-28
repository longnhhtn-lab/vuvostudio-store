/* Clips that play by themselves (always muted, as browsers require): the reel at the top of the store front, and every other clip when it is on screen.
   Only one runs at a time. Nothing starts for visitors who ask for reduced motion or data saving. */
(() => {
  const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lang = () => document.documentElement.lang === 'en' ? 'en' : 'vi', T = { vi: { on: 'Bật tiếng', off: 'Tắt tiếng', play: 'Chạy clip', buy: 'Xem bộ này' }, en: { on: 'Sound on', off: 'Mute', play: 'Play clip', buy: 'See this set' } };
  const auto = !matchMedia('(prefers-reduced-motion:reduce)').matches && !navigator.connection?.saveData, tall = matchMedia('(max-width:600px) and (orientation:portrait)');
  const hold = v => { if (!v.paused) { v._me = 1; v.pause() } }, go = v => { const p = v.play(); p?.catch(() => { v._no = (v._no || 0) + 1; v.closest('.reel')?.classList.add('blk') }) };

  /* ---- reel ---- */
  const el = $('#reel'), L = window.REEL || []; let i = 0, v;
  const src = c => tall.matches && c.tall || c.src, set = (k, play) => { i = (k + L.length) % L.length; const c = L[i], s = src(c); v.poster = s.replace('.mp4', '.webp'); v.src = s; el.style.setProperty('--ps', `url("${new URL(v.poster, location.href)}")`); v._u = 0; v._no = 0; label(); if (play) go(v) };
  const label = () => { const c = L[i], t = T[lang()]; el.querySelector('.rgo').href = c.page; el.querySelector('.rgo').textContent = `${c.set} · ${t.buy}`; el.querySelector('.rsn span').textContent = v.muted ? t.on : t.off; el.querySelector('.rsn').setAttribute('aria-pressed', !v.muted); el.querySelector('.rpl').setAttribute('aria-label', t.play); el.querySelectorAll('.rth button').forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.querySelector('span').textContent = L[k][lang()] }) };
  if (el && L.length) {
    el.innerHTML = `<figure class="rfr"><video muted playsinline preload="none"></video><button type="button" class="rpl"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg></button><button type="button" class="rsn"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path class="w" d="M16 8.5a5 5 0 010 7M18.5 6a8.500 8.500 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="x" d="M16 9.500l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span></span></button><a class="rgo"></a></figure><div class="rth">${L.map((c, k) => `<button type="button" data-reel="${k}"><img src="${c.src.replace('.mp4', '.webp')}" alt="" width="1280" height="720"><i></i><span></span></button>`).join('')}</div>`;
    v = el.querySelector('video'); v.muted = true; set(0);
    v.addEventListener('ended', () => set(i + 1, true)); v.addEventListener('playing', () => el.classList.remove('blk', 'off'));
    v.addEventListener('timeupdate', () => el.querySelectorAll('.rth i')[i].style.setProperty('--p', v.duration ? v.currentTime / v.duration : 0));
    v.addEventListener('volumechange', label); tall.addEventListener?.('change', () => set(i, !v.paused));
    const flip = () => { if (v.paused) { v._u = 0; go(v) } else { v.pause(); el.classList.add('off') } };
    el.addEventListener('click', e => { const b = e.target.closest('[data-reel]'); if (b) { el.querySelectorAll('.rth i').forEach(x => x.style.setProperty('--p', 0)); set(+b.dataset.reel, true) } else if (e.target.closest('.rsn')) { v.muted = !v.muted; if (!v.muted) v.volume = 1; if (v.paused) { v._u = 0; go(v) } } else if (e.target.closest('.rpl') || e.target === v) flip() });
    if (!auto) el.classList.add('blk');
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  /* ---- everything else ---- */
  const all = [...document.querySelectorAll('main video')]; if (!all.length) return;
  all.forEach(x => {
    if (auto) x.muted = true;
    x.addEventListener('pause', () => { if (x._me) x._me = 0; else if (!x.ended) x._u = 1 }); x.addEventListener('play', () => { x._u = 0; x._me = 0 });
    if (x !== v) x.addEventListener('ended', () => { const b = [...document.querySelectorAll('[data-clip]')], k = b.findIndex(y => y.getAttribute('aria-pressed') === 'true'); if (x.id === 'vid' && b.length > 1) b[(k + 1) % b.length].click(); else x._u = 1 });
  });
  if (!auto) return;
  const seen = x => { const r = x.getBoundingClientRect(), h = Math.min(innerHeight, r.bottom) - Math.max(0, r.top); return r.height ? h / Math.min(r.height, innerHeight) : 0 };
  const sync = () => { const busy = document.hidden || !($('#modal')?.hidden ?? true); let best = null, m = .45; if (!busy) all.forEach(x => { const s = seen(x); if (s > m) { m = s; best = x } }); all.forEach(x => { if (x !== best) hold(x) }); if (best && best.paused && !best._u && (best._no || 0) < 2) go(best) };
  setInterval(sync, 700); document.addEventListener('visibilitychange', sync); addEventListener('load', sync); sync();
})();
