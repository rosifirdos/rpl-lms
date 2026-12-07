/**
 * generate-panduan-pdf.mjs
 *
 * Menghasilkan berkas PDF "Buku Panduan Mahasiswa E-Learning Kampus" yang
 * benar-benar dapat diunduh dari halaman Panduan Belajar.
 *
 * Jalankan dari direktori `frontend`:
 *   node scripts/generate-panduan-pdf.mjs
 *
 * Hasil: public/docs/buku-panduan-elearning-kampus.pdf
 *
 * Pendekatan: HTML + CSS cetak dirender ke PDF memakai Chromium (Playwright)
 * yang sudah menjadi dependensi pengujian e2e, sehingga tidak menambah
 * dependensi produksi baru.
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT = resolve(__dirname, '..', 'public', 'docs', 'buku-panduan-elearning-kampus.pdf');

const html = /* html */ `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>Buku Panduan Mahasiswa E-Learning Kampus</title>
<style>
  :root {
    --primary: #1f3b73;
    --primary-soft: #e8eefb;
    --accent: #0f766e;
    --accent-soft: #e6f4f1;
    --ink: #0f172a;
    --muted: #475569;
    --line: #dbe2ef;
    --warn: #b45309;
    --warn-soft: #fef3c7;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
    color: var(--ink);
    font-size: 11.5pt;
    line-height: 1.6;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  h1, h2, h3, h4 { color: var(--primary); margin: 0; }
  p { margin: 0 0 10px; }
  a { color: var(--primary); text-decoration: none; }

  /* ---------- Sampul ---------- */
  .cover {
    position: relative;
    height: 257mm;
    padding: 30mm 22mm;
    background: linear-gradient(150deg, #10254d 0%, #1f3b73 45%, #2c5aa8 100%);
    color: #fff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    page-break-after: always;
    overflow: hidden;
  }
  .cover::before {
    content: "";
    position: absolute;
    right: -60mm; top: -60mm;
    width: 160mm; height: 160mm;
    border-radius: 50%;
    background: rgba(255,255,255,0.06);
  }
  .cover::after {
    content: "";
    position: absolute;
    left: -40mm; bottom: -70mm;
    width: 140mm; height: 140mm;
    border-radius: 50%;
    background: rgba(255,255,255,0.05);
  }
  .brand { display: flex; align-items: center; gap: 14px; position: relative; z-index: 1; }
  .brand-mark {
    width: 54px; height: 54px; border-radius: 14px;
    background: rgba(255,255,255,0.16);
    display: flex; align-items: center; justify-content: center;
    font-size: 26px;
  }
  .brand-name { font-size: 15pt; font-weight: 700; letter-spacing: .2px; }
  .brand-sub { font-size: 9.5pt; opacity: .8; letter-spacing: 2px; text-transform: uppercase; }
  .cover-main { position: relative; z-index: 1; margin-top: 12mm; }
  .cover-eyebrow {
    display: inline-block; padding: 6px 14px; border-radius: 999px;
    background: rgba(255,255,255,0.16); font-size: 9pt; font-weight: 600;
    letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 16px;
  }
  .cover-title { font-size: 40pt; line-height: 1.1; color: #fff; font-weight: 800; letter-spacing: -0.5px; }
  .cover-title span { color: #9ec3ff; }
  .cover-desc { margin-top: 16px; font-size: 12.5pt; max-width: 130mm; opacity: .92; }
  .cover-meta {
    margin-top: 16mm; display: flex; gap: 10px; flex-wrap: wrap;
  }
  .cover-chip {
    padding: 8px 14px; border-radius: 10px; font-size: 9.5pt;
    background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.18);
  }
  .cover-foot { position: relative; z-index: 1; font-size: 9.5pt; opacity: .8; }

  /* ---------- Halaman dalam ---------- */
  .page { page-break-after: always; padding: 2mm 0; }
  .page:last-child { page-break-after: auto; }
  .section-label {
    font-size: 9pt; font-weight: 700; letter-spacing: 2px;
    text-transform: uppercase; color: var(--accent); margin-bottom: 4px;
  }
  .page h2 { font-size: 21pt; margin-bottom: 4px; letter-spacing: -0.3px; }
  .rule { height: 3px; width: 46px; background: var(--accent); border-radius: 2px; margin: 10px 0 18px; }
  h3 { font-size: 13pt; margin: 18px 0 6px; }
  h4 { font-size: 11.5pt; margin: 12px 0 4px; color: var(--ink); }
  ul, ol { margin: 6px 0 12px; padding-left: 20px; }
  li { margin: 4px 0; }
  .lead { font-size: 12pt; color: var(--muted); }

  .toc { margin-top: 6mm; }
  .toc-item {
    display: flex; align-items: baseline; gap: 8px;
    padding: 7px 0; border-bottom: 1px dashed var(--line); font-size: 11.5pt;
  }
  .toc-num {
    width: 26px; height: 26px; border-radius: 8px; flex: 0 0 auto;
    background: var(--primary-soft); color: var(--primary);
    display: inline-flex; align-items: center; justify-content: center;
    font-weight: 700; font-size: 10pt;
  }
  .toc-dots { flex: 1; border-bottom: 1px dotted #cbd5e1; transform: translateY(-3px); }
  .toc-page { color: var(--muted); font-weight: 600; }

  .callout {
    border-left: 4px solid var(--accent);
    background: var(--accent-soft);
    padding: 10px 14px; border-radius: 0 10px 10px 0;
    margin: 12px 0; font-size: 10.5pt;
  }
  .callout.warn { border-color: var(--warn); background: var(--warn-soft); }
  .callout strong { color: var(--accent); }
  .callout.warn strong { color: var(--warn); }

  .cards { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 12px 0; }
  .card {
    border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px;
    background: #fbfcff;
  }
  .card h4 { margin: 0 0 4px; color: var(--primary); }
  .card p { margin: 0; font-size: 10pt; color: var(--muted); }

  table { width: 100%; border-collapse: collapse; margin: 10px 0 14px; font-size: 10.5pt; }
  th, td { border: 1px solid var(--line); padding: 7px 10px; text-align: left; vertical-align: top; }
  thead th { background: var(--primary); color: #fff; font-weight: 600; }
  tbody tr:nth-child(even) td { background: #f7f9fd; }

  .steps { counter-reset: step; list-style: none; padding-left: 0; margin: 10px 0 14px; }
  .steps li {
    position: relative; padding-left: 38px; margin: 9px 0; min-height: 26px;
  }
  .steps li::before {
    counter-increment: step; content: counter(step);
    position: absolute; left: 0; top: 0;
    width: 26px; height: 26px; border-radius: 50%;
    background: var(--primary); color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 10pt; font-weight: 700;
  }

  .state-list { list-style: none; padding: 0; margin: 10px 0; }
  .state-list li { display: flex; gap: 10px; align-items: flex-start; margin: 8px 0; }
  .state-badge {
    flex: 0 0 auto; width: 30px; height: 30px; border-radius: 9px;
    display: inline-flex; align-items: center; justify-content: center;
    font-weight: 800; font-size: 12pt;
  }
  .s-a { background: #e2e8f0; color: #334155; }
  .s-b { background: #fef3c7; color: #b45309; }
  .s-c { background: #dcfce7; color: #15803d; }
  .s-d { background: #fee2e2; color: #b91c1c; }

  .faq { border: 1px solid var(--line); border-radius: 12px; overflow: hidden; margin: 10px 0; }
  .faq .q { background: var(--primary-soft); color: var(--primary); font-weight: 600; padding: 9px 14px; font-size: 11pt; }
  .faq .a { padding: 9px 14px; font-size: 10.5pt; color: var(--muted); }

  .kbd {
    font-family: "Consolas", monospace; font-size: 9.5pt;
    background: #eef2f8; border: 1px solid var(--line);
    border-radius: 5px; padding: 1px 6px;
  }
  .contact {
    display: flex; gap: 14px; align-items: center;
    border: 1px solid var(--line); border-radius: 12px; padding: 16px;
    background: #fbfcff; margin-top: 10px;
  }
  .contact-icon {
    width: 46px; height: 46px; border-radius: 12px; flex: 0 0 auto;
    background: var(--primary-soft); color: var(--primary);
    display: flex; align-items: center; justify-content: center; font-size: 22px;
  }
  .small { font-size: 9.5pt; color: var(--muted); }
  .footer-note { margin-top: 18px; padding-top: 10px; border-top: 1px solid var(--line); font-size: 9pt; color: #94a3b8; }
</style>
</head>
<body>

<!-- ================= SAMPUL ================= -->
<section class="cover">
  <div class="brand">
    <div class="brand-mark">🎓</div>
    <div>
      <div class="brand-name">E-Learning Kampus</div>
      <div class="brand-sub">Sistem Pembelajaran Daring</div>
    </div>
  </div>

  <div class="cover-main">
    <span class="cover-eyebrow">Panduan Resmi Mahasiswa</span>
    <h1 class="cover-title">Buku Panduan<br /><span>Mahasiswa</span></h1>
    <p class="cover-desc">
      Petunjuk lengkap penggunaan Learning Management System untuk presensi,
      akses materi, pengumpulan tugas, kuis, ujian, dan pemantauan nilai.
    </p>
    <div class="cover-meta">
      <span class="cover-chip">Edisi 2026/2027</span>
      <span class="cover-chip">Semester Ganjil</span>
      <span class="cover-chip">Untuk Mahasiswa</span>
    </div>
  </div>

  <div class="cover-foot">Diterbitkan oleh Unit IT Kampus · Gedung B Lantai 2</div>
</section>

<!-- ================= DAFTAR ISI ================= -->
<section class="page">
  <div class="section-label">Daftar Isi</div>
  <h2>Apa Saja yang Ada di Buku Ini?</h2>
  <div class="rule"></div>
  <p class="lead">Buku ini disusun mengikuti alur penggunaan sistem dari masuk pertama kali sampai mengunduh rekap nilai.</p>

  <div class="toc">
    <div class="toc-item"><span class="toc-num">1</span><span>Pendahuluan &amp; Peran Pengguna</span><span class="toc-dots"></span><span class="toc-page">3</span></div>
    <div class="toc-item"><span class="toc-num">2</span><span>Masuk, Lupa Kata Sandi, dan Profil</span><span class="toc-dots"></span><span class="toc-page">4</span></div>
    <div class="toc-item"><span class="toc-num">3</span><span>Dasbor &amp; Navigasi</span><span class="toc-dots"></span><span class="toc-page">5</span></div>
    <div class="toc-item"><span class="toc-num">4</span><span>Ruang Kelas &amp; Materi Perkuliahan</span><span class="toc-dots"></span><span class="toc-page">6</span></div>
    <div class="toc-item"><span class="toc-num">5</span><span>Presensi Digital (Aturan 15 Menit)</span><span class="toc-dots"></span><span class="toc-page">7</span></div>
    <div class="toc-item"><span class="toc-num">6</span><span>Pengumpulan Tugas &amp; Rubrik OBE</span><span class="toc-dots"></span><span class="toc-page">8</span></div>
    <div class="toc-item"><span class="toc-num">7</span><span>Kuis, UTS, dan UAS</span><span class="toc-dots"></span><span class="toc-page">9</span></div>
    <div class="toc-item"><span class="toc-num">8</span><span>Rekap Nilai &amp; Kehadiran</span><span class="toc-dots"></span><span class="toc-page">10</span></div>
    <div class="toc-item"><span class="toc-num">9</span><span>Notifikasi &amp; Linimasa</span><span class="toc-dots"></span><span class="toc-page">11</span></div>
    <div class="toc-item"><span class="toc-num">10</span><span>Bantuan, FAQ, dan Kontak IT</span><span class="toc-dots"></span><span class="toc-page">12</span></div>
  </div>
</section>

<!-- ================= BAB 1 ================= -->
<section class="page">
  <div class="section-label">Bab 1</div>
  <h2>Pendahuluan &amp; Peran Pengguna</h2>
  <div class="rule"></div>
  <p class="lead">
    E-Learning Kampus adalah platform pembelajaran daring untuk mendukung
    perkuliahan, presensi, penugasan, dan penilaian secara terintegrasi.
  </p>

  <h3>Tiga peran dalam sistem</h3>
  <table>
    <thead><tr><th>Peran</th><th>Hak akses utama</th></tr></thead>
    <tbody>
      <tr><td><strong>Mahasiswa</strong></td><td>Melihat kelas yang diikuti, mengakses materi, mengisi presensi, mengumpulkan tugas, mengerjakan kuis/ujian, dan melihat nilai pribadi.</td></tr>
      <tr><td><strong>Dosen</strong></td><td>Mengelola kelas, membuka sesi presensi, mengunggah materi, membuat tugas/kuis/ujian, serta menilai hasil mahasiswa.</td></tr>
      <tr><td><strong>Admin</strong></td><td>Mengelola pengguna, mata kuliah, pembukaan kelas, enrollment, konfigurasi sistem, dan jejak audit.</td></tr>
    </tbody>
  </table>

  <div class="callout">
    <strong>Keamanan data.</strong> Hak akses ditentukan oleh peran akun Anda.
    Anda hanya dapat melihat data kelas dan nilai milik sendiri — pembatasan ini
    ditegakkan di server, bukan hanya di tampilan.
  </div>

  <h3>Simbol dan istilah yang sering muncul</h3>
  <ul>
    <li><strong>SKS</strong> — satuan kredit semester pada mata kuliah.</li>
    <li><strong>Pertemuan (P1–P16)</strong> — sesi perkuliahan dalam satu semester.</li>
    <li><strong>UTS / UAS</strong> — Ujian Tengah/Akhir Semester pada pertemuan ke-8 dan ke-16.</li>
    <li><strong>CPMK / OBE</strong> — capaian pembelajaran dan rubrik penilaian berbasis hasil.</li>
    <li><strong>BR-011 / BR-012</strong> — aturan bisnis presensi 15 menit dan syarat kehadiran 75%.</li>
  </ul>
</section>

<!-- ================= BAB 2 ================= -->
<section class="page">
  <div class="section-label">Bab 2</div>
  <h2>Masuk, Lupa Kata Sandi, dan Profil</h2>
  <div class="rule"></div>

  <h3>2.1 Masuk ke sistem</h3>
  <ol class="steps">
    <li>Buka alamat E-Learning Kampus di peramban (Chrome, Edge, atau Firefox).</li>
    <li>Masukkan <strong>username</strong> atau <strong>email kampus</strong> dan kata sandi Anda.</li>
    <li>Klik <strong>Masuk</strong>. Anda akan diarahkan ke dasbor sesuai peran.</li>
  </ol>

  <h3>2.2 Lupa kata sandi</h3>
  <ol class="steps">
    <li>Klik tautan <strong>Lupa Kata Sandi</strong> pada halaman masuk.</li>
    <li>Masukkan email kampus yang terdaftar, lalu kirim permintaan reset.</li>
    <li>Buka tautan pada email, buat kata sandi baru, lalu masuk kembali.</li>
  </ol>

  <h3>2.3 Mengelola profil</h3>
  <p>Buka menu profil di pojok kanan atas, lalu pilih <strong>Profil Saya</strong>. Anda dapat memperbarui data kontak dan foto profil, serta mengganti kata sandi melalui menu <strong>Ganti Kata Sandi</strong>.</p>

  <div class="callout warn">
    <strong>Jaga kerahasiaan akun.</strong> Jangan membagikan kata sandi atau
    membiarkan orang lain memakai akun Anda. Segera ganti kata sandi bila
    mencurigai akses tidak sah.
  </div>
</section>

<!-- ================= BAB 3 ================= -->
<section class="page">
  <div class="section-label">Bab 3</div>
  <h2>Dasbor &amp; Navigasi</h2>
  <div class="rule"></div>
  <p class="lead">Dasbor menampilkan ringkasan aktivitas dan pintasan ke fitur utama.</p>

  <div class="cards">
    <div class="card"><h4>Kelas Saya</h4><p>Daftar kelas yang Anda ikuti beserta kode mata kuliah, dosen, dan jumlah pertemuan.</p></div>
    <div class="card"><h4>Linimasa</h4><p>Agenda terdekat: tugas, kuis, ujian, dan sesi presensi dalam satu tampilan.</p></div>
    <div class="card"><h4>Notifikasi</h4><p>Ikon lonceng menampilkan pemberitahuan terbaru dan jumlah yang belum dibaca.</p></div>
    <div class="card"><h4>Pencarian</h4><p>Tekan <span class="kbd">Ctrl</span> + <span class="kbd">K</span> untuk mencari kelas, materi, atau tugas.</p></div>
  </div>

  <h3>Menu samping</h3>
  <p>Menu di sisi kiri berisi navigasi sesuai peran Anda. Di perangkat seluler, menu tampil sebagai panel yang dapat dibuka melalui ikon garis tiga di sudut kiri atas.</p>

  <h3>Mode terang dan gelap</h3>
  <p>Gunakan tombol mode di header untuk beralih antara tampilan terang dan gelap. Pilihan ini membantu kenyamanan membaca pada kondisi cahaya berbeda.</p>

  <div class="callout">
    <strong>Tips.</strong> Mulai hari dengan membuka <strong>Linimasa</strong>
    untuk melihat tenggat tugas dan jadwal ujian terdekat.
  </div>
</section>

<!-- ================= BAB 4 ================= -->
<section class="page">
  <div class="section-label">Bab 4</div>
  <h2>Ruang Kelas &amp; Materi Perkuliahan</h2>
  <div class="rule"></div>

  <h3>4.1 Membuka ruang kelas</h3>
  <ol class="steps">
    <li>Buka menu <strong>Kelas Saya</strong> atau klik kartu kelas di dasbor.</li>
    <li>Pilih kelas yang ingin dibuka.</li>
    <li>Telusuri pertemuan <strong>P1 hingga P16</strong> sesuai jadwal silabus.</li>
  </ol>

  <h3>4.2 Mengakses materi</h3>
  <p>Pada tiap pertemuan tersedia materi perkuliahan dalam bentuk PDF, presentasi, atau tautan video. Klik judul materi untuk membuka atau mengunduhnya.</p>
  <ul>
    <li>Materi terikat hak cipta akademik dan hanya untuk mahasiswa terdaftar.</li>
    <li>Unduhan menggunakan koneksi terautentikasi — pastikan Anda masih masuk ke sistem.</li>
    <li>Bila materi tidak dapat dibuka, periksa koneksi lalu muat ulang halaman.</li>
  </ul>

  <h3>4.3 Struktur pertemuan</h3>
  <table>
    <thead><tr><th>Bagian</th><th>Isi</th></tr></thead>
    <tbody>
      <tr><td>Materi</td><td>Bahan bacaan, slide, dan tautan referensi.</td></tr>
      <tr><td>Presensi</td><td>Sesi kehadiran yang dibuka dosen pada jam kuliah.</td></tr>
      <tr><td>Tugas</td><td>Penugasan terstruktur dengan tenggat dan rubrik.</td></tr>
      <tr><td>Kuis / Ujian</td><td>Evaluasi daring dengan batas waktu dari server.</td></tr>
    </tbody>
  </table>
</section>

<!-- ================= BAB 5 ================= -->
<section class="page">
  <div class="section-label">Bab 5</div>
  <h2>Presensi Digital (Aturan 15 Menit)</h2>
  <div class="rule"></div>
  <p class="lead">
    Presensi dibuka dosen pada jam perkuliahan. Anda memiliki toleransi
    <strong>15 menit</strong> untuk mengirim bukti kehadiran (BR-011).
  </p>

  <h3>5.1 Empat status presensi</h3>
  <ul class="state-list">
    <li><span class="state-badge s-a">A</span><div><strong>Belum dibuka.</strong> Dosen belum memulai sesi presensi.</div></li>
    <li><span class="state-badge s-b">B</span><div><strong>Sesi terbuka.</strong> Hitung mundur 15 menit berjalan. Segera kirim bukti presensi.</div></li>
    <li><span class="state-badge s-c">C</span><div><strong>Hadir sah.</strong> Server memvalidasi kehadiran dan menerbitkan token bukti.</div></li>
    <li><span class="state-badge s-d">D</span><div><strong>Alpa / terlambat.</strong> Waktu habis sebelum bukti dikirim.</div></li>
  </ul>

  <h3>5.2 Langkah mengisi presensi</h3>
  <ol class="steps">
    <li>Buka pertemuan yang sedang berlangsung saat dosen membuka sesi.</li>
    <li>Perhatikan hitung mundur 15 menit pada kartu presensi.</li>
    <li>Klik <strong>Kirim Bukti Presensi</strong> sebelum waktu habis.</li>
    <li>Tunggu konfirmasi server hingga status berubah menjadi <strong>Hadir Sah</strong>.</li>
  </ol>

  <div class="callout warn">
    <strong>Penting.</strong> Pastikan koneksi stabil sebelum menekan tombol
    validasi. Kehadiran dihitung setelah server memberikan konfirmasi, bukan
    saat tombol ditekan.
  </div>

  <h3>5.3 Koreksi presensi (FR-039)</h3>
  <p>Bila Anda berhalangan hadir karena sakit, izin resmi, atau kendala teknis, ajukan koreksi:</p>
  <ol class="steps">
    <li>Buka halaman <strong>Rekap Kehadiran Saya</strong> pada kelas terkait.</li>
    <li>Pada pertemuan yang dimaksud, klik <strong>Ajukan Koreksi Presensi</strong>.</li>
    <li>Pilih alasan dan tulis penjelasan rinci, lampirkan bukti bila diminta.</li>
    <li>Dosen akan memverifikasi melalui menu Daftar Hadir &amp; Koreksi.</li>
  </ol>
</section>

<!-- ================= BAB 6 ================= -->
<section class="page">
  <div class="section-label">Bab 6</div>
  <h2>Pengumpulan Tugas &amp; Rubrik OBE</h2>
  <div class="rule"></div>

  <h3>6.1 Sebelum mengumpulkan</h3>
  <ul>
    <li>Perhatikan tanggal dan jam <strong>batas akhir (deadline)</strong>.</li>
    <li>Siapkan berkas sesuai format yang diizinkan: <strong>.pdf, .docx, .xlsx, atau .zip</strong>.</li>
    <li>Ukuran maksimum mengikuti kebijakan sistem (umumnya 5–10 MB).</li>
  </ul>

  <h3>6.2 Langkah pengumpulan</h3>
  <ol class="steps">
    <li>Buka sesi tugas pada kelas yang sesuai.</li>
    <li>Seret berkas ke area unggah, atau klik <strong>Pilih Berkas</strong>.</li>
    <li>Periksa nama dan ukuran berkas yang tampil.</li>
    <li>Klik <strong>Unggah Jawaban</strong> dan tunggu indikator progres selesai.</li>
    <li>Konfirmasi tanda terima akan ditampilkan setelah berhasil.</li>
  </ol>

  <div class="callout">
    <strong>Satu jawaban per tugas.</strong> Mengunggah ulang sebelum dinilai akan
    <strong>menimpa</strong> berkas sebelumnya dan memperbarui waktu kumpul.
    Setelah tugas dinilai, jawaban tidak dapat diganti.
  </div>

  <h3>6.3 Keterlambatan dan penilaian</h3>
  <p>Jika pengumpulan melewati tenggat, sistem menandai jawaban sebagai <strong>terlambat</strong> (bila diizinkan dosen). Dosen menilai berdasarkan rubrik CPMK dengan skor <strong>0–100</strong> beserta catatan evaluator.</p>

  <h3>6.4 Mengunduh jawaban</h3>
  <p>Berkas yang telah Anda kumpulkan dapat diunduh kembali melalui tombol <strong>Unduh Jawaban Saya</strong> pada kartu pengumpulan.</p>
</section>

<!-- ================= BAB 7 ================= -->
<section class="page">
  <div class="section-label">Bab 7</div>
  <h2>Kuis, UTS, dan UAS</h2>
  <div class="rule"></div>

  <h3>7.1 Mengerjakan kuis</h3>
  <ol class="steps">
    <li>Buka kuis dari daftar kuis pada kelas atau dari Linimasa.</li>
    <li>Baca petunjuk, jumlah soal, dan batas waktu.</li>
    <li>Jawab soal sebelum waktu habis; timer berjalan dari server.</li>
    <li>Klik <strong>Kumpulkan</strong> untuk mengirim jawaban.</li>
  </ol>

  <div class="callout warn">
    <strong>Waktu dari server.</strong> Sisa waktu mengikuti jam server, bukan jam
    perangkat Anda. Jangan menutup halaman saat pengerjaan berlangsung.
  </div>

  <h3>7.2 Syarat mengikuti UTS/UAS (BR-012)</h3>
  <p>Mahasiswa wajib memiliki persentase kehadiran minimal <strong>75%</strong> dari total pertemuan untuk dapat mengikuti ujian. Status kelayakan dapat dilihat pada halaman <strong>Kelayakan Ujian</strong>.</p>
  <table>
    <thead><tr><th>Kehadiran</th><th>Status kelayakan</th></tr></thead>
    <tbody>
      <tr><td>≥ 75%</td><td>Memenuhi syarat mengikuti ujian.</td></tr>
      <tr><td>&lt; 75%</td><td>Berisiko / belum memenuhi syarat — hubungi dosen pengampu.</td></tr>
    </tbody>
  </table>

  <h3>7.3 Jenis soal</h3>
  <ul>
    <li><strong>Pilihan ganda</strong> — dinilai otomatis oleh sistem.</li>
    <li><strong>Esai</strong> — dinilai dosen melalui halaman pemeriksaan.</li>
  </ul>
</section>

<!-- ================= BAB 8 ================= -->
<section class="page">
  <div class="section-label">Bab 8</div>
  <h2>Rekap Nilai &amp; Kehadiran</h2>
  <div class="rule"></div>

  <h3>8.1 Melihat nilai</h3>
  <p>Buka menu <strong>Rekap Nilai &amp; Presensi</strong>, lalu pilih kelas. Mahasiswa hanya melihat baris nilainya sendiri (sesuai kebijakan privasi data).</p>

  <h3>8.2 Komponen penilaian</h3>
  <table>
    <thead><tr><th>Komponen</th><th>Keterangan</th></tr></thead>
    <tbody>
      <tr><td>Tugas</td><td>Nilai tugas terstruktur sesuai rubrik.</td></tr>
      <tr><td>Kuis</td><td>Nilai kuis daring.</td></tr>
      <tr><td>UTS / UAS</td><td>Nilai ujian tengah dan akhir semester.</td></tr>
      <tr><td>Presensi</td><td>Persentase kehadiran sebagai syarat kelayakan.</td></tr>
    </tbody>
  </table>

  <h3>8.3 Rekap kehadiran</h3>
  <p>Halaman <strong>Rekap Kehadiran Saya</strong> menampilkan matriks kehadiran per pertemuan beserta total Hadir, Sakit, Izin, dan Alpa. Gunakan informasi ini untuk memantau pemenuhan syarat 75%.</p>

  <div class="callout">
    <strong>Nilai belum muncul?</strong> Nilai esai dan tugas diperbarui setelah
    dosen menyelesaikan penilaian. Muat ulang halaman beberapa saat kemudian.
  </div>
</section>

<!-- ================= BAB 9 ================= -->
<section class="page">
  <div class="section-label">Bab 9</div>
  <h2>Notifikasi &amp; Linimasa</h2>
  <div class="rule"></div>

  <h3>9.1 Lonceng notifikasi</h3>
  <p>Ikon lonceng di header menampilkan jumlah pemberitahuan yang belum dibaca. Klik ikon untuk membuka daftar terbaru, lalu pilih notifikasi untuk menandainya dibaca dan menuju halaman terkait.</p>
  <ul>
    <li>Notifikasi mencakup presensi dibuka, tugas baru, nilai dipublikasikan, dan enrollment.</li>
    <li>Tombol <strong>Tandai Semua Dibaca</strong> tersedia di bagian atas daftar.</li>
    <li>Halaman <strong>Notifikasi</strong> menyediakan filter dan riwayat lengkap.</li>
  </ul>

  <h3>9.2 Linimasa</h3>
  <p>Linimasa menggabungkan agenda dari seluruh kelas: tenggat tugas, jadwal kuis, ujian, dan sesi presensi. Gunakan filter kelas atau jenis aktivitas untuk mempersempit tampilan.</p>

  <div class="cards">
    <div class="card"><h4>Prioritas hari ini</h4><p>Item dengan tenggat terdekat ditampilkan lebih dulu.</p></div>
    <div class="card"><h4>Deep-link</h4><p>Klik item untuk langsung membuka halaman tugas, kuis, atau ujian terkait.</p></div>
  </div>
</section>

<!-- ================= BAB 10 ================= -->
<section class="page">
  <div class="section-label">Bab 10</div>
  <h2>Bantuan, FAQ, dan Kontak IT</h2>
  <div class="rule"></div>

  <h3>10.1 Pertanyaan yang sering diajukan</h3>
  <div class="faq">
    <div class="q">Saya tidak bisa masuk ke akun.</div>
    <div class="a">Periksa username/email dan kata sandi. Gunakan fitur Lupa Kata Sandi. Bila masih gagal, hubungi Unit IT Kampus.</div>
  </div>
  <div class="faq">
    <div class="q">Tombol presensi tidak muncul.</div>
    <div class="a">Presensi hanya tampil saat dosen membuka sesi pada jam kuliah. Muat ulang halaman; bila tetap tidak ada, hubungi dosen pengampu.</div>
  </div>
  <div class="faq">
    <div class="q">Unggahan tugas gagal.</div>
    <div class="a">Pastikan format berkas sesuai (.pdf/.docx/.xlsx/.zip) dan ukurannya tidak melebihi batas. Periksa koneksi lalu coba lagi.</div>
  </div>
  <div class="faq">
    <div class="q">Nilai saya belum muncul.</div>
    <div class="a">Nilai esai dan tugas tampil setelah dosen menilai. Tunggu pembaruan atau hubungi dosen pengampu.</div>
  </div>
  <div class="faq">
    <div class="q">Saya terkendala kehadiran di bawah 75%.</div>
    <div class="a">Ajukan koreksi presensi dengan bukti pendukung, lalu koordinasikan dengan dosen pengampu atau ketua program studi.</div>
  </div>

  <h3>10.2 Hubungi Unit IT Kampus</h3>
  <div class="contact">
    <div class="contact-icon">🛟</div>
    <div>
      <p style="margin:0"><strong>Unit IT Kampus</strong></p>
      <p style="margin:0" class="small">Gedung B Lantai 2 · Jam layanan: Senin–Jumat, 08.00–16.00 WIB</p>
      <p style="margin:0" class="small">Sertakan NIM, nama, kelas, dan tangkapan layar kendala agar penanganan lebih cepat.</p>
    </div>
  </div>

  <div class="footer-note">
    Buku Panduan Mahasiswa E-Learning Kampus · Edisi 2026/2027 · Dokumen ini
    dapat diperbarui sewaktu-waktu sesuai kebijakan akademik kampus.
  </div>
</section>

</body>
</html>`;

mkdirSync(dirname(OUTPUT), { recursive: true });

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: OUTPUT,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate:
      '<div style="width:100%;font-family:Segoe UI,Arial,sans-serif;font-size:8pt;color:#94a3b8;padding:0 16mm;display:flex;justify-content:space-between;">' +
      '<span>Buku Panduan Mahasiswa E-Learning Kampus</span>' +
      '<span>Halaman <span class="pageNumber"></span> dari <span class="totalPages"></span></span>' +
      '</div>',
    margin: { top: '14mm', bottom: '16mm', left: '16mm', right: '16mm' },
  });
} finally {
  await browser.close();
}

console.log(`PDF dibuat: ${OUTPUT}`);