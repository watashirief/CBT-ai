// Data & penyimpanan bersama (satu browser = satu "server" untuk 3 portal)
const KEY = 'cbtai_db';
const EMPTY = { materi: [], tugas: [], ujian: [], token: [], hasil: [], jawab: [], tagihan: [], absen: [], bank: [], agenda: [], info: [], mhs: [], dsn: [] };
let db = Object.assign({}, EMPTY, JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(db));
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rp = n => 'Rp' + Number(n).toLocaleString('id-ID');

// Dynamic Island Toast Notification
let _toastTimer;
function toast(msg, isErr = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = (isErr ? '⚠️ ' : '✨ ') + msg;
  el.classList.toggle('err', !!isErr);
  el.classList.add('on');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove('on'), 2800);
}

// Kamus bahasa: ganti bahasa = seluruh dashboard dirender ulang
const L = {
  id: {
    home: 'Beranda', tugas: 'Tugas', ujian: 'Ujian', keu: 'Keuangan', kal: 'Kalender & Acara',
    materi: 'Materi & Informasi', set: 'Pengaturan', abs: 'Absensi', out: 'Keluar',
    theme: 'Tampilan', light: 'Terang', dark: 'Gelap', lang: 'Bahasa', font: 'Ukuran Font',
    voice: 'Suara Auto Reading', sm: 'Kecil', md: 'Sedang', lg: 'Besar',
    login: 'Masuk', mhs: 'Mahasiswa', dsn: 'Dosen', adm: 'Admin / TU',
    name: 'Nama lengkap', fak: 'Fakultas', prodi: 'Program studi', jab: 'Jabatan',
    submit: 'Kirim', token: 'Token ujian', start: 'Mulai ujian', wait: 'Menunggu verifikasi dosen',
    pay: 'Bayar', bank: 'Bank Soal', tokens: 'Token', save: 'Simpan', empty: 'Belum ada data.',
    hi: 'Halo', read: 'Baca otomatis', stop: 'Berhenti', exp: 'Ekspor CSV', pres: 'Presensi', mark: 'Stabilo'
  },
  en: {
    home: 'Home', tugas: 'Assignments', ujian: 'Exams', keu: 'Finance', kal: 'Calendar & Events',
    materi: 'Materials & Info', set: 'Settings', abs: 'Attendance', out: 'Log out',
    theme: 'Appearance', light: 'Light', dark: 'Dark', lang: 'Language', font: 'Font size',
    voice: 'Auto Reading Voice', sm: 'Small', md: 'Medium', lg: 'Large',
    login: 'Sign in', mhs: 'Student', dsn: 'Lecturer', adm: 'Admin / Staff',
    name: 'Full name', fak: 'Faculty', prodi: 'Study program', jab: 'Position',
    submit: 'Submit', token: 'Exam token', start: 'Start exam', wait: 'Waiting for lecturer verification',
    pay: 'Pay', bank: 'Question Bank', tokens: 'Tokens', save: 'Save', empty: 'No data yet.',
    hi: 'Hello', read: 'Auto read', stop: 'Stop', exp: 'Export CSV', pres: 'Attend', mark: 'Highlighter'
  }
};

const VOICES = [['Ayu', 1.5, 1], ['Budi', .8, 1], ['Citra', 1.2, 1.1], ['Dimas', 1, .85], ['Eka', 1.8, .95]];

// Daftar fakultas -> program studi (ubah di sini bila ada perubahan data kampus)
const CAMPUS = {
  'Fakultas Teknik dan Ilmu Komputer': ['Sistem Informasi', 'Teknik Informatika', 'Teknik Mesin', 'Teknik Elektro', 'Teknik Sipil', 'Teknik Industri'],
  'Fakultas Hukum': ['Ilmu Hukum'],
  'Fakultas Ekonomi dan Bisnis': ['Manajemen', 'Akuntansi', 'Ekonomi Pembangunan'],
  'Fakultas Keguruan dan Ilmu Pendidikan': ['Pendidikan Bahasa dan Sastra Indonesia', 'Pendidikan Matematika', 'Pendidikan Bahasa Inggris', 'PGSD', 'PG-PAUD', 'PPKn', 'Pendidikan Biologi'],
  'Fakultas Ilmu Sosial dan Ilmu Politik': ['Ilmu Pemerintahan', 'Administrasi Publik', 'Ilmu Komunikasi'],
  'Fakultas Agama Islam': ['Pendidikan Agama Islam', 'Hukum Ekonomi Syariah'],
  'Fakultas Pertanian': ['Agroteknologi', 'Agribisnis']
};
const T = (id, en) => (typeof S !== 'undefined' && S.lang == 'en') ? en : id;
const fakOpts = (sel = '') => `<option value="">${T('Pilih fakultas', 'Select faculty')}</option>` + Object.keys(CAMPUS).map(f => `<option ${f == sel ? 'selected' : ''}>${esc(f)}</option>`).join('');
const prodiOpts = (f, sel = '') => `<option value="">${T('Pilih program studi', 'Select study program')}</option>` + (CAMPUS[f] || []).map(p => `<option ${p == sel ? 'selected' : ''}>${esc(p)}</option>`).join('');
function fakChg(fid, pid) {
  const f = document.getElementById(fid).value, p = document.getElementById(pid);
  p.innerHTML = prodiOpts(f);
  p.disabled = !f;
}
const pad2 = n => String(n).padStart(2, '0');
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
const hmStr = d => pad2(d.getHours()) + ':' + pad2(d.getMinutes());
