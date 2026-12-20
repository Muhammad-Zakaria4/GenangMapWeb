# Panduan Vibe Coding: GenangMap Banua (Situs Publik + Panel Admin)

Kumpulan prompt siap tempel untuk membangun situs publik dan panel admin GenangMap dengan AI coding agent (Antigravity, Claude Code, Cursor, dan sejenisnya). Jalankan **berurutan, satu prompt satu kali**. Setelah tiap langkah, jalankan aplikasi, cek tampilannya, baru lanjut.

## Aturan main
- Jangan gabungkan beberapa prompt sekaligus. Hasil jadi melenceng dan sulit diperbaiki.
- Commit ke Git setelah tiap langkah berhasil (`git commit -m "langkah 5: beranda"`).
- Kalau hasil tidak sesuai, jangan ulang dari awal. Pakai prompt koreksi di bagian akhir.
- Sumber kebenaran: **DESIGN-INERTIA.md** (aturan dan nilai) dan **Figma** (tampilan). Kalau keduanya beda, Figma yang benar.
- Stack: **Laravel 12 (backend) + Inertia.js + React + Tailwind CSS + MySQL + Leaflet (react-leaflet)**. Tanpa Filament, Blade (selain berkas akar), Alpine.js, dan pustaka UI siap pakai.
- Panduan ini menggantikan versi Blade. Berkas lama `DESIGN.md` dan `VIBE-CODING-PROMPTS.md` jangan dibaca agent.
- Target tampilan: desktop 1440 px, publik juga punya mobile 390 px.
- Aplikasi Android/iOS tidak dibuat. Halaman "Aplikasi" hanya promosi.

## Persiapan (sekali saja, manual)

1. Pakai folder proyek `UAS_GIS_PRAKTEK_C050424013` (kalau sudah ada, jangan dibuat ulang) dan taruh `DESIGN-INERTIA.md` di root. Pindahkan `DESIGN.md` dan `VIBE-CODING-PROMPTS.md` lama (versi Blade) ke folder `arsip/` atau hapus, supaya agent tidak membacanya. Nama berkas baru jangan diubah, karena prompt merujuk ke nama itu.
2. Hubungkan agent ke Figma lewat MCP resmi. Alamat server remote: `https://mcp.figma.com/mcp`. Tambahkan di pengaturan MCP agent, lalu login ke akun Figma saat diminta. Letak menunya beda tiap versi, cek dokumentasi agent kalau tidak ketemu.
3. Rapikan Figma sebelum mulai: beri nama layer yang jelas pada frame yang dipakai, pastikan frame admin baru (Data Genangan, Form Tambah, Form Ubah, Detail panel samping, Dialog Hapus) benar-benar ada di file. Per 20 Des 2026 frame itu belum terbaca di file.
4. Siapkan link per frame. Format: `https://www.figma.com/design/Q7Fi5tyiFXr0eTycW4aY6E/genangmap?node-id=ID` (ganti `:` pada ID dengan `-`).

| Frame | node-id |
|---|---|
| A / Beranda | 511-433 |
| A2 / Peta Genangan (layar penuh) | 497-1969 |
| B / Daftar Lokasi Genangan | 497-2451 |
| C / Pelaporan Masyarakat | 497-2864 |
| C2 / Aplikasi Mobile | 513-456 |
| D / Edukasi Kesiapsiagaan | 497-2944 |
| E / Footer | 497-3025 |
| A / Beranda Mobile (390) | 518-435 |
| A / Beranda Mobile: Menu terbuka | 518-539 |
| Peta Genangan (admin lama) | 153-2638 |

5. Frame admin baru: tambahkan ID-nya ke tabel ini setelah ada.
6. Siapkan lingkungan: PHP 8.3+, Composer, Node.js, MySQL (lokal atau Docker/Laravel Sail).
7. Pasang skill polish (opsional, dipakai di Prompt 15): `npx skills add emilkowalski/skills`

---

## Prompt 00: Tes koneksi Figma dan baca DESIGN-INERTIA.md (tempel paling pertama)

Jalankan setelah MCP Figma terhubung dan `DESIGN-INERTIA.md` ada di root. Tujuannya memastikan agent membaca berkas yang benar dan benar-benar bisa membaca Figma sebelum menulis kode.

```
Baca DESIGN-INERTIA.md di root folder sampai habis. Abaikan DESIGN.md dan VIBE-CODING-PROMPTS.md lama (versi Blade) kalau masih ada, dan abaikan semua instruksi dari percakapan sebelumnya yang menyebut Blade atau Alpine.js. Stack yang berlaku sekarang: Laravel 12 + Inertia.js + React + Tailwind CSS + MySQL + Leaflet.

Lalu baca file Figma lewat MCP Figma:
https://www.figma.com/design/Q7Fi5tyiFXr0eTycW4aY6E/genangmap

Baca frame ini satu per satu (node-id): A / Beranda (511-433), A2 / Peta Genangan (497-1969), B / Daftar Lokasi Genangan (497-2451), C / Pelaporan Masyarakat (497-2864), C2 / Aplikasi Mobile (513-456), D / Edukasi (497-2944), E / Footer (497-3025), Beranda Mobile (518-435), dan Peta Genangan admin (153-2638).

Cek juga apakah frame admin ini ada di file: Data Genangan, Form Tambah, Form Ubah, Detail panel samping, Dialog Hapus.

Jangan menulis kode. Laporkan:
1. Ringkasan 5 poin isi DESIGN-INERTIA.md, termasuk stack-nya.
2. Frame mana yang berhasil dibaca dan mana yang gagal atau tidak ditemukan.
3. Font, warna, dan ukuran hero yang kamu baca dari Figma, dan apakah ada yang berbeda dari DESIGN-INERTIA.md.
4. Kondisi proyek di folder ini sekarang: apa yang sudah ada dan mana yang masih versi Blade.
5. Hal yang belum jelas dan perlu saya putuskan.

Aturan: Figma menang kalau berbeda dari DESIGN-INERTIA.md. Jangan menebak tampilan yang tidak terbaca.
```

Setelah laporannya keluar, cek poin 3 sampai 5. Kalau frame admin baru tidak ditemukan, pastikan frame itu ada di file dan tersimpan, lalu tambahkan node-id-nya di tabel Persiapan. Kalau semuanya beres, lanjut ke Prompt 0.

## Prompt 0: Aturan proyek (tempel setelah Prompt 00, sekali)

Kalau agent mendukung file aturan (di Antigravity: Rules), simpan isi ini di sana supaya selalu terbaca.

```
Kamu akan membantu membangun "GenangMap Banua", situs pemantauan genangan Kota Banjarmasin: situs publik untuk warga dan panel admin untuk Dinas PUPR.

Baca DESIGN-INERTIA.md di root folder sampai habis (abaikan DESIGN.md lama kalau masih ada). Itu sumber kebenaran, bersama frame Figma yang bisa kamu baca lewat MCP Figma.

Aturan untuk SEMUA langkah berikutnya:
1. Ikuti DESIGN-INERTIA.md dan Figma persis: warna, font, ukuran, radius, bayangan, jarak, teks. Jangan mengubah, mengganti, atau "memperbaiki" gaya desain.
2. Stack tetap: Laravel 12 (backend), Inertia.js, React, Tailwind CSS, MySQL, Leaflet lewat react-leaflet. Jangan memakai Blade (selain berkas akar app.blade.php), Alpine.js, Livewire, Filament, starter kit React bawaan Laravel, atau pustaka UI siap pakai (shadcn, MUI, dan sejenisnya).
3. Sebelum membuat halaman, baca frame Figma-nya lewat MCP. Jangan menebak tampilan, dan jangan menyalin koordinat absolut.
4. Jangan menambah fitur, halaman, atau menu yang tidak ada di DESIGN-INERTIA.md atau Figma. Admin hanya punya Peta Genangan, Data Genangan, Keluar.
5. Semua teks UI dalam Bahasa Indonesia persis seperti di Figma. Zona waktu WITA (Asia/Makassar).
6. Jangan memakai font Inter dan jangan hardcode hex di komponen. Pakai token.
7. Tingkat genangan selalu dihitung dari ketinggian (Ringan < 30 cm, Sedang 30-70 cm, Berat > 70 cm), tidak pernah diinput manual.
8. Jangan mengarang data atau teks. Kalau sesuatu belum ada di DESIGN-INERTIA.md atau Figma, beri tanda TODO dan tanyakan.
9. Kerjakan hanya langkah yang diminta. Setelah selesai, ringkas apa yang dibuat dan apa yang belum, lalu berhenti.

Konfirmasi dengan 5 poin singkat apa yang kamu pahami, tanpa menulis kode dulu.
```

## Prompt 1: Setup proyek (migrasi ke Inertia + React), token, dan font

```
Cek dulu isi folder proyek ini. Kalau proyek Laravel 12 sudah ada, JANGAN membuat ulang: ubah yang ada. Kalau belum ada, buat proyek Laravel 12 baru. Gunakan MySQL (atur .env, dan beri tahu saya kalau butuh nilai koneksi).

Target: Laravel 12 + Inertia.js + React + Tailwind CSS + Vite.

Lakukan:
1. Pasang Inertia (adapter Laravel dan @inertiajs/react), React, dan plugin Vite untuk React secara minimal. JANGAN memakai starter kit React bawaan Laravel (laravel new --react, Breeze, shadcn), karena membawa gaya sendiri. Hanya satu berkas Blade yang dipakai: app.blade.php sebagai akar.
2. Hapus Alpine.js dan semua tampilan Blade yang sudah dibuat sebelumnya (layout, komponen). Sebutkan apa saja yang dihapus.
3. Pastikan timezone Asia/Makassar dan locale id (Carbon juga).
4. Pasang font Plus Jakarta Sans (400, 500, 600, 700) dan font mono yang dipakai di Figma untuk label koordinat (baca namanya dari Figma). Jadikan Plus Jakarta Sans font default.
5. Masukkan semua token DESIGN-INERTIA.md bagian 3 ke CSS variables dan theme Tailwind: warna, radius, bayangan, skala jarak 4.
6. Pasang leaflet, react-leaflet, dan lucide-react.
7. Buat struktur resources/js: Pages, Components, Layouts. Buat layout publik dan admin kosong, dan satu halaman uji "/" yang menampilkan teks sederhana lewat Inertia untuk memastikan alurnya jalan.

Jangan membuat komponen atau halaman asli dulu. Jalankan `composer run dev` untuk memastikan server dan Vite menyala, lalu `npm run build` dan `php artisan test`.
```

## Prompt 2: Database, model, dan seeder

```
Buat migrasi, model, dan seeder sesuai DESIGN-INERTIA.md bagian 7:
1. Tabel kecamatan (lima kecamatan Banjarmasin) dan tabel genangan dengan semua kolom di DESIGN-INERTIA.md.
2. Model Genangan: tingkat dihitung otomatis dari tinggi_cm (kurang dari 30 Ringan, 30 sampai 70 Sedang, lebih dari 70 Berat; kosong kalau tinggi kosong). Buat sebagai observer atau accessor yang dites. Kode GM-YYMMDD-001 dibuat otomatis, urut per hari.
3. Scope untuk titik aktif (status terverifikasi) dan accessor waktu relatif bahasa Indonesia.
4. Seeder: 1 akun admin (email dan kata sandi dibaca dari .env, jangan ditulis di kode) dan 48 titik terverifikasi: 12 Berat, 21 Sedang, 15 Ringan, tersebar di lima kecamatan, koordinat realistis di area Banjarmasin (sekitar -3.32, 114.59), nama jalan nyata Banjarmasin, waktu pembaruan bervariasi dari beberapa menit sampai beberapa jam lalu. Tambahkan 3 laporan berstatus menunggu dari warga.
5. Feature test untuk perhitungan tingkat, termasuk batas 30 dan 70.

Jalankan migrasi, seeder, dan test.
```

## Prompt 3: Komponen dasar publik (React)

```
Baca frame A / Beranda (node-id 511-433), E / Footer (497-3025), dan B (497-2451) lewat MCP Figma, lalu buat komponen React reusable di resources/js/Components sesuai DESIGN-INERTIA.md bagian 5 dan 9:
- layout publik: navbar (menu aktif pil biru, tombol Login outline) dan footer
- Tombol (utama, outline, dengan ikon)
- BadgeTingkat (titik solid + tint + teks gelap)
- KartuStatistik (angka besar + label + titik warna)
- KartuLokasi (dari frame B)
- KartuTautanFitur (ikon di kotak tint + panah)
- ChipFilter dan KolomCari

Satu komponen satu berkas, props jelas, gaya hanya lewat token Tailwind. Buat halaman sementara /_komponen (lewat Inertia) yang menampilkan semua varian. Jangan membuat halaman asli dulu.
```

## Prompt 4: Komponen peta (React + Leaflet)

```
Buat komponen peta yang bisa dipakai ulang dengan react-leaflet sesuai DESIGN-INERTIA.md bagian 5.3 sampai 5.5 dan bagian 8:
- MapContainer dengan tile CARTO Voyager (air biru seperti Figma, bukan Positron) dan atribusi wajib tampil
- penanda dari L.divIcon: lingkaran berwarna sesuai tingkat dengan ikon gelombang dan glow, ukuran lebih besar saat terpilih
- komponen PopupDetail (badge, jalan, kecamatan, baris Ketinggian air/Diperbarui/Penyebab/Koordinat, tombol Lihat Detail dan Arah) sebagai panel React di atas peta
- komponen KartuKeterangan
- komponen StatusBar mono (LAT, LON, ZOOM, CRS, TITIK, skala) memakai useMapEvents
- endpoint GET /api/genangan (GeoJSON, hanya titik terverifikasi, cache pendek)

Tampilkan di /_komponen. Pastikan popup, legenda, dan status bar tidak menutupi kontrol peta, dan ikon bawaan Leaflet tidak rusak saat build.
```

## Prompt 5: Beranda

```
Buat halaman / sesuai frame "A / Beranda" (511-433). Baca frame itu dulu dan ikuti persis susunannya: hero dua kolom, peta dengan chip "Data terbaru", popup, kartu "Laporan terbaru", kartu "Keterangan", status bar, lalu seksi "Jelajahi GenangMap" dengan lima kartu.

Empat angka statistik dan chip "Data terbaru" dihitung dari database. Kartu "Laporan terbaru" mengambil laporan terverifikasi terbaru dengan nama disamarkan menjadi "Warga". Entri "Petugas PUPR" hanya tampil kalau datanya ada.

Bandingkan hasil dengan screenshot Figma dan laporkan perbedaannya.
```

## Prompt 6: Peta Genangan layar penuh

```
Buat halaman /peta sesuai frame "A2 / Peta Genangan (layar penuh)" (497-1969). Baca frame itu dulu: panel "KONDISI SAAT INI", kolom cari jalan, dropdown kecamatan, chip filter Semua/Berat/Sedang/Ringan, keterangan, popup, label kecamatan, status bar.

Pencarian dan filter berjalan di sisi klien dari data GeoJSON. Parameter ?id=... memusatkan peta pada satu titik dan membuka popup-nya (dipakai tombol "Lihat Lokasi" di Daftar Genangan). Jangan menambah kontrol yang tidak ada di frame.
```

## Prompt 7: Daftar Genangan

```
Buat halaman /daftar-genangan sesuai frame B (497-2451): eyebrow, judul, deskripsi, chip filter tingkat, grid kartu lokasi, tombol "Lihat Semua Daftar Genangan".

Halaman penuh menambah kolom cari, dropdown kecamatan, dan paginasi memakai komponen yang sudah ada, dengan gaya yang sama (tidak ada frame untuk tambahan ini, jadi buat sederhana dan beri tahu saya apa yang kamu tambahkan). Filter dan pencarian di server (query string). Tombol "Lihat Lokasi" membuka /peta?id=...
```

## Prompt 8: Laporkan Banjir

```
Buat halaman /laporkan sesuai frame C (497-2864): tiga langkah bernomor di kiri, kartu "Formulir Laporan Genangan" di kanan.

Field: Lokasi*, Koordinat* (Lat, Lon, tombol "Lokasi Saya" memakai geolocation browser, dan pemilih titik lewat peta kecil), Foto genangan* (tarik atau klik, pratinjau, JPG/PNG maks 5 MB), Deskripsi kejadian* (penghitung 0/300), tombol "Kirim Laporan".

Server: Form Request dengan validasi (koordinat harus di area Banjarmasin, foto jpg/png maks 5 MB, deskripsi maks 300), throttle, honeypot, foto disimpan di storage publik dengan nama acak. Simpan sebagai genangan status "menunggu", sumber "warga", tinggi kosong. Setelah kirim, tampilkan pesan sukses di halaman yang sama (sesuai gaya Figma, jangan menambah halaman). Tulis feature test untuk validasi dan penyimpanan.
```

## Prompt 9: Edukasi dan Aplikasi

```
Buat dua halaman statis:
1. /edukasi sesuai frame D (497-2944): tiga kolom bernomor, kotak darurat, tombol "Panduan lengkap". Salin teks persis dari Figma, jangan menulis ulang atau menambah isi.
2. /aplikasi sesuai frame C2 (513-456): eyebrow, judul, deskripsi, tiga poin, dua tombol unduh (tautan belum ada, beri TODO), mockup ponsel. Sisa teks template di mockup ("Out for delivery", "James Williams", "$2.00") jangan disalin: ganti dengan layar peta GenangMap sederhana dari komponen yang ada, atau kosongkan dan beri tahu saya.
```

## Prompt 10: Responsif publik

```
Baca frame mobile (518-435 dan 518-539). Buat penyesuaian responsif untuk SEMUA halaman publik:
- ≥1280: sesuai Figma desktop.
- 768-1279: kolom menyusut, grid kartu 2 kolom.
- <768: sesuai frame mobile 390: navbar dengan hamburger dan menu terbuka sebagai panel penuh, hero satu kolom, peta di bawah teks, statistik dua kolom, popup peta menjadi kartu di bagian bawah.

Periksa di lebar 1440, 1280, 1024, 768, dan 390. Tidak ada teks terpotong, tumpang tindih, atau gulir horizontal. Laporkan daftar perbaikan.
```

## Prompt 11: Autentikasi dan kerangka admin

```
Baca frame admin lama "Peta Genangan" (153-2638) untuk gaya sidebar dan topbar, lalu buat:
1. Login admin di /login memakai autentikasi sesi Laravel (tanpa registrasi dan tanpa lupa kata sandi). Belum ada frame: buat sederhana, kartu di tengah dengan gaya publik, dan beri tahu saya.
2. Layout admin di /admin: sidebar (logo, menu Peta Genangan, Data Genangan, tombol Keluar merah), topbar tinggi 70 dengan nama admin, area konten latar bg-page.
3. Semua rute /admin dilindungi middleware auth. Tombol Keluar benar-benar logout (POST + CSRF).

Hanya dua menu. Jangan membuat Dashboard atau menu lain.
```

## Prompt 12: Admin: Peta Genangan

```
Buat /admin/peta sesuai frame "Peta Genangan" admin (153-2638), memakai komponen peta yang sudah ada. Data dari endpoint admin terpisah (di balik login) berisi semua titik. Baca frame dulu dan laporkan apa yang ada di panel filter/legendanya sebelum menulis kode.

Titik berstatus "menunggu" tanpa ketinggian tampil abu-abu (keputusan default, ada di DESIGN-INERTIA.md bagian 11). Jangan menambah kontrol yang tidak ada di frame.
```

## Prompt 13: Admin: Data Genangan (tabel)

```
Baca frame "Data Genangan" (tambahkan node-id-nya di sini) lewat MCP Figma. Kalau frame tidak ditemukan, berhenti dan beri tahu saya.

Buat /admin/genangan: judul, tombol "Tambah", kolom cari, filter (kecamatan, tingkat, status), tabel dengan kolom Lokasi (thumbnail + nama + kode), Kecamatan, Ketinggian, Tingkat, Status, Diperbarui, Aksi (lihat, ubah, hapus). Footer: jumlah data, paginasi, pilihan "5 / halaman". Filter dan paginasi di server lewat query string.

Klik "lihat" membuka panel detail di samping (sesuai frame "Detail panel samping"), tanpa pindah halaman.
```

## Prompt 14: Admin: Form Tambah/Ubah dan Hapus

```
Baca frame "Form Tambah", "Form Ubah", dan "Dialog Hapus" lewat MCP Figma (tambahkan node-id-nya).

Buat /admin/genangan/tambah dan /admin/genangan/{id}/ubah dengan field di DESIGN-INERTIA.md bagian 6.4: nama lokasi, kecamatan, pemilih lokasi lewat peta (klik atau seret penanda mengisi Lat/Lon, dan sebaliknya), ketinggian air dengan pratinjau tingkat otomatis (Alpine.js, aturan sama dengan server), foto dengan pratinjau, deskripsi dengan penghitung /300, status laporan (Menunggu/Terverifikasi/Selesai). Simpan lewat Form Request, upload foto aman, pesan sukses sesuai gaya Figma.

Dialog hapus: modal sesuai frame, menghapus data dan fotonya. Tulis feature test untuk simpan, ubah, hapus, dan akses tanpa login (harus ditolak).
```

## Prompt 15: Polish interaksi (pakai emil-skills)

Butuh skill dari langkah 7 di Persiapan. Kalau skill tidak terpasang, prompt tetap jalan tanpa baris pertama.

```
Gunakan skill emilkowalski/skills untuk memoles interaksi.

BATASAN: jangan mengubah warna, font, ukuran, atau layout. Hanya tambah:
- hover baris tabel, kartu, dan tombol; transisi 150-200ms ease-out
- state :focus-visible (outline 2px biru), :active, dan disabled
- animasi halus saat modal, dropdown, dan popup peta muncul
- hormati prefers-reduced-motion

Laporkan perubahan satu per satu.
```

## Prompt 16: Audit keamanan, aksesibilitas, dan performa

```
Audit seluruh aplikasi:
1. Keamanan: semua rute admin di belakang auth, CSRF aktif, validasi upload (tipe dan ukuran), tidak ada kredensial di kode, nama berkas acak, output Blade ter-escape, throttle di formulir publik dan login, tidak ada data laporan "menunggu" bocor di API publik.
2. Aksesibilitas: kontras teks minimal 4,5:1 (teks abu dan badge), label semua input, navigasi keyboard di menu, modal, dan tabel, aria-label pada tombol ikon, alt pada gambar. Tingkat genangan tidak boleh hanya dibedakan lewat warna: pastikan ada teks atau ikon.
3. Performa: kompres dan lazy-load gambar, tidak ada layout shift, query tanpa N+1 (eager loading), indeks pada kolom status dan tingkat.

Jalankan Lighthouse untuk halaman publik. Perbaiki temuan yang tidak mengubah desain dan laporkan skor sebelum dan sesudah.
```

## Prompt 17: Pencocokan dengan Figma (terakhir)

```
Bandingkan aplikasi yang berjalan dengan frame Figma untuk semua halaman: Beranda, Peta Genangan, Daftar Genangan, Laporkan Banjir, Edukasi, Aplikasi, footer, Beranda mobile (dan menu terbuka), serta admin: Peta Genangan, Data Genangan, Form Tambah/Ubah, Detail panel samping, Dialog Hapus.

Untuk tiap halaman, daftar perbedaan: jarak, ukuran font, warna, radius, tinggi elemen, urutan section, teks, dan perataan tepi. Perbaiki yang berbeda dari Figma. Jika Figma dan DESIGN-INERTIA.md bertentangan, ikuti Figma lalu beri tahu saya agar DESIGN-INERTIA.md diperbarui. Abaikan sisa Inter dan WIB di Figma (ikuti DESIGN-INERTIA.md bagian 10). Jangan menambahkan apa pun yang tidak ada di Figma.
```

---

## Prompt koreksi (siap pakai)

**Hasil melenceng dari desain:**
```
Tampilan di [halaman/komponen] berbeda dari Figma dan DESIGN-INERTIA.md: [sebutkan, misalnya "judul hero terlalu kecil", "badge tidak berwarna"]. Baca ulang frame Figma-nya lewat MCP dan perbaiki hanya bagian itu. Jangan mengubah bagian lain.
```

**Agent menambah hal yang tidak diminta:**
```
Kamu menambahkan [sebutkan] yang tidak ada di DESIGN-INERTIA.md atau Figma. Hapus, dan kembalikan ke sebelum perubahan itu. Ingat aturan Prompt 0.
```

**Ada error:**
```
Terjadi error ini: [tempel pesan error lengkap]. Cari penyebabnya, jelaskan singkat, lalu perbaiki dengan perubahan sekecil mungkin.
```

**Agent mulai memakai paket di luar stack:**
```
Hapus [nama paket]. Stack proyek ini Laravel + Inertia + React + Tailwind + Leaflet saja. Kerjakan ulang bagian itu dengan stack tersebut.
```

**Konteks agent terasa hilang (percakapan panjang):**
```
Baca ulang DESIGN-INERTIA.md dan aturan di Prompt 0, lalu ringkas dalam 5 poin apa yang sudah selesai dan apa langkah berikutnya. Jangan menulis kode.
```

## Sebelum rilis
- [ ] Folder proyek dan berkas kumpulan (zip, laporan) bernama `UAS_GIS_PRAKTEK_C050424013`; `.env` dan folder `vendor` serta `node_modules` tidak ikut dikumpulkan
- [ ] Kata sandi admin diganti, `.env` tidak ikut ke Git, `APP_DEBUG=false`
- [ ] Syarat pemakaian tile peta (CARTO/OSM) dicek untuk skala pemakaian nyata
- [ ] Tautan unduh iOS/Android diisi atau tombol disembunyikan
- [ ] Teks Edukasi, Kebijakan privasi, dan Syarat penggunaan ditinjau pihak berwenang
- [ ] Koordinat titik dicek manual di peta
- [ ] Backup database dan folder foto terjadwal
- [ ] Hak pakai foto dan logo dipastikan
