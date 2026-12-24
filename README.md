# CBT AI — Portal Akademik & Ujian Kampus

Platform ujian berbasis komputer (CBT) dan portal akademik untuk **Mahasiswa**, **Dosen**, dan **Admin / TU** (Universitas Pancasakti Tegal). Murni HTML + CSS + JS, data tersimpan di browser (localStorage).

## Fitur per portal
**Login** — Fakultas lalu Program Studi berupa pilihan bertingkat (mahasiswa & dosen). Admin/TU memilih jabatan *Admin* atau *TU*.

**Mahasiswa** — Beranda berupa feed (tugas, ujian, materi, presensi, informasi dari dosen & admin) · Ujian: masukkan token, hasil tampil otomatis seperti rapor (benar/salah/kosong, huruf, bobot, IPK, unduh PDF) · Tugas · Keuangan + nota · Kalender · Materi (auto reading & stabilo).

**Dosen** — Beranda feed (informasi dari admin, bisa membagikan informasi ke mahasiswa) · Tugas & Ujian bergaya kelas, bisa unggah soal PDF/Word (dibaca otomatis; format `1. pertanyaan`, `a. opsi`, `Jawaban: B`), kunci jawaban bisa diatur, token ujian otomatis saat dipublikasikan · Transkrip & IPK: pilih Ujian / Kehadiran / Tugas / Project / Transkrip, cari NIM (opsional) · Absensi: pilih fakultas, prodi, tanggal, jam buka-tutup, lalu cek kehadiran (hadir / izin / alfa) · Keuangan (tagihan dari admin).

**Admin / TU** — Beranda feed · Keuangan: buat tagihan (UKT, biaya ujian, dll.) untuk mahasiswa atau dosen (semua / fakultas / prodi / perorangan), tab UKT & Ujian terpisah, verifikasi pembayaran, nota/invoice · Laporan: grafik lingkaran, batang, garis beranimasi + analisa.

## Tampilan & animasi (update 2)
- Splash pembuka: foto kampus zoom-out, judul naik per kata, kata bergeser (bisa dilewati dengan klik). Tampil sekali per sesi.
- Login: masuk berurutan, progres pengisian form, goyang saat kolom kosong, efek air di bawah kursor (hanya di login, perangkat dengan mouse).
- Semua halaman: transisi antar menu, indikator menu meluncur, angka naik, muncul saat scroll, efek klik, progres scroll.
- Tugas & Ujian mahasiswa kini bergaya kelas (sama dengan dosen).
- Tema gelap sekarang abu-hitam netral. Semua animasi hanya memakai transform/opacity dan otomatis mati jika perangkat meminta *reduce motion*.
- File baru: `css/theme.css`, `css/motion.css`, `js/motion.js`, `js/student.js`. Font Manrope dimuat dari Google Fonts (tanpa internet otomatis memakai font sistem).

## Catatan
- Animasi bubble/aurora sudah dihapus; hanya transisi ringan.
- Daftar fakultas & prodi ada di `js/data.js` (konstanta `CAMPUS`), silakan sesuaikan.
- Mahasiswa/dosen harus login sekali agar terdaftar dan bisa menerima tagihan.
- Membaca soal dari PDF memerlukan koneksi internet (pdf.js); file Word `.docx` bekerja offline.
- `bank_soal.py`: kelola bank soal dari file `bank_soal.json` hasil ekspor portal dosen (tambah, cari, ubah, hapus, statistik, ekspor CSV).

## Cara menjalankan
Buka folder `cbt-ai` di VS Code, jalankan `index.html` dengan **Live Server** atau buka langsung di browser.
