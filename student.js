// ===== Tugas & Ujian mahasiswa: tampilan kelas (sama seperti portal dosen) =====
P.chev = 'M6 9l6 6 6-6';
const chev = () => ic('chev').replace('class="ic"', 'class="ic chev"');
let mtTab = 'todo', openMT = null, muTab = 'ujian';

const tState = g => {
  const j = db.jawab.find(j => j.tid == g.id && j.nim == me.nim);
  if (j) return j.nilai != null && j.nilai !== '' ? 'graded' : 'done';
  return g.dl && new Date(g.dl) < new Date() ? 'late' : 'todo';
};
const dueTxt = dl => {
  if (!dl) return T('Tanpa tenggat', 'No due date');
  const d = new Date(dl) - Date.now(), h = Math.abs(d) / 36e5, dd = Math.floor(h / 24);
  const s = dd >= 1 ? dd + T(' hari', ' d') : Math.max(1, Math.round(h)) + T(' jam', ' h');
  return d < 0 ? T('Terlambat ', 'Late by ') + s : T('Sisa ', 'Due in ') + s;
};
const mtSet = k => { mtTab = k; openMT = null; render() };
const muSet = k => { muTab = k; render() };

function cardT(g) {
  const j = db.jawab.find(j => j.tid == g.id && j.nim == me.nim), s = tState(g), open = openMT == g.id;
  const badge = s == 'graded' ? `<span class="tag ok">${T('Nilai', 'Grade')} ${esc(j.nilai)}</span>`
    : s == 'done' ? `<span class="tag ok">${T('Menunggu nilai', 'Awaiting grade')}</span>`
    : `<span class="tag ${s == 'late' ? 'bad' : 'warn'} due">${dueTxt(g.dl)}</span>`;
  const body = open ? `<div class="cc-d">
    ${g.desk ? `<p>${esc(g.desk)}</p>` : ''}
    <small class="sub">${g.soal.length} ${T('pertanyaan', 'questions')} · ${g.soal.reduce((a, q) => a + (+nq(q).p || 0), 0)} ${T('poin', 'pts')}</small>
    ${s == 'todo' ? g.soal.map(nq).map((q, i) => `<p><b>${i + 1}.</b> ${esc(q.q)} <small class="sub">(${q.p} ${T('poin', 'pts')})</small></p>${q.ty == 'pg' ? `<select class="ans${g.id}">${q.o.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : `<textarea class="ans${g.id}" placeholder="${T('Tulis jawaban', 'Your answer')}"></textarea>`}`).join('') + `<div class="cp-f"><span></span><button class="btn" onclick="sendTugas('${g.id}')">${t('submit')}</button></div>`
      : s == 'late' ? `<p>⛔ ${T('Deadline terlewat, tugas tidak bisa dikirim lagi.', 'Deadline passed. This can no longer be submitted.')}</p>`
      : `<div class="ans">${g.soal.map(nq).map((q, i) => `<small>${i + 1}. ${esc(j.a[i] ?? '')}</small>`).join('')}</div>
         <p>${s == 'graded' ? T('Nilai akhir: ', 'Final grade: ') + `<b>${esc(j.nilai)}</b>` : T('Jawabanmu sudah terkirim. Nilai akan muncul setelah dosen memeriksa.', 'Submitted. Your grade will appear once reviewed.')}</p>`}
  </div>` : '';
  return `<article class="cc ${open ? 'open' : ''}"><div class="cc-h" onclick="openMT=openMT=='${g.id}'?null:'${g.id}';render()">
    <span class="cc-i">${ic(g.jenis == 'project' ? 'trans' : 'tugas')}</span>
    <div><b>${esc(g.judul)}</b><small class="sub">${esc(g.by || '')}${g.by ? ' · ' : ''}${T('Tenggat', 'Due')} ${esc(fmtDl(g.dl))}</small></div>${badge}${chev()}</div>${body}</article>`;
}

V.mhs_tugas = () => {
  const all = db.tugas.filter(same).slice().reverse(), grp = { todo: [], done: [], late: [] };
  all.forEach(g => { const s = tState(g); (s == 'late' ? grp.late : s == 'todo' ? grp.todo : grp.done).push(g) });
  const empt = { todo: T('Tidak ada tugas yang perlu dikerjakan. Santai dulu.', 'Nothing to do right now.'), done: T('Belum ada tugas yang dikirim.', 'Nothing turned in yet.'), late: T('Tidak ada tugas yang terlambat.', 'Nothing is late.') };
  M(`
    ${crHead('cr-t', T('Kelas · Penugasan', 'Classwork'), t('tugas'), `<div class="cr-stat"><b>${grp.todo.length}</b><small>${T('perlu dikerjakan', 'to do')}</small></div>`)}
    ${pills([['todo', T('Ditugaskan', 'Assigned') + ' ' + grp.todo.length], ['done', T('Terkirim', 'Turned in') + ' ' + grp.done.length], ['late', T('Terlambat', 'Late') + ' ' + grp.late.length]], mtTab, 'mtSet')}
    <div class="stream">${grp[mtTab].map(cardT).join('') || `<p class="sub emp">${empt[mtTab]}</p>`}</div>`);
};

// ---- Ujian ----
const focusTok = () => {
  const e = $('#e1'); if (!e) return;
  e.scrollIntoView({ behavior: 'smooth', block: 'center' }); e.focus();
  e.classList.remove('pulse'); void e.offsetWidth; e.classList.add('pulse');
};
function raporList(hs) {
  return hs.length ? hs.map(h => {
    const u = db.ujian.find(x => x.id == h.uid) || {}, [hr, bt] = huruf(h.skor);
    return `<div class="rap">
      ${h.ok ? `<div class="ring" style="--p:${h.skor};--c:${HC[hr]}"><b>${h.skor}</b><small>${T('skor', 'score')}</small></div>` : `<div class="ring wait"><b>⏳</b></div>`}
      <div class="rap-b"><b>${esc(h.judul)}</b><small class="sub">Sem ${u.sem || 1} · ${u.sks || 3} SKS · ${fmtD(h.ts)}</small>
        <div class="chips"><span class="tag ok">✔ ${h.benar ?? '-'} ${T('benar', 'correct')}</span><span class="tag bad">✖ ${h.salah ?? '-'} ${T('salah', 'wrong')}</span><span class="tag">— ${h.kosong ?? 0} ${T('kosong', 'blank')}</span>
          ${h.ok ? `<span class="tag" style="background:${HC[hr]}22;color:${HC[hr]}">${T('Huruf', 'Grade')} ${hr} (${bt.toFixed(2)})</span><span class="tag">${predikat(h.skor)}</span>` : `<span class="tag warn">${t('wait')}</span>`}</div></div></div>`;
  }).join('') : `<p class="sub emp">${T('Belum ada hasil ujian. Setelah selesai, nilai tampil di sini seperti rapor.', 'No results yet. After an exam your report card appears here.')}</p>`;
}
V.mhs_ujian = () => {
  if (ex) return runEx();
  const ujs = db.ujian.filter(same).slice().reverse();
  const hs = db.hasil.filter(h => h.nim == me.nim).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const rows = hs.filter(h => h.ok).map(h => { const u = db.ujian.find(x => x.id == h.uid) || {}; const [hr, bt] = huruf(h.skor); return { ...h, sem: u.sem || 1, sks: u.sks || 3, hr, bt } });
  const avg = rows.length ? Math.round(rows.reduce((a, x) => a + x.skor, 0) / rows.length) : 0;
  const todo = ujs.filter(u => !hs.some(h => h.uid == u.id)).length;
  const tabs = pills([['ujian', T('Ujian', 'Exams') + ' ' + ujs.length], ['hasil', T('Hasil', 'Results') + ' ' + hs.length]], muTab, 'muSet');
  const head = crHead('cr-u', T('Kelas · Ujian', 'Classwork · Exams'), t('ujian'), `<div class="cr-stat"><b>${todo}</b><small>${T('belum dikerjakan', 'not taken')}</small></div>`);
  if (muTab == 'hasil') {
    M(`${head}${tabs}
      <div class="kpis">
        <div class="kpi"><small>${T('Ujian selesai', 'Exams taken')}</small><b>${hs.length}</b></div>
        <div class="kpi"><small>${T('Rata-rata skor', 'Average score')}</small><b>${rows.length ? avg : '-'}</b></div>
        <div class="kpi"><small>IPK</small><b>${rows.length ? ip(rows) : '-'}</b></div>
        <div class="kpi"><small>${T('Menunggu verifikasi', 'Pending')}</small><b>${hs.length - rows.length}</b></div>
      </div>
      <div class="sec-h"><h3>${T('Rapor Hasil Ujian', 'Exam Report Card')}</h3>${rows.length ? `<button class="btn g s" onclick="raporPdf()">${T('Unduh PDF', 'Download PDF')}</button>` : ''}</div>
      ${raporList(hs)}`);
    return;
  }
  M(`${head}${tabs}
    <div class="join">
      <div><b>${T('Gabung ujian', 'Join an exam')}</b><small class="sub">${T('Minta token ke dosen, lalu masukkan di sini.', 'Ask your lecturer for the token and enter it here.')}</small><small class="sub">${esc(me.nama)} · NIM ${esc(me.nim)}</small></div>
      <div class="join-f"><input id="e1" placeholder="${t('token')}" autocomplete="off" onkeydown="if(event.key=='Enter')startEx()"><button class="btn" onclick="startEx()">${t('start')}</button></div>
    </div>
    <div class="stream">${ujs.map(u => {
      const h = hs.find(x => x.uid == u.id);
      return `<article class="cc"><div class="cc-h" style="cursor:default"><span class="cc-i">${ic('ujian')}</span>
        <div><b>${esc(u.judul)}</b><small class="sub">${esc(u.by || '')}${u.by ? ' · ' : ''}${u.soal.length} ${T('soal', 'questions')} · ${u.detik}s/${T('soal', 'q')} · Sem ${u.sem || 1} · ${u.sks || 3} SKS</small></div>
        ${h ? `<span class="tag ${h.ok ? 'ok' : 'warn'}">${h.ok ? T('Selesai · skor ', 'Done · score ') + h.skor : t('wait')}</span>` : `<button class="btn s" onclick="focusTok()">${T('Masukkan token', 'Enter token')}</button>`}</div></article>`;
    }).join('') || `<p class="sub emp">${T('Belum ada ujian untuk program studimu.', 'No exams for your program yet.')}</p>`}</div>`);
};
render();
