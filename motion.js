// ===== Lapisan animasi ringan: splash, login, efek air, transisi halaman, scroll, klik =====
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  let lastKey = '', lastAuth = false, io = null, introDone = false, splashOn = false;

  // ---- Splash pembuka ----
  function splash() {
    const el = document.createElement('div');
    el.id = 'splash';
    el.innerHTML = `<div class="sp-img"></div><div class="sp-c">
      <div class="sp-t"><span><i>CBT</i></span><span><i>AI</i></span></div>
      <div class="sp-r"><span>Ujian</span><span>Tugas</span><span>Presensi</span><span>Keuangan</span></div>
      <small class="sp-sub">Universitas Pancasakti Tegal</small></div>
      <button class="sp-skip" type="button">${T('Lewati', 'Skip')}</button>`;
    document.body.appendChild(el);
    splashOn = true;
    const lg = document.querySelector('.login');
    lg?.style.setProperty('--first-d', '2.85s');
    let gone = false;
    const end = () => { if (gone) return; gone = true; el.remove(); splashOn = false };
    el.addEventListener('animationend', e => { if (e.animationName == 'spOut') end() });
    el.addEventListener('click', () => {
      el.classList.add('skip');
      document.querySelector('.login')?.style.setProperty('--first-d', '.25s');
    });
    setTimeout(end, 4200);
    sessionStorage.cbtai_splash = '1';
  }

  // ---- Efek air di bawah kursor (hanya halaman login) ----
  const fx = { c: null, x: null, rip: [], raf: 0, last: 0, lx: -99, ly: -99 };
  function fxOn() {
    if (fx.c || reduce || !fine) return;
    const c = fx.c = document.createElement('canvas');
    c.id = 'fx'; document.body.appendChild(c);
    fx.x = c.getContext('2d');
    fxSize();
    addEventListener('resize', fxSize);
    addEventListener('pointermove', fxMove, { passive: true });
    addEventListener('pointerdown', fxDown, { passive: true });
  }
  function fxOff() {
    if (!fx.c) return;
    removeEventListener('resize', fxSize); removeEventListener('pointermove', fxMove); removeEventListener('pointerdown', fxDown);
    cancelAnimationFrame(fx.raf); fx.raf = 0; fx.rip = []; fx.c.remove(); fx.c = null;
  }
  function fxSize() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    fx.c.width = innerWidth * d; fx.c.height = innerHeight * d; fx.d = d;
  }
  function spawn(x, y, big) {
    if (fx.rip.length > 14) fx.rip.shift();
    fx.rip.push({ x, y, t: performance.now(), dur: big ? 1500 : 1100, max: big ? 150 : 78, a: big ? .8 : .55 });
    if (!fx.raf) fx.raf = requestAnimationFrame(fxLoop);
  }
  function fxMove(e) {
    if (e.pointerType != 'mouse') return;
    const t = performance.now();
    if (t - fx.last < 50 || Math.hypot(e.clientX - fx.lx, e.clientY - fx.ly) < 30) return;
    fx.last = t; fx.lx = e.clientX; fx.ly = e.clientY;
    spawn(e.clientX, e.clientY, false);
  }
  const fxDown = e => { if (e.pointerType == 'mouse') spawn(e.clientX, e.clientY, true) };
  function fxLoop(now) {
    const { x, d } = fx; x.clearRect(0, 0, fx.c.width, fx.c.height);
    fx.rip = fx.rip.filter(r => now - r.t < r.dur);
    for (const r of fx.rip) {
      const k = (now - r.t) / r.dur, e = 1 - Math.pow(1 - k, 3), a = Math.pow(1 - k, 1.6) * r.a, R = (10 + r.max * e) * d;
      const g = x.createRadialGradient(r.x * d, r.y * d, R * .55, r.x * d, r.y * d, R);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(150,200,255,${a * .22})`);
      x.fillStyle = g; x.beginPath(); x.arc(r.x * d, r.y * d, R, 0, 7); x.fill();
      x.lineWidth = 1.6 * d; x.strokeStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.arc(r.x * d, r.y * d, R, 0, 7); x.stroke();
      x.lineWidth = 1.2 * d; x.strokeStyle = `rgba(10,111,224,${a * .55})`; x.beginPath(); x.arc(r.x * d, r.y * d, R * .72 + d, 0, 7); x.stroke();
    }
    fx.raf = fx.rip.length ? requestAnimationFrame(fxLoop) : 0;
  }

  // ---- Login: judul per kata, progres pengisian ----
  function loginSetup() {
    const lg = document.querySelector('.login');
    if (!lg) return;
    if (!introDone) {
      lg.classList.add('first');
      if (!splashOn) lg.style.setProperty('--first-d', '0s');
      introDone = true;
      setTimeout(() => lg.classList.remove('first'), 4600);
    }
    const h = lg.querySelector('.hero h1');
    if (h && !h.querySelector('.wd')) h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="wd"><span>${w}</span></span>`).join(' ');
    const lf = lg.querySelector('#lf');
    if (lf && !lg.querySelector('.lprog')) lf.insertAdjacentHTML('beforebegin', '<div class="lprog" aria-hidden="true"><div><i></i></div><span>0/0</span></div>');
    lp();
  }
  function lp() {
    const bar = document.querySelector('.lprog'); if (!bar) return;
    const f = [...document.querySelectorAll('#lf input, #lf select')], n = f.length, k = f.filter(e => e.value.trim()).length;
    bar.querySelector('i').style.transform = `scaleX(${n ? k / n : 0})`;
    bar.querySelector('span').textContent = k + '/' + n;
    bar.classList.toggle('full', n > 0 && k == n);
    const b = document.querySelector('.lcard .btn.big');
    if (b) { const was = b.classList.contains('ready'); b.classList.toggle('ready', n > 0 && k == n); if (was && k != n) b.classList.remove('ready') }
  }
  addEventListener('input', e => { if (e.target.closest?.('#lf')) lp() });
  addEventListener('change', e => { if (e.target.closest?.('#lf')) setTimeout(lp, 0) });
  const _pr = pickRole; pickRole = function (r) { _pr(r); lp() };

  // ---- Indikator menu yang meluncur ----
  function navInd() {
    const nav = document.querySelector('.side nav'); if (!nav) { window._navY = null; return }
    const on = nav.querySelector('button.on'); if (!on) return;
    const ind = document.createElement('i'); ind.className = 'nav-ind'; nav.prepend(ind);
    const y = on.offsetTop, prev = window._navY;
    ind.style.height = on.offsetHeight + 'px';
    ind.style.transition = 'none';
    ind.style.transform = `translateY(${prev ?? y}px)`;
    if (prev != null && prev !== y && !reduce) {
      void ind.offsetWidth; ind.style.transition = '';
      requestAnimationFrame(() => { ind.style.transform = `translateY(${y}px)` });
    } else { ind.style.transform = `translateY(${y}px)`; requestAnimationFrame(() => { ind.style.transition = '' }) }
    window._navY = y;
  }

  // ---- Angka naik (count-up) ----
  function countUp(root) {
    root.querySelectorAll('.kpi b, .cc-n b, .cr-stat b').forEach(el => {
      const t = el.textContent.trim();
      if (!/^\d+$/.test(t)) return;
      const n = +t; if (n < 1 || n > 9999) return;
      const t0 = performance.now(), dur = 700;
      const step = now => { const k = Math.min((now - t0) / dur, 1); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step) };
      el.textContent = '0'; requestAnimationFrame(step);
    });
  }

  // ---- Muncul saat scroll ----
  function reveal(root) {
    io?.disconnect(); io = null;
    if (reduce || !root || !('IntersectionObserver' in window)) return;
    const vh = innerHeight;
    const els = [...root.querySelectorAll('.fi, .cc, .rap, .card, .kpi, .qc')].filter(e => e.getBoundingClientRect().top > vh * .92);
    if (!els.length) return;
    io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.remove('rv'); en.target.classList.add('rv-in'); io.unobserve(en.target);
    }), { threshold: .1, rootMargin: '0px 0px -6% 0px' });
    els.forEach(e => { e.classList.add('rv'); io.observe(e) });
  }

  // ---- Progres scroll ----
  let sp = null, ticking = false;
  const onScroll = () => {
    if (ticking || !sp) return; ticking = true;
    requestAnimationFrame(() => { ticking = false; if (!sp) return; const h = document.documentElement.scrollHeight - innerHeight; sp.style.transform = `scaleX(${h > 0 ? Math.min(scrollY / h, 1) : 0})` });
  };
  addEventListener('scroll', onScroll, { passive: true });

  // ---- Efek klik (ripple) ----
  addEventListener('pointerdown', e => {
    if (reduce) return;
    const el = e.target.closest?.('.btn, .pills button, .token, .cal-day, .cc-h');
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, p = document.createElement('span');
    p.className = 'rip'; p.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    el.appendChild(p); setTimeout(() => p.remove(), 650);
  }, { passive: true });

  // ---- Bungkus render() ----
  const _render = render;
  render = function () {
    const key = me ? me.role + '|' + view : 'login', changed = key !== lastKey, fromLogin = !lastAuth && !!me;
    _render();
    post(changed, fromLogin);
    lastKey = key; lastAuth = !!me;
  };
  function post(changed, fromLogin) {
    if (!me) { loginSetup(); fxOn(); sp?.remove(); sp = null; window._navY = null; return }
    fxOff();
    if (!sp) { sp = document.createElement('div'); sp.id = 'sprog'; document.body.appendChild(sp); onScroll() }
    navInd();
    const m = document.getElementById('m'); if (!m) return;
    if (fromLogin && !reduce) { const sh = document.querySelector('.shell'); sh?.classList.add('enter'); setTimeout(() => sh?.classList.remove('enter'), 1200) }
    if (changed && !reduce) {
      m.classList.remove('pg-in');
      [...m.children].slice(0, 10).forEach((c, i) => c.style.setProperty('--i', i));
      void m.offsetWidth; m.classList.add('pg-in');
      countUp(m);
      if (!fromLogin) scrollTo({ top: 0, behavior: 'smooth' });
    }
    reveal(m);
  }

  if (!me && !reduce && !sessionStorage.cbtai_splash) { render(); splash() } else render();
})();
