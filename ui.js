// ===== Lapisan Tampilan Portal Akademik & CBT Kampus Modern (Ringan & Terintegrasi) =====
Object.assign(L.id, {
  tag: 'Sistem ujian berbasis komputer (CBT) dan portal akademik terpadu untuk mahasiswa, dosen, dan tata usaha.',
  f1: 'Pengawasan Kamera', f2: 'Token Ujian', f3: 'Auto Reading & Stabilo', demo: 'Halo, ini suara sistem CBT AI.'
});
Object.assign(L.en, {
  tag: 'Integrated computer-based test (CBT) and academic portal for students, lecturers, and administrative staff.',
  f1: 'Camera Proctoring', f2: 'Exam Token', f3: 'Auto Reading & Highlighter', demo: 'Hello, this is the CBT AI voice.'
});

const P = {
  home: 'M3 11.5 12 4l9 7.5M5 10v10h5v-6h4v6h5V10',
  tugas: 'M9 3h6v4H9zM8 5H5v16h14V5h-3M9 12h6M9 16h4',
  ujian: 'M5 3h10l4 4v14H5zM15 3v4h4M9 13l2 2 4-4',
  keu: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l2-3h12v3M16 14h2',
  kal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  materi: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M9 8h6',
  set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6',
  abs: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 11l2 2 4-4',
  trans: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14 7 21l5-3 5 3-1.5-7',
  bank: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  lap: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  out: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
  cap: 'M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20v-1a7 7 0 0 1 16 0v1',
  id: 'M3 5h18v14H3zM7 10h4M7 14h6M15 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  bldg: 'M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M9 7h2M13 7h2M9 11h2M13 11h2M9 15h6',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k] || P.home}"/></svg>`;
const go = n => { view = n; ex = null; render(); };
const RS = ['mhs', 'dsn', 'adm'];

// ---- Halaman Login Portal Akademik Modern ----
const lb = (id, l, icon, ph) => `
  <label class="fl">
    <span>${l} <span class="req">*</span></span>
    <div class="inp-wrap">
      ${ic(icon)}
      <input id="${id}" type="text" placeholder="${ph}" autocomplete="off">
    </div>
  </label>
`;

const ls = (id, l, icon, inner, extra = '') => `
  <label class="fl">
    <span>${l} <span class="req">*</span></span>
    <div class="inp-wrap">
      ${ic(icon)}
      <select id="${id}" ${extra}>${inner}</select>
    </div>
  </label>
`;
const fakSel = () => ls('a3', t('fak'), 'bldg', fakOpts(), `onchange="fakChg('a3','a4')"`);
const prodiSel = () => ls('a4', t('prodi'), 'book', prodiOpts(''), 'disabled');

const lfields = r => ({
  mhs:
    lb('a1', 'NIM', 'id', 'Contoh: 6726600004') +
    lb('a2', t('name'), 'user', 'Masukkan nama lengkap') +
    fakSel() + prodiSel(),
  dsn:
    lb('a2', t('name'), 'user', 'Masukkan nama lengkap dosen') +
    fakSel() + prodiSel(),
  adm:
    lb('a2', t('name'), 'user', 'Masukkan nama petugas') +
    ls('a5', t('jab'), 'bldg', '<option value="admin">Admin</option><option value="tu">TU</option>')
})[r];

const tools = () => `
  <button class="btn g s" onclick="S.lang=S.lang=='id'?'en':'id';render()">🌐 ${S.lang == 'id' ? 'Indonesia' : 'English'}</button>
  <button class="btn g s" onclick="S.theme=S.theme=='dark'?'light':'dark';render()">${S.theme == 'dark' ? '☀️ Terang' : '🌙 Gelap'}</button>
`;

function pickRole(r) {
  pick = r;
  const s = $('.seg');
  s.style.setProperty('--i', RS.indexOf(r));
  s.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', RS[i] == r));
  $('#lf').innerHTML = lfields(r);
  $('#lt').textContent = t('login') + ' · ' + t(r);
  $('#rbadge').innerHTML = `${ic(r == 'mhs' ? 'cap' : r == 'dsn' ? 'book' : 'bldg')} Portal ${t(r)}`;
  const hint = $('#lhint');
  if (hint) hint.classList.remove('show');
  const firstInput = $('#lf input');
  if (firstInput) firstInput.focus();
}

loginPage = function () {
  return `
    <main class="login">
      <section class="hero">
        <div class="hero-top">
          <span class="campus"><span class="live-dot"></span> Universitas Pancasakti Tegal</span>
          <span class="campus campus-gold">SIAKAD & CBT Terpadu</span>
        </div>

        <div class="hero-body">
          <div class="logo">${ic('cap')}</div>
          <h1>CBT AI</h1>
          <p>${t('tag')}</p>
          <ul>${['f1', 'f2', 'f3'].map(k => `<li>✦ ${t(k)}</li>`).join('')}</ul>
        </div>

        <div class="hero-foot">
          <div><b>3 Portal</b><span>Mahasiswa, Dosen, TU</span></div>
          <div><b>Ringan</b><span>Cepat di HP & Laptop</span></div>
        </div>
      </section>

      <section id="loginCard" class="glass lcard" onkeydown="if(event.key=='Enter')login()">
        <div class="seg sl" style="--n:3;--i:${RS.indexOf(pick)}">
          ${RS.map(r => `<button class="${r == pick ? 'on' : ''}" onclick="pickRole('${r}')">${t(r)}</button>`).join('')}
        </div>

        <div class="lcard-head">
          <div>
            <span id="rbadge" class="role-badge">${ic(pick == 'mhs' ? 'cap' : pick == 'dsn' ? 'book' : 'bldg')} Portal ${t(pick)}</span>
            <h2 id="lt">${t('login')} · ${t(pick)}</h2>
          </div>
        </div>

        <div id="lf">${lfields(pick)}</div>
        <div id="lhint" class="err-hint">⚠️ Harap isi semua kolom yang wajib diisi sebelum masuk!</div>

        <button class="btn big" onclick="login()">${t('login')} Sekarang →</button>
        <div class="tools">${tools()}</div>
      </section>
    </main>
  `;
};

const _lg = login;
login = function () {
  const reqIds = pick === 'mhs' ? ['a1', 'a2', 'a3', 'a4'] : pick === 'dsn' ? ['a2', 'a3', 'a4'] : ['a2', 'a5'];
  let firstEmpty = null;

  reqIds.forEach(id => {
    const el = $('#' + id);
    if (!el) return;
    if (!el.value.trim()) {
      el.classList.remove('inv');
      void el.offsetWidth;
      el.classList.add('inv');
      if (!firstEmpty) firstEmpty = el;
    } else {
      el.classList.remove('inv');
    }
  });

  if (firstEmpty) {
    const card = $('#loginCard');
    if (card) {
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
    }
    const hint = $('#lhint');
    if (hint) hint.classList.add('show');
    toast('Lengkapi semua kolom terlebih dahulu!', true);
    firstEmpty.focus();
    return;
  }

  _lg();
  toast('Selamat datang, ' + me.nama + '!');
};

addEventListener('input', e => {
  e.target.classList?.remove('inv');
  const hint = $('#lhint');
  if (hint && !document.querySelector('#lf .inv')) hint.classList.remove('show');
});

// ---- Kerangka Dashboard ----
shell = function () {
  return `
    <div class="shell">
      <aside class="glass side">
        <div class="brand">
          <span class="logo">${ic('cap')}</span>
          <div>
            <div>CBT AI</div>
            <small class="sub" style="font-size:0.68em;font-weight:600">Portal Akademik</small>
          </div>
        </div>
        <nav>
          ${nav[me.role].map(n => `<button class="${view == n ? 'on' : ''}" onclick="go('${n}')">${ic(n)}<span>${t(n)}</span></button>`).join('')}
        </nav>
        <div class="who">
          <i>${esc((me.nama.trim()[0] || '?').toUpperCase())}</i>
          <div>
            <b>${esc(me.nama)}</b>
            <small>${t(me.role)}</small>
          </div>
          <button class="ib" onclick="logout()" title="${t('out')}" aria-label="${t('out')}">${ic('out')}</button>
        </div>
      </aside>
      <section class="glass main" id="m"></section>
    </div>
  `;
};

// ---- Beranda dengan Sistem Block & Akses Cepat ----
tick = () => {
  const c = $('#clk');
  if (!c) return;
  const d = new Date(), l = S.lang == 'id' ? 'id-ID' : 'en-US';
  c.innerHTML = `<b>${d.toLocaleTimeString(l, { hour12: false })}</b><small>${d.toLocaleDateString(l, { dateStyle: 'full' })}</small>`;
};

const absBox = () => db.absen.filter(a => a.open).map(a => `
  <div class="block-item" style="margin:12px 0">
    <div class="row">
      <span class="ico">${ic('abs')}</span>
      <div>
        <b>${esc(a.mk)}</b>
        <small class="sub">${t('pres')} sedang dibuka</small>
      </div>
      <div class="acts">
        ${['masuk', 'izin', 'alfa'].map(s => `<button class="btn s g" onclick="absen('${a.id}','${s}')">${s}</button>`).join('')}
      </div>
    </div>
  </div>
`).join('');

V.home = () => {
  const quickMenus = nav[me.role].filter(x => x !== 'home' && x !== 'set');
  M(`
    <header class="top">
      <div>
        <span class="tag" style="margin-bottom:6px"><span class="live-dot"></span> ${t(me.role)}${me.prodi ? ' · ' + esc(me.prodi) : ''}${me.nim ? ' · ' + esc(me.nim) : ''}</span>
        <h2>${t('hi')}, ${esc(me.nama)} 👋</h2>
      </div>
      <div id="clk" class="clock"></div>
    </header>

    <div class="stats">
      ${[['materi', db.materi.length], ['tugas', db.tugas.length], ['ujian', db.ujian.length], ['bank', db.bank.length]].map(([k, n]) => `
        <div class="stat" onclick="go('${k == 'bank' && me.role != 'dsn' ? 'ujian' : k}')">
          <span class="ico">${ic(k)}</span>
          <b>${n}</b>
          <small>${t(k)}</small>
        </div>
      `).join('')}
    </div>

    <h3 style="margin-top:16px">⚡ Akses Cepat Portal</h3>
    <div class="qblocks">
      ${quickMenus.map(mKey => `
        <button class="qblock" onclick="go('${mKey}')">
          <span class="ico">${ic(mKey)}</span>
          <span>${t(mKey)}</span>
        </button>
      `).join('')}
    </div>

    ${me.role == 'mhs' ? absBox() : ''}
  `);
  tick();
  clk = setInterval(tick, 1000);
};

// ---- Kalender & Agenda Interaktif ----
let calDate = new Date();
let selDateStr = new Date().toISOString().slice(0, 10);

function chMonth(delta) {
  calDate = new Date(calDate.getFullYear(), calDate.getMonth() + delta, 1);
  render();
}
function pickDay(ds) {
  selDateStr = ds;
  render();
}
function addAgenda() {
  const title = v('agTitle');
  if (!title) return toast('Isi judul catatan/agenda dulu!', true);
  db.agenda = db.agenda || [];
  db.agenda.push({ id: uid(), date: selDateStr, title, owner: me.nama });
  save();
  toast('Agenda ditambahkan ke kalender!');
  render();
}
function delAgenda(id) {
  db.agenda = (db.agenda || []).filter(a => a.id !== id);
  save();
  render();
}

V.mhs_kal = () => {
  const y = calDate.getFullYear();
  const m = calDate.getMonth();
  const firstDay = new Date(y, m, 1).getDay();
  const totalDays = new Date(y, m + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);
  const locale = S.lang == 'id' ? 'id-ID' : 'en-US';
  const monthTitle = calDate.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const weekdays = S.lang == 'id' ? ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  let cells = '';
  for (let i = 0; i < firstDay; i++) cells += `<div class="cal-day empty"></div>`;
  for (let d = 1; d <= totalDays; d++) {
    const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dow = new Date(y, m, d).getDay();
    const hasTk = db.tugas.some(g => (g.dl || '').startsWith(ds));
    const hasAg = (db.agenda || []).some(a => a.date === ds);
    const cls = [
      'cal-day',
      dow === 0 ? 'sun' : '',
      ds === todayStr ? 'today' : '',
      ds === selDateStr ? 'sel' : ''
    ].filter(Boolean).join(' ');
    cells += `
      <button class="${cls}" onclick="pickDay('${ds}')">
        <span>${d}</span>
        <span class="cal-dots">
          ${hasTk ? '<i class="dot-tk"></i>' : ''}
          ${hasAg ? '<i class="dot-ag"></i>' : ''}
        </span>
      </button>
    `;
  }

  const dayTugas = db.tugas.filter(g => (g.dl || '').startsWith(selDateStr));
  const dayAgenda = (db.agenda || []).filter(a => a.date === selDateStr);

  M(`
    <header class="top">
      <div>
        <h2> ${t('kal')}</h2>
        <small class="sub">Pantau deadline tugas, jadwal ujian, & catatan pribadi</small>
      </div>
      <div id="clk" class="clock"></div>
    </header>

    <div class="cal-layout" style="margin-top:16px">
      <div class="cal-box">
        <div class="cal-head">
          <div class="cal-title">${monthTitle}</div>
          <div class="cal-nav">
            <button class="cal-btn" onclick="chMonth(-1)" title="Bulan sebelumnya">‹</button>
            <button class="btn g s" onclick="calDate=new Date();selDateStr=new Date().toISOString().slice(0,10);render()">Hari Ini</button>
            <button class="cal-btn" onclick="chMonth(1)" title="Bulan berikutnya">›</button>
          </div>
        </div>
        <div class="cal-weekdays">${weekdays.map(w => `<span>${w}</span>`).join('')}</div>
        <div class="cal-days">${cells}</div>
        <div class="cal-legend">
          <span><i class="dot-tk"></i> Deadline Tugas</span>
          <span><i class="dot-ag"></i> Catatan Pribadi</span>
        </div>
      </div>

      <div class="agenda-card">
        <div>
          <span class="tag">Tanggal Dipilih: ${selDateStr}</span>
          <h3 style="margin-top:8px">Agenda & Jadwal</h3>
        </div>
        <div style="display:flex;gap:8px">
          <input id="agTitle" placeholder="Tambah catatan di tanggal ini..." onkeydown="if(event.key=='Enter')addAgenda()">
          <button class="btn s" onclick="addAgenda()">+</button>
        </div>
        ${dayTugas.map(g => `<div class="agenda-item"><div><b>📌 ${esc(g.judul)}</b><br><small class="sub">Deadline: ${esc(g.dl)}</small></div><span class="tag warn">Tugas</span></div>`).join('')}
        ${dayAgenda.map(a => `<div class="agenda-item"><div><b>✨ ${esc(a.title)}</b><br><small class="sub">Catatan</small></div><button class="btn r s" onclick="delAgenda('${a.id}')">✕</button></div>`).join('')}
        ${!dayTugas.length && !dayAgenda.length ? `<p class="sub">Tidak ada jadwal atau catatan pada tanggal ini.</p>` : ''}
        <hr>
        <b> Daftar Ujian Aktif (${db.ujian.length})</b>
        ${db.ujian.length ? db.ujian.map(u => `<div class="agenda-item"><span>${esc(u.judul)}</span><span class="tag">${u.soal.length} soal</span></div>`).join('') : `<small class="sub">Belum ada ujian tersedia.</small>`}
      </div>
    </div>
  `);
  tick();
  clk = setInterval(tick, 1000);
};

// ---- Pengaturan (Sistem Block) ----
const demo = () => {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t('demo')), vc = VOICES[S.voice];
  u.rate = vc[2];
  u.pitch = vc[1];
  u.lang = S.lang == 'id' ? 'id-ID' : 'en-US';
  speechSynthesis.speak(u);
};
const setv = (k, x) => { S[k] = k == 'voice' ? +x : x; render(); if (k == 'voice') demo(); };
const seg = (k, a) => `<div class="seg">${a.map(([x, l]) => `<button class="${S[k] == x ? 'on' : ''}" onclick="setv('${k}','${x}')">${l}</button>`).join('')}</div>`;
V.mhs_set = V.dsn_set = V.adm_set = () => M(`
  <h2>${t('set')}</h2>
  <div class="block-grid">
    <div class="block-item"><b> ${t('theme')}</b>${seg('theme', [['light', t('light')], ['dark', t('dark')]])}</div>
    <div class="block-item"><b> ${t('lang')}</b>${seg('lang', [['id', 'Indonesia'], ['en', 'English']])}</div>
    <div class="block-item"><b> ${t('font')}</b>${seg('font', [['s', t('sm')], ['m', t('md')], ['l', t('lg')]])}</div>
    <div class="block-item"><b> ${t('voice')}</b>${seg('voice', VOICES.map((x, i) => [i, x[0]]))}</div>
  </div>
  <div style="margin-top:14px">
    <button class="btn r" onclick="logout()">${ic('out')} ${t('out')}</button>
  </div>
`);

// ---- Mode fokus saat ujian ----
const _re = runEx;
runEx = function () {
  _re();
  $('.shell')?.classList.toggle('focus', !!ex);
};

render();
