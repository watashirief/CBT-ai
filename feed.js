// ===== Beranda ala feed, pengumuman, dan rapor hasil ujian mahasiswa =====
Object.assign(P, {
  mega: 'M3 10v4h3l8 4V6L6 10zM17 9a4 4 0 0 1 0 6',
  plus: 'M12 5v14M5 12h14',
  up: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  file: 'M6 3h9l4 4v14H6zM14 3v5h5',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  copy: 'M9 9h11v11H9zM5 15V4h11',
  chk: 'M5 13l4 4L19 7'
});

const same = o => !o.prodi || !me.prodi || o.prodi == me.prodi;
const roleName = r => r == 'adm' ? T('Admin / TU', 'Admin / Staff') : r == 'dsn' ? T('Dosen', 'Lecturer') : T('Mahasiswa', 'Student');
const lc = () => S.lang == 'en' ? 'en-US' : 'id-ID';
const fmtDl = d => { const x = new Date(d); return d && !isNaN(x) ? x.toLocaleString(lc(), { dateStyle: 'medium', timeStyle: 'short' }) : '-'; };
const fmtD = ts => { const x = new Date(ts); return ts && !isNaN(x) ? x.toLocaleDateString(lc(), { day: 'numeric', month: 'long', year: 'numeric' }) : '-'; };
const ago = ts => {
  if (!ts) return '';
  const s = (Date.now() - ts) / 1e3;
  return s < 60 ? T('baru saja', 'just now') : s < 3600 ? Math.floor(s / 60) + T(' mnt lalu', ' min ago') : s < 86400 ? Math.floor(s / 3600) + T(' jam lalu', ' h ago') : fmtD(ts);
};
const pills = (arr, cur, fn) => `<div class="pills">${arr.map(([k, l]) => `<button class="${k == cur ? 'on' : ''}" onclick="${fn}('${k}')">${l}</button>`).join('')}</div>`;

// status jendela presensi: 'belum' | 'buka' | 'selesai' | 'ditutup'
function absSt(a) {
  if (!a.open) return 'ditutup';
  if (!a.mulai || !a.selesai) return 'buka';
  const n = Date.now(), s = new Date(a.tgl + 'T' + a.mulai).getTime(), e = new Date(a.tgl + 'T' + a.selesai).getTime();
  if (isNaN(s) || isNaN(e)) return 'buka';
  return n < s ? 'belum' : n > e ? 'selesai' : 'buka';
}

// ---- Kumpulkan item feed sesuai peran ----
function feedItems() {
  const r = me.role, a = [];
  db.info.forEach(i => {
    const ok = r == 'adm'
      || (r == 'mhs' && ['semua', 'mhs'].includes(i.to) && (i.role == 'adm' || same(i)))
      || (r == 'dsn' && ((i.role == 'adm' && ['semua', 'dsn'].includes(i.to)) || (i.role == 'dsn' && i.by == me.nama)));
    if (ok) a.push({ k: 'info', id: i.id, ts: i.ts || 0, by: i.by, role: i.role, t: i.judul, b: i.isi, sc: i.role == 'dsn' ? i.prodi : '', own: i.role == r && i.by == me.nama, to: i.to });
  });
  if (r == 'mhs') {
    db.tugas.filter(same).forEach(g => a.push({ k: g.jenis == 'project' ? 'project' : 'tugas', ts: g.ts || 0, by: g.by || T('Dosen', 'Lecturer'), role: 'dsn', t: g.judul, b: (g.desk ? g.desk + '\n' : '') + T('Tenggat: ', 'Due: ') + fmtDl(g.dl), go: 'tugas' }));
    db.ujian.filter(same).forEach(u => a.push({ k: 'ujian', ts: u.ts || 0, by: u.by || T('Dosen', 'Lecturer'), role: 'dsn', t: u.judul, b: `${u.soal.length} ${T('soal', 'questions')} · ${u.detik}s/${T('soal', 'question')}. ${T('Masukkan token dari dosen di menu Ujian.', 'Enter the token from your lecturer in Exams.')}`, go: 'ujian' }));
    db.materi.filter(same).forEach(m => a.push({ k: 'materi', ts: m.ts || 0, by: m.by || T('Dosen', 'Lecturer'), role: 'dsn', t: m.judul, b: m.ring, go: 'materi' }));
    db.absen.filter(x => same(x) && absSt(x) == 'buka').forEach(x => a.push({ k: 'abs', id: x.id, ts: x.ts || 0, by: x.by || T('Dosen', 'Lecturer'), role: 'dsn', t: x.mk, b: x.mulai ? `${T('Presensi dibuka', 'Attendance open')} ${x.mulai}–${x.selesai}` : T('Presensi sedang dibuka', 'Attendance is open') }));
  }
  return a.sort((x, y) => y.ts - x.ts);
}

const KIND = () => ({
  info: [T('Informasi', 'Info'), 'mega', ''], tugas: [T('Tugas', 'Assignment'), 'tugas', 'warn'], project: ['Project', 'trans', 'warn'],
  ujian: [T('Ujian', 'Exam'), 'ujian', 'bad'], materi: [T('Materi', 'Material'), 'materi', 'ok'], abs: [T('Presensi', 'Attendance'), 'abs', 'ok']
});

function fItem(f) {
  const [lab, icon, cls] = KIND()[f.k];
  let acts = '';
  if (f.go) acts += `<button class="btn g s" onclick="go('${f.go}')">${T('Buka', 'Open')} →</button>`;
  if (f.k == 'abs') {
    const a = db.absen.find(x => x.id == f.id), cur = a?.hadir.find(h => h.nim == me.nim)?.st;
    acts += ['masuk', 'izin'].map(s => `<button class="btn s ${cur == s ? '' : 'g'}" onclick="absen('${f.id}','${s}')">${s == 'masuk' ? T('Hadir', 'Present') : T('Izin', 'Excused')}</button>`).join(' ');
    if (cur) acts += `<span class="tag ok">${ic('chk')} ${T('tercatat', 'recorded')}</span>`;
  }
  if (f.own) acts += `<button class="btn r s" onclick="delInfo('${f.id}')">${ic('trash')}</button>`;
  const to = f.k == 'info' && me.role == 'adm' ? `<span class="tag">${f.to == 'semua' ? T('Semua', 'Everyone') : f.to == 'dsn' ? T('Dosen', 'Lecturers') : T('Mahasiswa', 'Students')}</span>` : '';
  return `<article class="fi k-${f.k}">
    <div class="fi-h"><i class="av">${esc((f.by || '?')[0].toUpperCase())}</i>
      <div><b>${esc(f.by)}</b><small class="sub">${roleName(f.role)}${f.sc ? ' · ' + esc(f.sc) : ''}${f.ts ? ' · ' + ago(f.ts) : ''}</small></div>
      <span class="tag ${cls}">${ic(icon)} ${lab}</span></div>
    <h4>${esc(f.t)}</h4>${f.b ? `<p>${esc(f.b).replace(/\n/g, '<br>')}</p>` : ''}
    ${acts || to ? `<div class="fi-f">${to}${acts}</div>` : ''}
  </article>`;
}

function composer() {
  const adm = me.role == 'adm';
  return `<div class="composer">
    <div class="cm-h"><i class="av">${esc(me.nama[0].toUpperCase())}</i><b>${T('Bagikan informasi', 'Share an announcement')}</b></div>
    <input id="fi1" placeholder="${T('Judul informasi', 'Title')}">
    <textarea id="fi2" placeholder="${T('Tulis informasi untuk ', 'Write an announcement for ')}${adm ? T('dosen atau mahasiswa…', 'lecturers or students…') : T('mahasiswa…', 'students…')}"></textarea>
    <div class="cm-f"><select id="fi3">${adm
      ? `<option value="semua">${T('Untuk: Semua', 'To: Everyone')}</option><option value="mhs">${T('Untuk: Mahasiswa', 'To: Students')}</option><option value="dsn">${T('Untuk: Dosen', 'To: Lecturers')}</option>`
      : `<option value="prodi">${T('Mahasiswa prodi saya', 'My program students')}</option><option value="all">${T('Semua mahasiswa', 'All students')}</option>`}</select>
    <button class="btn s" onclick="postInfo()">${ic('mega')} ${T('Kirim', 'Post')}</button></div></div>`;
}
function postInfo() {
  const j = v('fi1'), b = $('#fi2').value.trim();
  if (!j) return toast(T('Isi judul informasi dulu', 'Enter a title first'), true);
  const sel = v('fi3'), it = { id: uid(), ts: Date.now(), by: me.nama, role: me.role, judul: j, isi: b };
  if (me.role == 'adm') it.to = sel;
  else { it.to = 'mhs'; if (sel == 'prodi') { it.prodi = me.prodi; it.fak = me.fak } }
  db.info.push(it); save(); toast(T('Informasi terkirim', 'Announcement posted')); render();
}
const delInfo = id => { db.info = db.info.filter(i => i.id != id); save(); render() };

V.home = () => {
  const fd = feedItems();
  const pend = me.role == 'adm' ? db.tagihan.filter(x => x.pend).length : me.role == 'dsn' ? db.hasil.filter(h => !h.ok).length : 0;
  const pv = me.role == 'adm' ? 'keu' : 'ujian';
  M(`
    <header class="top">
      <div>
        <span class="tag"><span class="live-dot"></span> ${roleName(me.role)}${me.prodi ? ' · ' + esc(me.prodi) : ''}${me.nim ? ' · ' + esc(me.nim) : ''}</span>
        <h2>${t('hi')}, ${esc(me.nama)} 👋</h2>
      </div>
      <div id="clk" class="clock"></div>
    </header>
    ${pend ? `<div class="alertbar" onclick="go('${pv}')">${ic('clock')} <b>${pend}</b> ${me.role == 'adm' ? T('pembayaran menunggu verifikasi', 'payments awaiting verification') : T('hasil ujian menunggu verifikasi', 'exam results awaiting verification')} <span>${T('Lihat', 'View')} →</span></div>` : ''}
    ${me.role != 'mhs' ? composer() : ''}
    <div class="feed">${fd.map(fItem).join('') || `<p class="sub emp">${me.role == 'mhs' ? T('Belum ada tugas atau informasi dari dosen dan admin.', 'No assignments or announcements yet.') : T('Belum ada informasi. Bagikan yang pertama!', 'No announcements yet. Post the first one!')}</p>`}</div>
  `);
  tick(); clk = setInterval(tick, 1000);
};

// ---- Ujian mahasiswa: token + rapor (ala TAK) ----
const HC = { A: '#16a34a', B: '#2563eb', C: '#d97706', D: '#ea580c', E: '#dc2626' };
const predikat = s => s >= 85 ? T('Sangat Baik', 'Excellent') : s >= 75 ? T('Baik', 'Good') : s >= 65 ? T('Cukup', 'Fair') : s >= 55 ? T('Kurang', 'Poor') : T('Perlu remedial', 'Needs remedial');
V.mhs_ujian = () => {
  if (ex) return runEx();
  const hs = db.hasil.filter(h => h.nim == me.nim).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const rows = hs.filter(h => h.ok).map(h => { const u = db.ujian.find(x => x.id == h.uid) || {}; const [hr, bt] = huruf(h.skor); return { ...h, sem: u.sem || 1, sks: u.sks || 3, hr, bt } });
  const avg = rows.length ? Math.round(rows.reduce((a, x) => a + x.skor, 0) / rows.length) : 0;
  M(`
    <h2>${t('ujian')}</h2>
    <div class="card tokenbox">
      <div><b>${T('Mulai ujian', 'Start an exam')}</b><small class="sub">${esc(me.nama)} · NIM ${esc(me.nim)}</small></div>
      <input id="e1" placeholder="${t('token')}" onkeydown="if(event.key=='Enter')startEx()" autocomplete="off">
      <button class="btn" onclick="startEx()">${t('start')}</button>
    </div>
    <div class="kpis">
      <div class="kpi"><small>${T('Ujian selesai', 'Exams taken')}</small><b>${hs.length}</b></div>
      <div class="kpi"><small>${T('Rata-rata skor', 'Average score')}</small><b>${rows.length ? avg : '-'}</b></div>
      <div class="kpi"><small>IPK</small><b>${rows.length ? ip(rows) : '-'}</b></div>
      <div class="kpi"><small>${T('Menunggu verifikasi', 'Pending')}</small><b>${hs.length - rows.length}</b></div>
    </div>
    <div class="sec-h"><h3>${T('Rapor Hasil Ujian', 'Exam Report Card')}</h3>${rows.length ? `<button class="btn g s" onclick="raporPdf()">${T('Unduh PDF', 'Download PDF')}</button>` : ''}</div>
    ${hs.length ? hs.map(h => {
      const u = db.ujian.find(x => x.id == h.uid) || {}, [hr, bt] = huruf(h.skor);
      return `<div class="rap">
        ${h.ok ? `<div class="ring" style="--p:${h.skor};--c:${HC[hr]}"><b>${h.skor}</b><small>${T('skor', 'score')}</small></div>` : `<div class="ring wait"><b>⏳</b></div>`}
        <div class="rap-b">
          <b>${esc(h.judul)}</b>
          <small class="sub">Sem ${u.sem || 1} · ${u.sks || 3} SKS · ${fmtD(h.ts)}</small>
          <div class="chips">
            <span class="tag ok">✔ ${h.benar ?? '-'} ${T('benar', 'correct')}</span><span class="tag bad">✖ ${h.salah ?? '-'} ${T('salah', 'wrong')}</span><span class="tag">— ${h.kosong ?? 0} ${T('kosong', 'blank')}</span>
            ${h.ok ? `<span class="tag" style="background:${HC[hr]}22;color:${HC[hr]}">${T('Huruf', 'Grade')} ${hr} (${bt.toFixed(2)})</span><span class="tag">${predikat(h.skor)}</span>` : `<span class="tag warn">${t('wait')}</span>`}
          </div>
        </div></div>`;
    }).join('') : `<p class="sub emp">${T('Belum ada hasil ujian. Setelah selesai, nilai tampil di sini seperti rapor.', 'No results yet. After you finish an exam the report appears here.')}</p>`}
  `);
};
function raporPdf() {
  const rows = db.hasil.filter(h => h.nim == me.nim && h.ok).map(h => { const u = db.ujian.find(x => x.id == h.uid) || {}; const [hr, bt] = huruf(h.skor); return { ...h, sem: u.sem || 1, sks: u.sks || 3, hr, bt } });
  toPdf(`<h2>Rapor Hasil Ujian</h2><p>${esc(me.nama)} · NIM ${esc(me.nim)}<br>${esc(me.fak)} / ${esc(me.prodi)}</p>` + reg(rows.map(x => ({ Ujian: x.judul, Sem: x.sem, SKS: x.sks, Benar: x.benar ?? '-', Salah: x.salah ?? '-', Skor: x.skor, Huruf: x.hr, Bobot: x.bt }))) + `<p><b>IPK: ${ip(rows)}</b></p>`);
}

// ---- Tugas mahasiswa (dengan deskripsi, filter prodi) ----
V.mhs_tugas = () => {
  const list = db.tugas.filter(same).slice().reverse();
  M(`<h2>${t('tugas')}</h2>${empty(list)}${list.map(g => {
    const j = db.jawab.find(j => j.tid == g.id && j.nim == me.nim), late = g.dl && new Date(g.dl) < new Date();
    return `<article class="cc"><div class="cc-h" style="cursor:default"><span class="cc-i">${ic(g.jenis == 'project' ? 'trans' : 'tugas')}</span>
      <div><b>${esc(g.judul)}</b><small class="sub">${esc(g.by || '')} · ${T('Tenggat', 'Due')} ${esc(fmtDl(g.dl))}</small></div>
      <span class="tag ${j ? 'ok' : late ? 'bad' : 'warn'}">${j ? T('Terkirim', 'Turned in') : late ? T('Terlambat', 'Late') : T('Ditugaskan', 'Assigned')}</span></div>
      <div class="cc-d">${g.desk ? `<p>${esc(g.desk)}</p>` : ''}
      ${j ? `<p>✅ ${T('Terkirim', 'Sent')} · ${j.nilai != null && j.nilai !== '' ? T('Nilai: ', 'Grade: ') + j.nilai : t('wait')}</p>`
        : late ? `<p>⛔ ${T('Deadline terlewat', 'Deadline passed')}</p>`
        : g.soal.map(nq).map((q, i) => `<p><b>${i + 1}.</b> ${esc(q.q)} <small class="sub">(${q.p} ${T('poin', 'pts')})</small></p>${q.ty == 'pg' ? `<select class="ans${g.id}">${q.o.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : `<textarea class="ans${g.id}"></textarea>`}`).join('') + `<button class="btn" onclick="sendTugas('${g.id}')">${t('submit')}</button>`}
      </div></article>`;
  }).join('')}`);
};
