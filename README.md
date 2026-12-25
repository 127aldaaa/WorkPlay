# WorkPlay 2.0 — Chocolate Pink 3D Career Lab

WorkPlay adalah prototipe web eksplorasi karier yang mengikuti alur proyek: asesmen preferensi awal, pemilihan trek profesi, simulasi studi kasus, pencatatan log interaksi, penilaian performa, analisis skill gap, dan rekomendasi materi.

## Teknologi
- HTML untuk struktur halaman.
- CSS untuk tema chocolate brown dan blush pink.
- JavaScript browser untuk interaksi dan navigasi.
- Three.js untuk ruang simulasi 3D berbasis WebGL.
- Node.js + Express untuk API dan server lokal.
- JSON lokal untuk penyimpanan akun, asesmen, dan riwayat. Tidak memakai SQLite atau modul native.
- bcryptjs untuk hash kata sandi.

## Menjalankan di Windows
1. Ekstrak ZIP ini. Pastikan folder yang dibuka adalah `WorkPlay-3D-Final` dan file `package.json` langsung terlihat di Explorer VS Code.
2. Buka folder tersebut di VS Code.
3. Terminal → New Terminal. Pilih Command Prompt atau PowerShell.
4. Jalankan:

   ```bash
   npm install
   ```

5. Setelah selesai, jalankan:

   ```bash
   npm start
   ```

6. Buka `http://localhost:3000` di browser.
7. Daftar akun, buka Trek Karier, lalu pilih salah satu profesi.

Three.js diunduh sebagai package JavaScript biasa melalui npm dan disajikan secara lokal oleh Express. Tidak perlu CDN saat simulasi berjalan. Koneksi internet diperlukan saat `npm install` untuk mengunduh dependencies.

## Kontrol ruang 3D
- Klik area 3D untuk mengunci pointer mouse dan melihat sekeliling. Tekan `Esc` untuk melepas pointer.
- `W`, `A`, `S`, `D` atau tombol panah: bergerak.
- `E`: berinteraksi dengan workstation atau papan kerja terdekat.
- Jika pointer lock tidak tersedia, klik dan seret mouse di area 3D untuk melihat sekeliling.

## Trek simulasi
- UI/UX Designer: ruang Design Studio, penyusunan halaman, komponen, dan alur navigasi.
- Digital Marketing: ruang Campaign Studio, pemilihan audiens, konten, anggaran, dan KPI.
- Data Analyst: ruang Data Lab, identifikasi masalah, pembersihan, metode analisis, dan interpretasi.

Aktivitas ruang 3D dan tindakan pada tugas ikut disertakan dalam data simulasi yang dikirim ke API dan disimpan pada riwayat. Skor merupakan aturan heuristik prototipe, bukan hasil validasi ahli atau standar industri final. Nilai target dan ambang gap perlu divalidasi oleh pakar sebelum dipakai sebagai instrumen penilaian resmi.

## Struktur proyek
- `server.js` — API, autentikasi, penilaian, penyimpanan.
- `public/index.html` — kerangka halaman.
- `public/style.css` — tema dan tata letak.
- `public/app.js` — navigasi, asesmen, formulir simulasi, hasil.
- `public/simulator3d.js` — ruang 3D Three.js, gerakan orang pertama, hotspot interaksi.
- `public/assets/` — logo WorkPlay.
- `workplay-data.json` — dibuat otomatis saat data pertama disimpan.

## Catatan keamanan
Ini prototipe lokal untuk demo, bukan deployment produksi. Sebelum dipublikasikan, ganti session secret, gunakan HTTPS, atur cookie secure, tambah perlindungan CSRF/rate limiting, validasi input lebih ketat, dan gunakan database server yang sesuai. File JSON lokal tidak cocok untuk banyak pengguna serentak.


## Panduan mengubah konten tanpa mengubah alur sistem
- Pertanyaan dan pilihan asesmen: `public/app.js`, bagian `const questions` di awal file. Setiap pilihan memakai `v` bernilai `uiux`, `marketing`, atau `data` untuk membentuk preferensi trek.
- Cara asesmen ditampilkan dan divalidasi: fungsi `assessmentPage()` di `public/app.js`.
- Warna, ukuran teks, jarak, dan keadaan pilihan aktif: bagian Assessment di akhir `public/style.css`.
- Bobot indikator, nilai acuan, dan materi belajar per indikator: objek `TRACKS` di `server.js`.
- Perhitungan skor, skill gap, dan pemilihan rekomendasi: endpoint `POST /api/simulation/:track` di `server.js`.
- Kerangka halaman global (header, area konten, stylesheet, dan pemanggilan JavaScript): `public/index.html`. Isi asesmen bukan ditulis di `index.html`, melainkan dibentuk oleh `app.js`.

## Cara membaca rekomendasi belajar
Rekomendasi materi muncul dari indikator simulasi yang memiliki gap minimal 10 poin terhadap nilai acuan prototipe. Setiap rekomendasi memuat tujuan, topik, latihan, dan hasil belajar yang diharapkan. Ini adalah jalur materi belajar yang disusun dalam prototipe, bukan klaim bahwa WorkPlay sudah terhubung dengan penyedia bootcamp eksternal. Nilai acuan dan rubrik tetap perlu diuji/ divalidasi sebelum digunakan sebagai alat ukur profesional.
