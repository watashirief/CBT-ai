// ===== Portal dosen: tugas & ujian (gaya kelas), unggah PDF/Word, transkrip, absensi =====
nav.dsn = ['home', 'materi', 'tugas', 'ujian', 'trans', 'bank', 'abs', 'keu', 'set'];

// ---- Pembaca file soal ----
const xmlText = x => x.split('</w:p>').map(p => p.replace(/<w:tab\/>/g, '\t').replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, '')).join('\n')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
async function docxText(file) {
  const b = new Uint8Array(await file.arrayBuffer()), dv = new DataView(b.buffer);
  let e = b.length - 22;
  while (e >= 0 && dv.getUint32(e, true) != 0x06054b50) e--;
  if (e < 0) throw new Error('zip');
  const n = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true);
  for (let i = 0; i < n; i++) {
    const m = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    if (new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl)) == 'word/document.xml') {
      const st = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), data = b.subarray(st, st + cs);
      if (m == 0) return xmlText(new TextDecoder().decode(data));
      const ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter();
      w.write(data); w.close();
      return xmlText(await new Response(ds.readable).text());
    }
    p += 46 + nl + xl + cl;
  }
  throw new Error('docx');
}
const loadJs = src => new Promise((ok, no) => {
  if (document.querySelector(`script[src="${src}"]`)) return ok();
  const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s);
});
async function pdfText(file) {
  const base = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  await loadJs(base + 'pdf.min.js');
  pdfjsLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js';
  const d = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise, out = [];
  for (let i = 1; i <= d.numPages; i++) {
    const c = await (await d.getPage(i)).getTextContent();
    let line = '', y = null;
    c.items.forEach(it => {
      const yy = Math.round(it.transform[5]);
      if (y !== null && Math.abs(yy - y) > 3) { out.push(line); line = '' }
      y = yy; line += it.str;
    });
    out.push(line);
  }
  return out.join('\n');
}
// Ubah teks hasil bacaan menjadi daftar soal: "1. Pertanyaan", "a. opsi", "Jawaban: B"
function parseSoal(txt) {
  const rows = txt.replace(/\r/g, '').split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean), Q = [];
  const qRe = /^(\d{1,3})\s*[\.\)]\s+(.*)/, oRe = /^\(?([A-Ea-e])\s*[\.\)]\s+(.*)/, kRe = /^(?:kunci(?:\s*jawaban)?|jawaban|answer|key)\s*[:=\-]\s*(?:\(?([A-Ea-e])(?![A-Za-z])\)?)?\s*(.*)$/i;
  let cur = null;
  rows.forEach(l => {
    let m;
    if (cur && (m = l.match(kRe))) { if (m[1] && cur.o.length) cur.a = 'ABCDE'.indexOf(m[1].toUpperCase()); else cur.k = (m[2] || '').trim(); return }
    if ((m = l.match(qRe))) { cur = { ty: 'esai', q: m[2], o: [], a: 0, k: '', p: 10 }; Q.push(cur); return }
    if (cur && cur.o.length < 5 && (m = l.match(oRe))) { cur.o.push(m[2]); return }
    if (cur) { if (cur.o.length) cur.o[cur.o.length - 1] += ' ' + l; else cur.q += ' ' + l }
  });
  Q.forEach(q => {
    if (q.o.length >= 2) { q.ty = 'pg'; q.o = q.o.slice(0, 4); while (q.o.length < 4) q.o.push(''); if (q.a > 3) q.a = 0 }
    else { q.ty = q.k ? 'isian' : 'esai'; q.o = ['', '', '', ''] }
  });
  return Q;
}

// ---- Pembuat pertanyaan (dipakai tugas & ujian) ----
const QS = { t: [], u: [] }, cm = { t: 0, u: 0 };
const newQ = () => ({ ty: 'pg', q: '', o: ['', '', '', ''], a: 0, k: '', p: 10 });
const qbr = kd => { const e = $('#qb' + kd); if (e) e.innerHTML = qb(kd) };
function qset(kd, i, f, val, re, j) {
  const q = QS[kd][i];
  if (f == 'o') q.o[j] = val; else q[f] = val;
  if (f == 'ty' && val == 'pg' && !q.o.length) q.o = ['', '', '', ''];
  if (re) qbr(kd);
}
const qadd = kd => { QS[kd].push(newQ()); qbr(kd) };
const qdel = (kd, i) => { QS[kd].splice(i, 1); qbr(kd) };
const qb = kd => QS[kd].map((q, i) => `
  <div class="qc">
    <div class="qh"><span class="qn">${i + 1}</span>
      ${kd == 't' ? `<select onchange="qset('t',${i},'ty',this.value,1)">${[['pg', T('Pilihan ganda', 'Multiple choice')], ['isian', T('Isian singkat', 'Short answer')], ['esai', T('Esai', 'Essay')]].map(([x, l]) => `<option value="${x}" ${q.ty == x ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <label class="pt">${T('Poin', 'Pts')} <input type="number" value="${q.p}" oninput="qset('t',${i},'p',+this.value)"></label>` : `<span class="sub">${T('Pilihan ganda', 'Multiple choice')}</span>`}
      <button class="btn r s" onclick="qdel('${kd}',${i})">${ic('trash')}</button></div>
    <textarea oninput="qset('${kd}',${i},'q',this.value)" placeholder="${T('Tulis pertanyaan', 'Write the question')}">${esc(q.q)}</textarea>
    ${q.ty == 'pg' ? `<div class="opts">${q.o.map((o, j) => `<label class="op"><input type="radio" name="k${kd}${i}" ${q.a == j ? 'checked' : ''} onchange="qset('${kd}',${i},'a',${j})" title="${T('Jawaban benar', 'Correct answer')}"><span>${'ABCD'[j]}</span><input value="${esc(o)}" oninput="qset('${kd}',${i},'o',this.value,0,${j})" placeholder="${T('Opsi', 'Option')} ${'ABCD'[j]}"></label>`).join('')}</div><small class="sub">${T('Pilih bulatan di samping opsi untuk menandai jawaban benar.', 'Select the circle beside the correct option.')}</small>`
      : `<input value="${esc(q.k)}" oninput="qset('${kd}',${i},'k',this.value)" placeholder="${T('Kunci jawaban / kata kunci (opsional untuk esai)', 'Answer key / keyword (optional for essay)')}">`}
  </div>`).join('') || `<p class="sub emp">${T('Belum ada pertanyaan. Tambah manual atau unggah file soal.', 'No questions yet. Add manually or upload a file.')}</p>`;

async function impFile(kd, f) {
  if (!f) return;
  const el = $('#imp' + kd), n = f.name.toLowerCase();
  el.textContent = T('Membaca ', 'Reading ') + f.name + '…';
  try {
    const txt = n.endsWith('.pdf') ? await pdfText(f) : n.endsWith('.docx') ? await docxText(f) : (n.endsWith('.txt') || n.endsWith('.md')) ? await f.text() : (() => { throw new Error('fmt') })();
    let Q = parseSoal(txt);
    if (kd == 'u') { const bad = Q.length; Q = Q.filter(q => q.ty == 'pg'); if (bad > Q.length) toast(`${bad - Q.length} ${T('soal non-pilihan ganda dilewati', 'non-multiple-choice items skipped')}`, true) }
    if (!Q.length) { el.textContent = T('Tidak ada soal terbaca', 'No questions found'); return toast(T('Soal tidak terbaca. Gunakan format "1. pertanyaan", "a. opsi", "Jawaban: B".', 'Could not read questions. Use "1. question", "a. option", "Answer: B".'), true) }
    QS[kd].push(...Q); qbr(kd);
    el.textContent = `${f.name} · ${Q.length} ${T('soal terbaca', 'questions read')}`;
    toast(`${Q.length} ${T('soal ditranskrip. Periksa kunci jawaban sebelum dipublikasikan.', 'questions transcribed. Check answer keys before publishing.')}`);
  } catch (e) {
    el.textContent = T('Gagal membaca file', 'Failed to read file');
    toast(e.message == 'fmt' ? T('Format didukung: PDF, Word (.docx), TXT', 'Supported: PDF, Word (.docx), TXT') : T('Gagal membaca. PDF butuh koneksi internet; untuk Word gunakan .docx.', 'Failed. PDF needs internet; for Word use .docx.'), true);
  }
}
const drop = kd => `<label class="drop" ondragover="event.preventDefault();this.classList.add('on')" ondragleave="this.classList.remove('on')" ondrop="event.preventDefault();this.classList.remove('on');impFile('${kd}',event.dataTransfer.files[0])">
  <input type="file" accept=".pdf,.docx,.txt,.md" hidden onchange="impFile('${kd}',this.files[0]);this.value=''">
  ${ic('up')}<div><b>${T('Unggah soal dari PDF / Word', 'Upload questions from PDF / Word')}</b><small class="sub">${T('Soal dibaca otomatis (format: 1. pertanyaan, a. opsi, Jawaban: B). Bisa diedit setelahnya.', 'Questions are read automatically (1. question, a. option, Answer: B). Editable afterwards.')}</small><em id="imp${kd}" class="sub"></em></div></label>`;
const fakProdi = (a, b, f = '', p = '') => `<div class="two"><select id="${a}" onchange="fakChg('${a}','${b}')">${fakOpts(f)}</select><select id="${b}" ${f ? '' : 'disabled'}>${prodiOpts(f, p)}</select></div>`;
const cmT = kd => { cm[kd] = !cm[kd]; render() };

// ---- Tugas dosen ----
let openT = null, openU = null;
function pubTugas() {
  const Q = QS.t.filter(q => q.q.trim());
  if (!v('t1') || !Q.length) return toast(T('Isi judul dan minimal 1 pertanyaan', 'Enter a title and at least 1 question'), true);
  const soal = Q.map(q => ({ ty: q.ty, q: q.q.trim(), o: q.ty == 'pg' ? q.o.map(x => x.trim()).filter(Boolean) : [], k: q.ty == 'pg' ? (q.o[q.a] || '').trim() : q.k.trim(), p: +q.p || 0 }));
  if (soal.some(q => q.ty == 'pg' && (q.o.length < 2 || !q.k))) return toast(T('Soal pilihan ganda butuh min. 2 opsi dan kunci jawaban', 'Multiple-choice items need 2+ options and an answer key'), true);
  db.tugas.push({ id: uid(), judul: v('t1'), desk: $('#t3').value.trim(), jenis: v('t5') || 'tugas', dl: v('t2'), soal, ts: Date.now(), by: me.nama, fak: v('t6'), prodi: v('t7') });
  QS.t = []; cm.t = 0; save(); render(); toast(T('Tugas dipublikasikan ke mahasiswa', 'Published to students'));
}
const crHead = (cls, sub, title, btn) => `<div class="cr ${cls}"><div><small>${sub}</small><h2>${title}</h2><p>${esc(me.fak || '')}${me.prodi ? ' · ' + esc(me.prodi) : ''}</p></div>${btn}</div>`;
V.dsn_tugas = () => {
  M(`
    ${crHead('cr-t', T('Kelas · Penugasan', 'Classwork'), t('tugas'), `<button class="btn" onclick="cmT('t')">${ic(cm.t ? 'x' : 'plus')} ${cm.t ? T('Tutup', 'Close') : T('Buat tugas', 'Create')}</button>`)}
    ${cm.t ? `<div class="cp">
      <input id="t1" placeholder="${T('Judul tugas', 'Assignment title')}">
      <textarea id="t3" placeholder="${T('Petunjuk untuk mahasiswa (opsional)', 'Instructions for students (optional)')}"></textarea>
      <div class="two"><select id="t5"><option value="tugas">${T('Jenis: Tugas', 'Type: Assignment')}</option><option value="project">${T('Jenis: Project', 'Type: Project')}</option></select><input id="t2" type="datetime-local" title="${T('Tenggat', 'Due date')}"></div>
      ${fakProdi('t6', 't7', me.fak, me.prodi)}
      ${drop('t')}
      <div id="qbt">${qb('t')}</div>
      <div class="cp-f"><button class="btn g" onclick="qadd('t')">${ic('plus')} ${T('Tambah pertanyaan', 'Add question')}</button><button class="btn" onclick="pubTugas()">${T('Publikasikan', 'Publish')}</button></div>
    </div>` : ''}
    <div class="stream">${db.tugas.slice().reverse().map(g => {
      const js = db.jawab.filter(j => j.tid == g.id), tot = db.mhs.filter(m => !g.prodi || m.prodi == g.prodi).length;
      return `<article class="cc"><div class="cc-h" onclick="openT=openT=='${g.id}'?null:'${g.id}';render()">
        <span class="cc-i">${ic(g.jenis == 'project' ? 'trans' : 'tugas')}</span>
        <div><b>${esc(g.judul)}</b><small class="sub">${T('Diposting', 'Posted')} ${ago(g.ts)} · ${T('Tenggat', 'Due')} ${esc(fmtDl(g.dl))}${g.prodi ? ' · ' + esc(g.prodi) : ''}</small></div>
        <div class="cc-n"><b>${js.length}</b><small>${T('terkumpul', 'turned in')}</small></div><div class="cc-n"><b>${Math.max(tot - js.length, 0)}</b><small>${T('belum', 'missing')}</small></div></div>
        ${openT == g.id ? `<div class="cc-d">${g.desk ? `<p>${esc(g.desk)}</p>` : ''}
          <small class="sub">${g.soal.length} ${T('pertanyaan', 'questions')} · ${g.soal.reduce((a, q) => a + (+nq(q).p || 0), 0)} ${T('poin', 'pts')}</small>
          ${js.map(j => `<div class="sub-row"><i class="av">${esc((j.nama || '?')[0].toUpperCase())}</i><div><b>${esc(j.nama)}</b><small class="sub">${esc(j.nim)} · auto ${j.auto ?? 0}</small><div class="ans">${g.soal.map(nq).map((q, i) => `<small>${i + 1}. ${esc(j.a[i] ?? '')}</small>`).join('')}</div></div>
            <input class="gr" placeholder="${T('Nilai', 'Grade')}" value="${j.nilai ?? ''}" onchange="gradeT('${g.id}','${j.nim}',this.value)"></div>`).join('') || `<p class="sub">${T('Belum ada yang mengumpulkan.', 'No submissions yet.')}</p>`}
          <button class="btn r s" onclick="del('tugas','${g.id}')">${ic('trash')} ${T('Hapus tugas', 'Delete')}</button></div>` : ''}
      </article>`;
    }).join('') || `<p class="sub emp">${T('Belum ada tugas. Klik "Buat tugas".', 'No assignments yet. Click "Create".')}</p>`}</div>`);
};

// ---- Ujian dosen ----
function pubUjian() {
  const Q = QS.u.filter(q => q.q.trim());
  if (!v('u1') || !Q.length) return toast(T('Isi judul/mata kuliah dan minimal 1 soal', 'Enter a title and at least 1 question'), true);
  const soal = [];
  for (const q of Q) {
    const key = (q.o[q.a] || '').trim(), o = q.o.map(x => x.trim()).filter(Boolean);
    if (o.length < 2 || !key) return toast(`"${q.q.slice(0, 30)}…" ${T('butuh min. 2 opsi dan kunci jawaban', 'needs 2+ options and an answer key')}`, true);
    soal.push({ q: q.q.trim(), o, a: o.indexOf(key) });
  }
  const id = uid(), kode = Math.random().toString(36).slice(2, 8).toUpperCase();
  db.ujian.push({ id, judul: v('u1'), detik: +v('u2') || 60, sem: +v('u4') || 1, sks: +v('u5') || 3, soal, ts: Date.now(), by: me.nama, fak: v('u6'), prodi: v('u7') });
  db.token.push({ kode, uid: id });
  soal.forEach(s => db.bank.push({ ...s, mk: v('u1'), fak: v('u6'), prodi: v('u7') }));
  QS.u = []; cm.u = 0; save(); render();
  toast(T('Ujian dipublikasikan. Token: ', 'Published. Token: ') + kode);
}
const copyTok = k => { navigator.clipboard?.writeText(k); toast(T('Token disalin: ', 'Token copied: ') + k) };
const verifAll = id => { db.hasil.filter(h => h.uid == id).forEach(h => h.ok = true); save(); render() };
const newTok = id => { db.token = db.token.filter(x => x.uid != id); mkToken(id) };
V.dsn_ujian = () => {
  M(`
    ${crHead('cr-u', T('Kelas · Ujian', 'Classwork · Exams'), t('ujian'), `<button class="btn" onclick="cmT('u')">${ic(cm.u ? 'x' : 'plus')} ${cm.u ? T('Tutup', 'Close') : T('Buat ujian', 'Create')}</button>`)}
    ${cm.u ? `<div class="cp">
      <input id="u1" placeholder="${T('Judul / Mata kuliah', 'Title / Course')}">
      ${fakProdi('u6', 'u7', me.fak, me.prodi)}
      <div class="three"><label class="lb">${T('Detik per soal', 'Seconds / question')}<input id="u2" type="number" value="60"></label><label class="lb">${T('Semester', 'Semester')}<input id="u4" type="number" value="1"></label><label class="lb">SKS<input id="u5" type="number" value="3"></label></div>
      ${drop('u')}
      <div id="qbu">${qb('u')}</div>
      <div class="cp-f"><button class="btn g" onclick="qadd('u')">${ic('plus')} ${T('Tambah soal', 'Add question')}</button><button class="btn" onclick="pubUjian()">${T('Publikasikan & buat token', 'Publish & generate token')}</button></div>
    </div>` : ''}
    <div class="stream">${db.ujian.slice().reverse().map(u => {
      const tk = db.token.filter(x => x.uid == u.id), hs = db.hasil.filter(h => h.uid == u.id);
      return `<article class="cc"><div class="cc-h" onclick="openU=openU=='${u.id}'?null:'${u.id}';render()">
        <span class="cc-i">${ic('ujian')}</span>
        <div><b>${esc(u.judul)}</b><small class="sub">${u.soal.length} ${T('soal', 'questions')} · ${u.detik}s/${T('soal', 'q')} · Sem ${u.sem || 1} · ${u.sks || 3} SKS${u.prodi ? ' · ' + esc(u.prodi) : ''}</small></div>
        <div class="cc-n"><b>${hs.length}</b><small>${T('selesai', 'done')}</small></div></div>
        <div class="tokrow">${tk.map(x => `<button class="token" onclick="copyTok('${x.kode}')" title="${T('Salin', 'Copy')}">${x.kode} ${ic('copy')}</button>`).join('')}
          <button class="btn g s" onclick="newTok('${u.id}')">${T('Token baru', 'New token')}</button></div>
        ${openU == u.id ? `<div class="cc-d">
          ${hs.length ? `<div class="tw"><table><tr><th>${T('Nama', 'Name')}</th><th>NIM</th><th>${T('Benar', 'Correct')}</th><th>${T('Skor', 'Score')}</th><th>${T('Huruf', 'Grade')}</th><th></th></tr>${hs.map(h => `<tr><td>${esc(h.nama)}</td><td>${esc(h.nim)}</td><td>${h.benar ?? '-'}/${h.total ?? u.soal.length}</td><td>${h.skor}</td><td>${huruf(h.skor)[0]}</td><td>${h.ok ? `<span class="tag ok">${T('terverifikasi', 'verified')}</span>` : `<button class="btn s" onclick="verif('${h.id}')">${T('Verifikasi', 'Verify')}</button>`}</td></tr>`).join('')}</table></div>
            ${hs.some(h => !h.ok) ? `<button class="btn s" onclick="verifAll('${u.id}')">${T('Verifikasi semua', 'Verify all')}</button>` : ''}` : `<p class="sub">${T('Belum ada mahasiswa yang selesai.', 'Nobody has finished yet.')}</p>`}
          <button class="btn r s" onclick="del('ujian','${u.id}')">${ic('trash')} ${T('Hapus ujian', 'Delete')}</button></div>` : ''}
      </article>`;
    }).join('') || `<p class="sub emp">${T('Belum ada ujian. Klik "Buat ujian".', 'No exams yet. Click "Create".')}</p>`}</div>`);
};

// ---- Presensi ----
const MKS = ['Dasar Pemrograman', 'Konsep Sistem Informasi', 'Pendidikan Pancasila', 'Pendidikan Agama Islam', 'Pendidikan Literasi', 'Basis Data', 'Algoritma dan Struktur Data', 'Matematika Diskrit', 'Bahasa Inggris'];
let openA = null;
function absBuat() {
  const mk = v('b1') == '__x' ? v('b1x') : v('b1');
  if (!mk || !v('b2') || !v('b3')) return toast(T('Lengkapi mata kuliah, fakultas, dan program studi', 'Select course, faculty and program'), true);
  if (!v('b4') || !v('b5') || !v('b6')) return toast(T('Isi tanggal dan jam presensi', 'Set date and time'), true);
  if (v('b6') <= v('b5')) return toast(T('Jam selesai harus setelah jam mulai', 'End time must be after start'), true);
  db.absen.push({ id: uid(), mk, fak: v('b2'), prodi: v('b3'), tgl: v('b4'), mulai: v('b5'), selesai: v('b6'), open: 1, by: me.nama, ts: Date.now(), hadir: [] });
  save(); render(); toast(T('Presensi dijadwalkan', 'Attendance scheduled'));
}
function absRoster(a) {
  const base = db.mhs.filter(m => !a.prodi || m.prodi == a.prodi).map(m => ({ nim: m.nim, nama: m.nama }));
  a.hadir.forEach(h => { if (!base.some(b => b.nim == h.nim)) base.push({ nim: h.nim, nama: h.nama }) });
  const closed = absSt(a) != 'buka' && absSt(a) != 'belum';
  return base.map(m => { const h = a.hadir.find(x => x.nim == m.nim); return { ...m, st: h ? h.st : closed ? 'alfa' : 'belum' } });
}
function absStats(a) { const r = absRoster(a), c = s => r.filter(x => x.st == s).length; return { masuk: c('masuk'), izin: c('izin'), alfa: c('alfa'), belum: c('belum'), n: r.length } }
function setAbs(id, nim, st) {
  const a = db.absen.find(x => x.id == id), m = absRoster(a).find(x => x.nim == nim) || { nama: nim };
  a.hadir = a.hadir.filter(h => h.nim != nim);
  if (st != 'belum') a.hadir.push({ nim, nama: m.nama, st, ts: Date.now() }); save(); render();
}
absen = function (id, s) {
  const a = db.absen.find(x => x.id == id);
  if (!a || absSt(a) != 'buka') return toast(T('Presensi tidak sedang dibuka', 'Attendance is not open'), true);
  a.hadir = a.hadir.filter(h => h.nim != me.nim); a.hadir.push({ nim: me.nim, nama: me.nama, st: s, ts: Date.now() });
  save(); toast(T('Presensi tercatat: ', 'Recorded: ') + s); render();
};
const AB = () => ({ belum: [T('Belum dimulai', 'Not started'), 'warn'], buka: [T('Dibuka', 'Open'), 'ok'], selesai: [T('Selesai', 'Ended'), ''], ditutup: [T('Ditutup', 'Closed'), 'bad'] });
V.dsn_abs = () => {
  const d = new Date(), e = new Date(d.getTime() + 2 * 3600e3);
  M(`
    ${crHead('cr-a', T('Kelas · Kehadiran', 'Class · Attendance'), t('abs'), '')}
    <div class="cp">
      <b>${T('Buat presensi', 'New attendance')}</b>
      <select id="b1" onchange="$('#b1x').style.display=this.value=='__x'?'':'none'"><option value="">${T('Pilih mata kuliah', 'Select course')}</option>${MKS.map(m => `<option>${m}</option>`).join('')}<option value="__x">${T('Lainnya (ketik sendiri)…', 'Other (type)…')}</option></select>
      <input id="b1x" placeholder="${T('Nama mata kuliah', 'Course name')}" style="display:none">
      ${fakProdi('b2', 'b3', me.fak, me.prodi)}
      <div class="three"><label class="lb">${T('Tanggal', 'Date')}<input id="b4" type="date" value="${todayStr()}"></label><label class="lb">${T('Jam mulai', 'Start')}<input id="b5" type="time" value="${hmStr(d)}"></label><label class="lb">${T('Jam selesai', 'End')}<input id="b6" type="time" value="${hmStr(e)}"></label></div>
      <div class="cp-f"><span></span><button class="btn" onclick="absBuat()">${ic('plus')} ${T('Buka presensi', 'Open attendance')}</button></div>
    </div>
    <div class="stream">${db.absen.slice().reverse().map(a => {
      const st = absSt(a), [sl, sc] = AB()[st], s = absStats(a);
      return `<article class="cc"><div class="cc-h" onclick="openA=openA=='${a.id}'?null:'${a.id}';render()">
        <span class="cc-i">${ic('abs')}</span>
        <div><b>${esc(a.mk)}</b><small class="sub">${esc(a.prodi || '')} · ${a.mulai ? `${esc(a.tgl)} ${a.mulai}–${a.selesai}` : esc(a.tgl || '')}</small></div>
        <span class="tag ${sc}">${sl}</span></div>
        ${openA == a.id ? `<div class="cc-d">
          <div class="kpis k3"><div class="kpi"><small>${T('Hadir', 'Present')}</small><b>${s.masuk}</b></div><div class="kpi"><small>${T('Izin', 'Excused')}</small><b>${s.izin}</b></div><div class="kpi"><small>${st == 'buka' || st == 'belum' ? T('Belum absen', 'Not yet') : T('Alfa', 'Absent')}</small><b>${s.alfa + s.belum}</b></div></div>
          <div class="stack">${s.n ? `<i class="g1" style="width:${s.masuk / s.n * 100}%"></i><i class="g2" style="width:${s.izin / s.n * 100}%"></i><i class="g3" style="width:${(s.alfa + s.belum) / s.n * 100}%"></i>` : ''}</div>
          ${absRoster(a).map(m => `<div class="sub-row"><i class="av">${esc((m.nama || '?')[0].toUpperCase())}</i><div><b>${esc(m.nama)}</b><small class="sub">${esc(m.nim)}</small></div>
            <select class="gr" onchange="setAbs('${a.id}','${esc(m.nim)}',this.value)">${[['masuk', T('Hadir', 'Present')], ['izin', T('Izin', 'Excused')], ['alfa', 'Alfa'], ['belum', T('Belum', 'Pending')]].map(([k, l]) => `<option value="${k}" ${m.st == k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`).join('') || `<p class="sub">${T('Belum ada mahasiswa terdaftar pada prodi ini.', 'No students registered in this program yet.')}</p>`}
          <div class="cp-f"><button class="btn g s" onclick="db.absen.find(x=>x.id=='${a.id}').open=${a.open ? 0 : 1};save();render()">${a.open ? T('Tutup presensi', 'Close') : T('Buka lagi', 'Reopen')}</button><button class="btn r s" onclick="del('absen','${a.id}')">${ic('trash')}</button></div></div>` : ''}
      </article>`;
    }).join('') || `<p class="sub emp">${T('Belum ada sesi presensi.', 'No attendance sessions yet.')}</p>`}</div>`);
};

// ---- Transkrip & IPK: kehadiran / ujian / tugas / project / transkrip ----
let trTab = 'ujian', rq = '';
const _dt = V.dsn_trans;
const trSet = k => { trTab = k; render() };
function trRows() {
  const q = rq.toLowerCase(), ok = (n, m) => !q || (n + ' ' + m).toLowerCase().includes(q);
  if (trTab == 'hadir') return db.mhs.filter(m => ok(m.nama, m.nim)).map(m => {
    const ss = db.absen.filter(a => !a.prodi || a.prodi == m.prodi), c = s => ss.filter(a => a.hadir.some(h => h.nim == m.nim && h.st == s)).length;
    const hd = c('masuk'), iz = c('izin'); return { NIM: m.nim, Nama: m.nama, Prodi: m.prodi, Sesi: ss.length, Hadir: hd, Izin: iz, Alfa: ss.length - hd - iz, 'Kehadiran %': ss.length ? Math.round(hd / ss.length * 100) : 0 };
  });
  if (trTab == 'ujian') return db.hasil.filter(h => ok(h.nama, h.nim)).map(h => ({ NIM: h.nim, Nama: h.nama, Ujian: h.judul, Benar: h.benar != null ? h.benar + '/' + h.total : '-', Skor: h.skor, Huruf: huruf(h.skor)[0], Status: h.ok ? 'terverifikasi' : 'menunggu' }));
  return db.tugas.filter(g => (g.jenis || 'tugas') == trTab).flatMap(g => db.jawab.filter(j => j.tid == g.id && ok(j.nama, j.nim)).map(j => ({ NIM: j.nim, Nama: j.nama, Judul: g.judul, 'Nilai otomatis': j.auto ?? 0, 'Nilai akhir': j.nilai ?? '-', Status: j.nilai != null && j.nilai !== '' ? 'dinilai' : 'belum dinilai' })));
}
const trExp = f => { const r = trRows(), h = '<h2>' + trTab.toUpperCase() + '</h2>' + reg(r); f == 'csv' ? toCsv('laporan_' + trTab, r.length ? [Object.keys(r[0])].concat(r.map(x => Object.values(x))) : [['kosong']]) : f == 'doc' ? toWord('laporan_' + trTab, h) : toPdf(h) };
V.dsn_trans = () => {
  const tabs = [['ujian', T('Ujian', 'Exams')], ['hadir', T('Kehadiran', 'Attendance')], ['tugas', T('Tugas', 'Assignments')], ['project', 'Project'], ['trans', T('Transkrip & IPK', 'Transcript & GPA')]];
  if (trTab == 'trans') { _dt(); $('#m h2').insertAdjacentHTML('afterend', pills(tabs, trTab, 'trSet')); return }
  const r = trRows();
  M(`<h2>${t('trans')}</h2>${pills(tabs, trTab, 'trSet')}
    <div class="card bar-f"><input placeholder="${T('Cari NIM / nama (kosongkan untuk semua)', 'Search ID / name (leave blank for all)')}" value="${esc(rq)}" onchange="rq=this.value;render()">
      <button class="btn g s" onclick="trExp('csv')">Sheets</button><button class="btn g s" onclick="trExp('doc')">Word</button><button class="btn g s" onclick="trExp('pdf')">PDF</button></div>
    <div class="card tw">${r.length ? `<table><tr>${Object.keys(r[0]).map(k => `<th>${k}</th>`).join('')}</tr>${r.map(x => `<tr>${Object.values(x).map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>` : `<p class="sub emp">${T('Belum ada data.', 'No data yet.')}</p>`}</div>`);
};
