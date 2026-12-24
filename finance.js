// ===== Keuangan (UKT / ujian / tagihan lain, nota) dan Laporan grafik beranimasi =====
const jg = x => /ukt|spp/i.test(x.jenis) ? 'UKT' : /tes|ujian|uts|uas/i.test(x.jenis) ? 'Ujian' : 'Lain';
const stCls = s => s == 'lunas' ? 'ok' : s == 'ditolak' ? 'bad' : s == 'belum' ? 'warn' : '';
const sisa = x => Math.max((x.total || 0) - (x.bayar || 0), 0);
const mineT = x => me.role == 'dsn' ? (x.role == 'dsn' && x.nama == me.nama) : (x.role != 'dsn' && x.nim == me.nim && x.nama == me.nama);
let kTab = 'semua', kq = '', kForm = 0;
const kfx = () => { const q = kq.toLowerCase(); return db.tagihan.filter(x => (kTab == 'semua' || jg(x) == kTab) && (fk == 'semua' || (fk == 'utang' ? sisa(x) > 0 : x.st == fk)) && (!q || (x.nama + ' ' + (x.nim || '') + ' ' + x.jenis).toLowerCase().includes(q))) };
const kTabs = () => [['semua', T('Semua', 'All')], ['UKT', 'UKT'], ['Ujian', T('Biaya Ujian', 'Exam fees')], ['Lain', T('Lainnya', 'Other')]];
const kSet = k => { kTab = k; render() };
const jenisIsi = () => `<option>UKT</option><option>Biaya Ujian</option><option>Praktikum</option><option>Wisuda</option><option value="__x">${T('Lainnya (ketik sendiri)…', 'Other (type)…')}</option>`;

// ---- Penagihan oleh admin ----
function kfUpd() {
  const role = v('k4'), sc = v('k5'), L2 = role == 'dsn' ? db.dsn : db.mhs;
  $('#kgf').style.display = sc == 'fak' || sc == 'prodi' ? '' : 'none';
  $('#k7').style.display = sc == 'prodi' ? '' : 'none';
  $('#kgo').style.display = sc == 'orang' ? '' : 'none';
  $('#k8').innerHTML = L2.map(m => `<option value="${esc(m.nim || m.nama)}">${esc(m.nama)}${m.nim ? ' · ' + esc(m.nim) : ''}</option>`).join('') || '<option value="">-</option>';
}
function addBill() {
  const role = v('k4'), sc = v('k5'), jn = v('k1') == '__x' ? v('k1x') : v('k1'), nom = +v('k2');
  if (!jn || !(nom > 0)) return toast(T('Isi jenis tagihan dan nominal', 'Enter bill type and amount'), true);
  let L2 = role == 'dsn' ? db.dsn : db.mhs;
  if (sc == 'fak') L2 = L2.filter(m => m.fak == v('k6'));
  if (sc == 'prodi') L2 = L2.filter(m => m.prodi == v('k7'));
  if (sc == 'orang') L2 = L2.filter(m => (m.nim || m.nama) == v('k8'));
  if (!L2.length) return toast(T('Tidak ada penerima yang cocok. Mahasiswa/dosen harus login minimal sekali agar terdaftar.', 'No matching recipients. Students/lecturers must sign in once to be registered.'), true);
  L2.forEach(m => db.tagihan.push({ id: uid(), role, nim: m.nim || '', nama: m.nama, fak: m.fak, prodi: m.prodi, jenis: jn, total: nom, bayar: 0, st: 'belum', dl: v('k3'), ts: Date.now(), riw: [] }));
  save(); kForm = 0; render(); toast(`${L2.length} ${T('tagihan dibuat', 'bills created')}`);
}
valid = function (id, ok) {
  const x = db.tagihan.find(x => x.id == id);
  if (ok) { x.bayar += x.pend; (x.riw = x.riw || []).push({ ts: Date.now(), nom: x.pend }); x.st = x.bayar >= x.total ? 'lunas' : 'setengah' }
  else x.st = x.bayar > 0 ? 'setengah' : 'ditolak';
  delete x.pend; save(); render();
};
const delBill = id => { if (confirm(T('Hapus tagihan ini?', 'Delete this bill?'))) del('tagihan', id) };

// ---- Nota / invoice ----
function notaHtml(id) {
  const x = db.tagihan.find(y => y.id == id), no = 'INV/' + new Date(x.ts || Date.now()).getFullYear() + '/' + x.id.toUpperCase();
  const riw = (x.riw && x.riw.length ? x.riw : [{ ts: x.ts, nom: x.bayar }]).map((r, i) => ({ '#': i + 1, Tanggal: fmtD(r.ts), Keterangan: x.jenis, Jumlah: rp(r.nom) }));
  return `<div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0b5ed7;padding-bottom:8px"><div><b style="font-size:1.15em">Universitas Pancasakti Tegal</b><br><small>Biro Keuangan · CBT AI</small></div><div style="text-align:right"><b>NOTA PEMBAYARAN</b><br><small>${no}</small></div></div>
    <p>Diterima dari: <b>${esc(x.nama)}</b>${x.nim ? ' · NIM ' + esc(x.nim) : ' (Dosen)'}<br>${esc(x.fak || '')} ${x.prodi ? '/ ' + esc(x.prodi) : ''}<br>Untuk pembayaran: <b>${esc(x.jenis)}</b></p>
    ${reg(riw)}
    <p>Total tagihan: ${rp(x.total)}<br>Total dibayar: <b>${rp(x.bayar)}</b><br>Sisa: ${rp(sisa(x))}</p>
    <h3 style="color:${x.st == 'lunas' ? '#15803d' : '#d97706'};border:2px solid;display:inline-block;padding:2px 14px;border-radius:8px;transform:rotate(-4deg)">${x.st == 'lunas' ? 'LUNAS' : 'SEBAGIAN'}</h3>
    <p><small>Dicetak ${fmtD(Date.now())}. Dokumen ini sah tanpa tanda tangan.</small></p>`;
}
function showNota(id) {
  document.querySelector('.modal')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" onclick="if(event.target==this)this.remove()"><div class="sheet">${notaHtml(id)}
    <div class="cp-f no-print"><button class="btn g s" onclick="toWord('nota_${id}',notaHtml('${id}'))">Word</button><button class="btn s" onclick="toPdf(notaHtml('${id}'))">PDF / ${T('Cetak', 'Print')}</button><button class="btn r s" onclick="this.closest('.modal').remove()">${T('Tutup', 'Close')}</button></div></div></div>`);
}

const kfxRows = () => [['Nama', 'NIM', 'Jenis', 'Total', 'Dibayar', 'Sisa', 'Tenggat', 'Status']].concat(kfx().map(x => [x.nama, x.nim || 'Dosen', x.jenis, x.total, x.bayar, sisa(x), x.dl || '-', x.st]));
const kfxHtml = () => '<h2>Laporan Keuangan</h2>' + reg(kfx().map(x => ({ Nama: x.nama, NIM: x.nim || 'Dosen', Jenis: x.jenis, Total: rp(x.total), Dibayar: rp(x.bayar), Sisa: rp(sisa(x)), Tenggat: x.dl || '-', Status: x.st })));

V.adm_keu = () => {
  const a = kfx(), all = db.tagihan, sum = f => all.reduce((s, x) => s + f(x), 0);
  M(`
    <div class="sec-h"><h2>${t('keu')}</h2><button class="btn" onclick="kForm=!kForm;render()">${ic(kForm ? 'x' : 'plus')} ${kForm ? T('Tutup', 'Close') : T('Buat tagihan', 'New bill')}</button></div>
    ${kForm ? `<div class="cp">
      <b>${T('Buat tagihan baru', 'Create a bill')}</b>
      <div class="two"><select id="k1" onchange="$('#k1x').style.display=this.value=='__x'?'':'none'">${jenisIsi()}</select><input id="k1x" placeholder="${T('Nama tagihan', 'Bill name')}" style="display:none"></div>
      <div class="two"><input id="k2" type="number" min="0" placeholder="${T('Nominal (Rp)', 'Amount (Rp)')}"><label class="lb">${T('Jatuh tempo', 'Due date')}<input id="k3" type="date"></label></div>
      <div class="two"><select id="k4" onchange="kfUpd()"><option value="mhs">${T('Penerima: Mahasiswa', 'To: Students')}</option><option value="dsn">${T('Penerima: Dosen', 'To: Lecturers')}</option></select>
        <select id="k5" onchange="kfUpd()"><option value="semua">${T('Semua', 'Everyone')}</option><option value="fak">${T('Per fakultas', 'By faculty')}</option><option value="prodi">${T('Per program studi', 'By program')}</option><option value="orang">${T('Perorangan', 'Individual')}</option></select></div>
      <div id="kgf" style="display:none" class="two"><select id="k6" onchange="fakChg('k6','k7')">${fakOpts()}</select><select id="k7" disabled style="display:none">${prodiOpts('')}</select></div>
      <div id="kgo" style="display:none"><select id="k8"></select></div>
      <div class="cp-f"><span class="sub">${db.mhs.length} ${T('mahasiswa', 'students')} · ${db.dsn.length} ${T('dosen terdaftar', 'lecturers registered')}</span><button class="btn" onclick="addBill()">${T('Kirim tagihan', 'Send bill')}</button></div>
    </div>` : ''}
    <div class="kpis">
      <div class="kpi"><small>${T('Total tagihan', 'Total billed')}</small><b>${rp(sum(x => x.total))}</b></div>
      <div class="kpi"><small>${T('Terbayar', 'Collected')}</small><b>${rp(sum(x => x.bayar))}</b></div>
      <div class="kpi"><small>${T('Sisa piutang', 'Outstanding')}</small><b>${rp(sum(sisa))}</b></div>
      <div class="kpi"><small>${T('Menunggu verifikasi', 'Pending')}</small><b>${all.filter(x => x.pend).length}</b></div>
    </div>
    ${pills(kTabs(), kTab, 'kSet')}
    <div class="card bar-f"><input placeholder="${T('Cari nama / NIM / jenis', 'Search name / ID / type')}" value="${esc(kq)}" onchange="kq=this.value;render()">
      <select onchange="fk=this.value;render()">${['semua', 'lunas', 'belum', 'setengah', 'menunggu verifikasi', 'ditolak', 'utang'].map(s => `<option ${s == fk ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <button class="btn g s" onclick="toCsv('keuangan',kfxRows())">Sheets</button><button class="btn g s" onclick="toWord('keuangan',kfxHtml())">Word</button><button class="btn g s" onclick="toPdf(kfxHtml())">PDF</button></div>
    <div class="card tw">${a.length ? `<table class="keu"><tr><th>${T('Penerima', 'Recipient')}</th><th>${T('Jenis', 'Type')}</th><th>Total</th><th>${T('Dibayar', 'Paid')}</th><th>${T('Sisa', 'Left')}</th><th>${T('Tenggat', 'Due')}</th><th>Status</th><th></th></tr>
      ${a.map(x => `<tr><td><b>${esc(x.nama)}</b><br><small class="sub">${x.nim ? esc(x.nim) : T('Dosen', 'Lecturer')}${x.prodi ? ' · ' + esc(x.prodi) : ''}</small></td><td>${esc(x.jenis)}</td><td>${rp(x.total)}</td><td>${rp(x.bayar)}</td><td>${rp(sisa(x))}</td><td>${x.dl ? esc(x.dl) : '-'}</td>
        <td><span class="tag ${stCls(x.st)}">${x.st}</span>${x.pend ? `<br><small>${rp(x.pend)}</small>` : ''}</td>
        <td class="ta">${x.pend ? `<button class="btn s" onclick="valid('${x.id}',1)" title="${T('Setujui', 'Approve')}">✓</button> <button class="btn r s" onclick="valid('${x.id}',0)" title="${T('Tolak', 'Reject')}">✕</button> ` : ''}${x.bayar > 0 ? `<button class="btn g s" onclick="showNota('${x.id}')">${ic('file')} ${T('Nota', 'Receipt')}</button> ` : ''}<button class="btn r s" onclick="delBill('${x.id}')">${ic('trash')}</button></td></tr>`).join('')}</table>`
      : `<p class="sub emp">${T('Belum ada tagihan. Klik "Buat tagihan" untuk menagih mahasiswa atau dosen.', 'No bills yet. Click "New bill" to bill students or lecturers.')}</p>`}</div>`);
  if (kForm) kfUpd();
};

// ---- Keuangan mahasiswa & dosen ----
V.mhs_keu = V.dsn_keu = () => {
  const a = db.tagihan.filter(mineT);
  M(`<h2>${t('keu')}</h2>
    <div class="kpis k3"><div class="kpi"><small>${T('Total tagihan', 'Total billed')}</small><b>${rp(a.reduce((s, x) => s + x.total, 0))}</b></div><div class="kpi"><small>${T('Sudah dibayar', 'Paid')}</small><b>${rp(a.reduce((s, x) => s + x.bayar, 0))}</b></div><div class="kpi"><small>${T('Sisa', 'Remaining')}</small><b>${rp(a.reduce((s, x) => s + sisa(x), 0))}</b></div></div>
    ${a.length ? a.slice().reverse().map(x => `<div class="card bill"><div class="sec-h"><b>🧾 ${esc(x.jenis)}</b><span class="tag ${stCls(x.st)}">${x.st}</span></div>
      <div class="prog"><i style="width:${Math.min(100, (x.bayar / (x.total || 1)) * 100)}%"></i></div>
      <div class="bill-n"><span>${T('Total', 'Total')} <b>${rp(x.total)}</b></span><span>${T('Dibayar', 'Paid')} <b>${rp(x.bayar)}</b></span><span>${T('Sisa', 'Left')} <b>${rp(sisa(x))}</b></span>${x.dl ? `<span>${T('Tenggat', 'Due')} <b>${esc(x.dl)}</b></span>` : ''}</div>
      <div class="cp-f"><span></span><span>${x.bayar > 0 ? `<button class="btn g s" onclick="showNota('${x.id}')">${ic('file')} ${T('Nota', 'Receipt')}</button> ` : ''}${['belum', 'ditolak', 'setengah'].includes(x.st) ? `<button class="btn s" onclick="payIt('${x.id}')">${t('pay')}</button>` : ''}</span></div></div>`).join('')
      : `<p class="sub emp">${T('Belum ada tagihan dari admin.', 'No bills from admin yet.')}</p>`}`);
};

// ---- Laporan: grafik lingkaran / batang / garis ----
let lapSet = 'status', lapType = 'pie';
const COL = ['#2563eb', '#0ea5e9', '#16a34a', '#f59e0b', '#dc2626', '#8b5cf6', '#14b8a6', '#ec4899'];
const cnt = (arr, f) => { const o = {}; arr.forEach(x => { const k = f(x); o[k] = (o[k] || 0) + 1 }); return Object.entries(o) };
function lapData() {
  const tg = db.tagihan, ab = db.absen.map(absStats), hs = db.hasil;
  const pay = {}; tg.forEach(x => (x.riw || []).forEach(r => { const d = new Date(r.ts).toISOString().slice(0, 10); pay[d] = (pay[d] || 0) + r.nom }));
  const jn = {}; tg.forEach(x => { jn[x.jenis] = (jn[x.jenis] || 0) + x.bayar });
  return {
    status: { t: T('Status tagihan', 'Bill status'), d: ['lunas', 'belum', 'setengah', 'menunggu verifikasi', 'ditolak'].map(s => [s, tg.filter(x => x.st == s).length]).filter(x => x[1]) },
    jenis: { t: T('Pemasukan per jenis', 'Income by type'), d: Object.entries(jn).filter(x => x[1]), money: 1 },
    tren: { t: T('Tren pemasukan', 'Income trend'), d: Object.entries(pay).sort(), money: 1 },
    aktif: { t: T('Aktivitas akademik', 'Academic activity'), d: [[T('Materi', 'Materials'), db.materi.length], [T('Tugas', 'Assignments'), db.tugas.length], [T('Ujian', 'Exams'), db.ujian.length], [T('Bank soal', 'Question bank'), db.bank.length], [T('Hasil ujian', 'Results'), hs.length]] },
    hadir: { t: T('Kehadiran', 'Attendance'), d: [[T('Hadir', 'Present'), ab.reduce((s, x) => s + x.masuk, 0)], [T('Izin', 'Excused'), ab.reduce((s, x) => s + x.izin, 0)], [T('Alfa', 'Absent'), ab.reduce((s, x) => s + x.alfa, 0)]].filter(x => x[1]) },
    nilai: { t: T('Sebaran nilai ujian', 'Exam grade distribution'), d: ['A', 'B', 'C', 'D', 'E'].map(h => [h, hs.filter(x => huruf(x.skor)[0] == h).length]) },
    fak: { t: T('Mahasiswa per fakultas', 'Students by faculty'), d: cnt(db.mhs, m => (m.fak || '-').replace('Fakultas ', '')) }
  };
}
const fmtV = (v, m) => m ? (v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '') + 'jt' : v >= 1e3 ? Math.round(v / 1e3) + 'rb' : v) : v;
const shortL = l => String(l).length > 9 ? String(l).slice(0, 8) + '…' : l;
function chart(d, type, money) {
  if (!d.length || !d.some(x => x[1])) return `<p class="sub emp">${T('Belum ada data untuk grafik ini.', 'No data for this chart yet.')}</p>`;
  const tot = d.reduce((a, x) => a + x[1], 0), W = 320, H = 190, pb = 34, pt = 18, mx = Math.max(...d.map(x => x[1]), 1);
  if (type == 'pie') {
    let cum = 0;
    return `<svg viewBox="0 0 42 42" class="pie" role="img"><g transform="rotate(-90 21 21)">${d.map(([l, v], i) => { const p = v / tot * 100, s = `<circle class="seg" r="15.915" cx="21" cy="21" fill="none" stroke="${COL[i % COL.length]}" stroke-width="7" pathLength="100" stroke-dashoffset="${-cum}" style="--d:${p} ${100 - p};animation-delay:${i * .12}s"><title>${esc(l)}: ${v}</title></circle>`; cum += p; return s }).join('')}</g>
      <text x="21" y="22.4" text-anchor="middle" class="pc">${fmtV(tot, money)}</text></svg>`;
  }
  const grid = [0, .5, 1].map(g => `<line class="gl" x1="10" x2="${W - 10}" y1="${H - pb - (H - pb - pt) * g}" y2="${H - pb - (H - pb - pt) * g}"/>`).join('');
  if (type == 'bar') {
    const bw = Math.min(42, (W - 20) / d.length - 10);
    return `<svg viewBox="0 0 ${W} ${H}" class="bar" role="img">${grid}${d.map(([l, v], i) => { const h = (H - pb - pt) * v / mx, x = 10 + (W - 20) / d.length * (i + .5) - bw / 2; return `<g><rect class="b" x="${x}" y="${H - pb - h}" width="${bw}" height="${Math.max(h, 0)}" rx="6" fill="${COL[i % COL.length]}" style="animation-delay:${i * .08}s"><title>${esc(l)}: ${v}</title></rect><text class="vl" x="${x + bw / 2}" y="${H - pb - h - 5}">${fmtV(v, money)}</text><text class="xl" x="${x + bw / 2}" y="${H - pb + 15}">${esc(shortL(l))}</text></g>` }).join('')}</svg>`;
  }
  const st = (W - 40) / Math.max(d.length - 1, 1), pts = d.map(([l, v], i) => [20 + (d.length == 1 ? (W - 40) / 2 : i * st), H - pb - (H - pb - pt) * v / mx]), pl = pts.map(p => p.join(',')).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="line" role="img"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2563eb" stop-opacity=".3"/><stop offset="1" stop-color="#2563eb" stop-opacity="0"/></linearGradient></defs>${grid}
    <polygon class="ar" points="${pts[0][0]},${H - pb} ${pl} ${pts[pts.length - 1][0]},${H - pb}" fill="url(#lg)"/>
    <polyline class="ln" pathLength="1" points="${pl}" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${pts.map(([x, y], i) => `<g class="pt" style="animation-delay:${.5 + i * .08}s"><circle cx="${x}" cy="${y}" r="4" fill="#2563eb"><title>${esc(d[i][0])}: ${d[i][1]}</title></circle><text class="vl" x="${x}" y="${y - 9}">${fmtV(d[i][1], money)}</text><text class="xl" x="${x}" y="${H - pb + 15}">${esc(shortL(d[i][0]))}</text></g>`).join('')}</svg>`;
}
function analisa() {
  const tg = db.tagihan, out = [], lunas = tg.filter(x => x.st == 'lunas').length, hs = db.hasil;
  if (tg.length) out.push(['💰', `${T('Tingkat pelunasan', 'Payment rate')} ${Math.round(lunas / tg.length * 100)}% (${lunas}/${tg.length} ${T('tagihan', 'bills')}). ${T('Piutang berjalan', 'Outstanding')} ${rp(tg.reduce((s, x) => s + sisa(x), 0))}.`]);
  const pend = tg.filter(x => x.pend).length; if (pend) out.push(['⏳', `${pend} ${T('pembayaran menunggu verifikasi Anda.', 'payments await your verification.')}`]);
  if (hs.length) { const av = Math.round(hs.reduce((s, x) => s + x.skor, 0) / hs.length), low = hs.filter(x => x.skor < 55).length; out.push(['📝', `${T('Rata-rata nilai ujian', 'Average exam score')} ${av}${low ? `, ${low} ${T('mahasiswa di bawah 55 (perlu remedial)', 'below 55 (needs remedial)')}` : ''}.`]) }
  const ab = db.absen.map(absStats), tt = ab.reduce((s, x) => s + x.n, 0); if (tt) out.push(['📍', `${T('Rata-rata kehadiran', 'Average attendance')} ${Math.round(ab.reduce((s, x) => s + x.masuk, 0) / tt * 100)}% ${T('dari', 'across')} ${db.absen.length} ${T('sesi presensi', 'sessions')}.`]);
  const fk2 = cnt(db.mhs, m => (m.fak || '-').replace('Fakultas ', '')).sort((a, b) => b[1] - a[1])[0]; if (fk2) out.push(['🏛️', `${T('Fakultas terbanyak', 'Largest faculty')}: ${fk2[0]} (${fk2[1]} ${T('mahasiswa', 'students')}).`]);
  return out.length ? out : [['ℹ️', T('Belum cukup data untuk dianalisis.', 'Not enough data to analyse yet.')]];
}
const lapPick = (k, ty) => { if (k) lapSet = k; if (ty) lapType = ty; render() };
V.adm_lap = () => {
  const D = lapData(), ds = D[lapSet], tg = db.tagihan;
  const rows = [{ Indikator: 'Mahasiswa terdaftar', Nilai: db.mhs.length || new Set(tg.map(x => x.nim)).size }, { Indikator: 'Dosen terdaftar', Nilai: db.dsn.length }, { Indikator: 'Total pemasukan', Nilai: rp(tg.reduce((s, x) => s + x.bayar, 0)) }, { Indikator: 'Tagihan lunas', Nilai: tg.filter(x => x.st == 'lunas').length }, { Indikator: 'Setengah / utang', Nilai: tg.filter(x => x.st == 'setengah').length }, { Indikator: 'Menunggu verifikasi', Nilai: tg.filter(x => x.pend).length }, { Indikator: 'Ujian dibuat', Nilai: db.ujian.length }, { Indikator: 'Hasil ujian terverifikasi', Nilai: db.hasil.filter(h => h.ok).length }, { Indikator: 'Materi dosen', Nilai: db.materi.length }, { Indikator: 'Tugas aktif', Nilai: db.tugas.length }, { Indikator: 'Soal di bank soal', Nilai: db.bank.length }];
  const tot = ds.d.reduce((a, x) => a + x[1], 0);
  M(`
    <h2>${t('lap')}</h2>
    <div class="kpis">
      <div class="kpi"><small>${T('Mahasiswa', 'Students')}</small><b>${rows[0].Nilai}</b></div><div class="kpi"><small>${T('Pemasukan', 'Income')}</small><b>${rows[2].Nilai}</b></div>
      <div class="kpi"><small>${T('Tagihan lunas', 'Paid bills')}</small><b>${rows[3].Nilai}/${tg.length}</b></div><div class="kpi"><small>${T('Ujian', 'Exams')}</small><b>${db.ujian.length}</b></div>
    </div>
    <div class="card">
      ${pills(Object.entries(D).map(([k, x]) => [k, x.t]), lapSet, 'lapPick')}
      <div class="pills sm">${[['pie', '◔ ' + T('Lingkaran', 'Pie')], ['bar', '▮ ' + T('Batang', 'Bar')], ['line', '〰 ' + T('Garis', 'Line')]].map(([k, l]) => `<button class="${k == lapType ? 'on' : ''}" onclick="lapPick(null,'${k}')">${l}</button>`).join('')}</div>
      <h3 style="margin-top:10px">${ds.t}</h3>
      <div class="chartbox"><div class="chart">${chart(ds.d, lapType, ds.money)}</div>
        <ul class="legend">${ds.d.map(([l, v], i) => `<li><i style="background:${COL[i % COL.length]}"></i><span>${esc(l)}</span><b>${ds.money ? rp(v) : v}</b><small>${tot ? Math.round(v / tot * 100) : 0}%</small></li>`).join('')}</ul></div>
    </div>
    <div class="card"><h3>${T('Analisa', 'Insights')}</h3>${analisa().map(([i, s]) => `<div class="ins"><span>${i}</span><p>${s}</p></div>`).join('')}</div>
    <div class="card tw">${reg(rows)}<div class="cp-f"><span></span><span><button class="btn g s" id="lc">Sheets</button> <button class="btn g s" id="lw">Word</button> <button class="btn g s" id="lp">PDF</button></span></div></div>`);
  $('#lc').onclick = () => toCsv('laporan', [['Indikator', 'Nilai']].concat(rows.map(r => [r.Indikator, r.Nilai])));
  $('#lw').onclick = () => toWord('laporan', reg(rows));
  $('#lp').onclick = () => toPdf(reg(rows));
};

render();
