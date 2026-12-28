/* Homepage decoration: reveal on scroll, light parallax, the "click" demo. */
(() => {
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  if (!calm && 'IntersectionObserver' in window) {
    root.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in', 'go'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.band .shd,.hgames,.hfigs,.band .two>*,.realbox,.hsteps>li,.bcard,#fList').forEach(el => {
      el.classList.add('rv');
      const sib = [...el.parentElement.children].filter(x => x.tagName === el.tagName);
      if (el.matches('li,.bcard')) el.style.setProperty('--d', sib.indexOf(el) * .1 + 's');
      io.observe(el);
    });
    // the scooter starts off to the left, so watch its resting place instead
    const sc = document.querySelector('.scooter'), box = document.querySelector('.buybox');
    if (sc && box) { const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { sc.classList.add('go'); o.disconnect() } }, { threshold: .2 }); o.observe(box) }

    const par = [...document.querySelectorAll('[data-par]')]; let tick = false;
    const run = () => { tick = false; const h = innerHeight; par.forEach(p => { const r = p.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > h + 200) return; p.style.translate = `0 ${((r.top + r.height / 2 - h / 2) * p.dataset.par).toFixed(1)}px` }) };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run) } }, { passive: true }); run();
  }

  const b = document.querySelector('.tach'); let ac, timer;
  const tick = (when, freq, vol) => { // short filtered noise burst, like a key switch
    const n = ac.sampleRate * .03 | 0, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2; g.gain.value = vol;
    s.connect(f).connect(g).connect(ac.destination); s.start(when);
  };
  b?.addEventListener('click', () => {
    try { ac = ac || new (window.AudioContext || webkitAudioContext)(); ac.resume(); tick(ac.currentTime, 3600, .9); tick(ac.currentTime + .07, 2200, .45) } catch (e) {}
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop', 'on');
    clearTimeout(timer); timer = setTimeout(() => b.classList.remove('on', 'pop'), 1300);
  });
})();
