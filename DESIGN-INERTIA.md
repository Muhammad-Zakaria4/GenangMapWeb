# DESIGN.md: GenangMap Banua (Situs Publik + Panel Admin)

Acuan desain untuk vibe coding. Sumber: file Figma "genangmap" (file key `Q7Fi5tyiFXr0eTycW4aY6E`, Page 1). Semua teks UI dalam **Bahasa Indonesia**. Target utama **desktop 1440**. Situs publik punya versi mobile 390 (bagian 5.9).

**Stack**: satu proyek **Laravel 12 (backend) + Inertia.js + React + Tailwind CSS**, database **MySQL**. Laravel mengurus database, login, validasi, dan upload foto; semua tampilan adalah komponen React di `resources/js`, tanpa API terpisah. Peta: **Leaflet lewat `react-leaflet`** dengan tile gratis (bagian 8). Tanpa Filament, tanpa Blade (selain berkas akar `app.blade.php`), tanpa Alpine.js, tanpa starter kit React bawaan Laravel, dan tanpa pustaka UI siap pakai (shadcn, MUI, Chakra, dan sejenisnya): semua tampilan dibuat sendiri mengikuti Figma. Dijalankan dengan `composer run dev` (server PHP + Vite sekaligus). Rute `/` dan turunannya untuk publik, `/admin/...` untuk panel admin.

> Aturan emas: ikuti Figma. Kalau dokumen ini bertentangan dengan Figma, Figma menang dan beri tahu saya agar dokumen diperbarui. Kalau token belum ada di sini, pakai nilai terdekat dari tabel, jangan mengarang warna atau font baru. Ukuran yang tidak tertulis di sini (ukuran hero, jarak antarseksi) dibaca dari Figma lewat MCP, bukan ditebak.

---

## 0. Status Figma (dibaca 20 Des 2026)

| Kelompok | Frame | Status |
|---|---|---|
| Publik desktop | A / Beranda, A2 / Peta Genangan (layar penuh), B / Daftar Lokasi Genangan, C / Pelaporan Masyarakat, C2 / Aplikasi Mobile, D / Edukasi Kesiapsiagaan, E / Footer | Terbaru, dipakai |
| Publik mobile | A / Beranda Mobile (390), A / Beranda Mobile: Menu terbuka | Terbaru, dipakai |
| Admin lama | Dashboard, Dashboard #1, Verti, Verifikasi Laporan (Belum Dipilih), Detail Tindak Lanjut, Form Tindak Lanjut, Form Laporan, Statistik, Pengaturan, Konfirmasi Hapus | **Tidak dibuat sebagai halaman.** Hanya referensi gaya (sidebar, tabel, badge, form) |
| Admin lama | Peta Genangan (153:2638) | Dipertahankan, dijadikan halaman admin Peta Genangan |
| Admin baru | Data Genangan, Form Tambah, Form Ubah, Detail panel samping, Dialog Hapus | **Belum ditemukan di file saat dibaca.** Harus ada di Figma sebelum langkah admin dikerjakan |

Kalau frame admin baru tidak ada, agent berhenti dan melapor, jangan menggambar sendiri.

## 1. Ringkasan Produk

- **Nama**: GenangMap, sub-judul "Banua Monitoring". Pemantauan genangan di lima kecamatan Kota Banjarmasin.
- **Warga (publik)**: melihat peta dan daftar genangan terverifikasi, mengirim laporan dengan foto dan lokasi, membaca edukasi kesiapsiagaan, melihat promosi aplikasi mobile.
- **Admin (Dinas PUPR)**: login, melihat peta, mengelola data genangan (tambah, ubah, hapus), memverifikasi laporan warga lewat perubahan status.
- **Nuansa**: bersih, tenang, peta jadi elemen utama (gaya referensi felt.com, tidak dijiplak). Latar putih dan abu kebiruan muda, satu warna aksen biru, tingkat genangan hijau/kuning/merah. Hindari kesan template dashboard: sedikit gradasi, bayangan, dan border.

## 2. Peta Halaman

### 2.1 Publik

| Rute | Frame Figma | Isi |
|---|---|---|
| `/` | A / Beranda | hero + peta kecil + statistik + "Jelajahi GenangMap" (5 kartu) |
| `/peta` | A2 / Peta Genangan (layar penuh) | peta penuh, pencarian, filter, legenda, popup |
| `/daftar-genangan` | B / Daftar Lokasi Genangan | filter tingkat + kartu lokasi |
| `/laporkan` | C / Pelaporan Masyarakat | 3 langkah + formulir laporan |
| `/edukasi` | D / Edukasi Kesiapsiagaan | tiga tahap: sebelum, saat, setelah banjir |
| `/aplikasi` | C2 / Aplikasi Mobile | promosi aplikasi (tidak ada aplikasi yang dibuat) |
| (komponen) | E / Footer | footer di semua halaman publik |
| `/login` | belum ada frame | login admin, lihat 6.1 |

Frame B, C, D, C2 di Figma tersusun vertikal, tetapi masing-masing punya navbar sendiri: perlakukan sebagai halaman terpisah dengan navbar dan footer bersama.

### 2.2 Admin (semua diawali `/admin`)

| Rute | Frame Figma | Isi |
|---|---|---|
| `/admin/peta` | Peta Genangan (admin lama) | peta semua titik |
| `/admin/genangan` | Data Genangan (baru) | tabel: cari, filter, paginasi |
| `/admin/genangan/tambah` | Form Tambah | form |
| `/admin/genangan/{id}/ubah` | Form Ubah | form |
| (panel samping) | Detail panel samping | detail satu data |
| (modal) | Dialog Hapus | konfirmasi hapus |

Sidebar admin hanya tiga item: **Peta Genangan, Data Genangan, Keluar**. Tidak ada Dashboard, Statistik, Verifikasi, Tindak Lanjut, Pengaturan.

## 3. Design Tokens

### 3.1 Warna

```css
:root {
  /* Brand GenangKita — Biru Elektrik */
  --primary: #0046FF;          /* tombol utama, menu aktif, link, ikon penting, badge */
  --primary-hover: #0038CC;    /* hover tombol & elemen interaktif primer */
  --soft-blue: #EEF3FF;        /* aksen latar biru lembut */
  --primary-tint: var(--soft-blue);

  /* Netral */
  --bg-page: #F8FAFF;          /* latar utama halaman */
  --surface: #FFFFFF;          /* kartu */
  --surface-soft: #F1F4F9;     /* latar alternatif seksi abu kebiruan */
  --border: #E5EAF2;
  --text: #172033;             /* judul dan teks utama */
  --text-public: #172033;
  --text-muted: #64748B;       /* teks sekunder */
  --text-placeholder: #9CA3AF;
  --footer: #10234D;
  --footer-text: #B8C7E0;
  --footer-accent: #8FB0FF;

  /* Tingkat genangan: solid + tint + teks gelap, selalu sepaket */
  --ringan: #05C283;  --ringan-tint: #E3F7EE;  --ringan-text: #12654A;
  --sedang: #FFCC00;  --sedang-tint: #FFF3D4;  --sedang-text: #7A5C14;
  --berat:  #FF4B4B;  --berat-tint:  #FDE9EB;  --berat-text:  #A92E38;

  /* Penanda peta */
  --pin-berat: #E11D48;  --pin-sedang: #EAB308;  --pin-ringan: #10B981;

  --danger: #D92D20;   /* tombol Keluar, hapus */
  --danger-hover: #B42318;
}
```

Aturan: satu aksen saja (`--primary`). Dilarang hardcode hex di komponen, semua lewat token (CSS variables atau `theme` Tailwind).

### 3.2 Tipografi

- **Plus Jakarta Sans** (400/500/600/700) untuk semua teks. Jangan pakai Inter.
- **Font mono** untuk eyebrow (mis. "PEMANTAUAN GENANGAN · BANJARMASIN"), label koordinat, dan status bar peta (LAT, LON, ZOOM, CRS, TITIK). Nama fontnya dibaca dari Figma.
- Eyebrow: kapital, letter-spacing lebar, warna `--primary`. Label status bar: kapital, abu, ukuran kecil.
- Judul hero: tebal (700), kata terakhir ("sebelum Anda berangkat.") berwarna `--primary`.

| Peran | Ukuran / bobot |
|---|---|
| Judul hero publik | baca dari Figma (±56 / 700) |
| Judul seksi publik | baca dari Figma (±32 / 700) |
| Judul kartu/panel | 16 / 600 |
| Label form, menu | 14 / 500-600 |
| Teks isi, nilai input | 14 / 400 |
| Caption, badge, waktu | 12 / 400-600 |

### 3.3 Radius, bayangan, jarak

| Elemen | Nilai |
|---|---|
| Kartu besar, popup peta | radius 16-20 |
| Input, tombol sedang | radius 8-12 |
| Tombol utama pil, badge pil, menu aktif navbar | radius 9999 |
| Bayangan kartu | `0 4px 20px rgba(0,0,0,0.04)` |
| Bayangan popup peta | lembut, sedikit lebih kuat dari kartu |

Jarak mengikuti skala 4 (4, 8, 12, 16, 24, 32, 48). Tepi kiri dan kanan semua blok dalam satu halaman harus sejajar.

## 4. Aturan Bisnis

**Tingkat genangan** dihitung otomatis dari ketinggian air, sama di publik dan admin:

| Tingkat | Ketinggian |
|---|---|
| Ringan | kurang dari 30 cm |
| Sedang | 30 sampai 70 cm (30 dan 70 masuk Sedang) |
| Berat | lebih dari 70 cm |

**Status laporan**: `menunggu` → `terverifikasi` → `selesai`. Laporan warga masuk sebagai `menunggu`. Publik hanya menampilkan `terverifikasi`. `selesai` tidak dihitung sebagai "titik aktif". Tidak ada status "ditolak"; laporan yang ditolak dihapus admin lewat dialog hapus.

**Ketinggian dari warga**: formulir warga tidak punya kolom ketinggian. Laporan `menunggu` boleh punya ketinggian dan tingkat kosong; admin mengisi ketinggian saat memverifikasi, tingkat terhitung otomatis.

**Kode**: `GM-YYMMDD-001` (urut harian). **Zona waktu**: WITA (`Asia/Makassar`), tulis "WITA" di semua tampilan, bukan WIB. **Waktu relatif** ("15 menit lalu") memakai Carbon locale `id`. **Tanggal**: `11 Des 2026`; jam `20.00`.

**Kecamatan**: Banjarmasin Utara, Timur, Tengah, Barat, Selatan.

## 5. Komponen dan Layout Publik

5.1 **Navbar** (tinggi ±84, putih, garis bawah `--border`): kiri logo + "GenangMap" + "Banua Monitoring". Tengah menu: Beranda, Peta Genangan, Daftar Genangan, Laporkan Banjir, Edukasi, Aplikasi. Menu aktif = pil `--primary` teks putih. Kanan tombol **Login** (outline biru, ikon masuk).

5.2 **Beranda**: dua kolom. Kiri: eyebrow, judul hero, paragraf, dua tombol ("Lihat Peta Genangan" utama dengan ikon peta, "Laporkan" outline dengan ikon plus), garis pemisah, empat angka (titik aktif, genangan berat, sedang, ringan; tiga terakhir dengan titik warna). Kanan: peta sampai tepi layar dengan elemen mengambang: chip "Data terbaru · 11 Des 2026, 20.00 WITA" (kiri atas), popup detail (kanan atas), kartu "Laporan terbaru" (kiri bawah), kartu "Keterangan" (kanan bawah). Di bawah peta: status bar mono (LAT, LON, ZOOM, CRS, TITIK, skala 1 KM). Seksi bawah latar `--bg-page`: eyebrow "JELAJAHI GENANGMAP", judul "Semua fitur publik, satu pintu masuk", lima kartu tautan (Peta Genangan, Daftar Genangan, Laporkan Banjir, Edukasi, Aplikasi Mobile) dengan ikon di kotak tint dan panah kanan atas.

5.3 **Penanda peta**: lingkaran ±32 warna tingkat, ikon gelombang (Lucide `waves`) putih, glow sesuai bagian 3.1. Penanda terpilih lebih besar.

5.4 **Popup detail**: badge tingkat ("Genangan Berat") + tombol tutup, nama jalan 18/700, ikon pin + kecamatan, baris berlabel (Ketinggian air, Diperbarui, Penyebab, Koordinat) dengan pemisah tipis, nilai rata kanan (ketinggian berwarna sesuai tingkat), tombol "Lihat Detail" (utama) dan "Arah" (outline, membuka Google Maps/OSM dengan koordinat).

5.5 **Kartu "Keterangan"**: Berat > 70 cm, Sedang 30-70 cm, Ringan < 30 cm dengan titik warna.

5.6 **Kartu "Laporan terbaru"**: avatar inisial bulat bertint, nama ("Warga"), waktu relatif, isi laporan, tautan "Lihat semua laporan". Sumber: laporan terverifikasi terbaru; nama warga disamarkan menjadi "Warga". Entri "Petugas PUPR" di Figma hanya tampil kalau data punya `catatan_admin`.

5.7 **Peta layar penuh (`/peta`)**: navbar, panel kiri atas berisi kartu "KONDISI SAAT INI" (5 kecamatan, empat angka), kolom cari "Cari jalan atau lokasi genangan", dropdown kecamatan, chip filter Semua/Berat/Sedang/Ringan, kartu keterangan, popup detail, status bar. Label nama kecamatan tampil di atas peta (teks kapital tipis).

5.8 **Halaman lain**
- **Daftar Genangan**: eyebrow, judul, deskripsi, chip filter (Semua, Berat, Sedang, Ringan), grid kartu lokasi (kecamatan, badge tingkat, ketinggian besar, jalan, deskripsi, waktu relatif, tombol "Lihat Lokasi" yang membuka `/peta` terpusat di titik itu), tombol "Lihat Semua Daftar Genangan". Halaman penuh menambah kolom cari, filter kecamatan, dan paginasi memakai komponen yang sama (tidak ada frame untuk tambahan ini).
- **Laporkan Banjir**: kiri tiga langkah bernomor (01 Tandai lokasi, 02 Unggah foto, 03 Kirim dan pantau), kanan kartu "Formulir Laporan Genangan": Lokasi*, Koordinat* (Lat, Lon, tombol "Lokasi Saya"), Foto genangan* (area tarik atau klik, JPG/PNG maks 5 MB), Deskripsi kejadian* (penghitung 0/300), tombol "Kirim Laporan", catatan "Laporan diverifikasi petugas". Tanda bintang berarti wajib.
- **Edukasi**: eyebrow, judul, tiga kolom bernomor (Sebelum, Saat, Setelah banjir), kotak darurat, tombol "Panduan lengkap". Isi teks dibaca dari Figma.
- **Aplikasi**: eyebrow "APLIKASI MOBILE", judul, deskripsi, tiga poin bernomor, tombol "Unduh untuk iOS" dan "Unduh untuk Android" (belum ada tautan, beri tanda TODO), mockup ponsel di kanan.
- **Footer**: logo + deskripsi, kolom Navigasi, kolom Informasi (Tentang GenangMap, Cara kerja peta, Kebijakan privasi, Syarat penggunaan, Login admin), kolom Kontak Pengelola, baris bawah hak cipta + LAT/LON/KOTA.

5.9 **Mobile (390)**: navbar dengan tombol hamburger, menu terbuka sebagai panel penuh. Hero satu kolom, peta di bawah teks, statistik dua kolom. Halaman lain tidak punya frame mobile: susun satu kolom dengan komponen yang sama.

## 6. Admin

Gaya admin diambil dari frame admin lama (tokens bagian 3 tetap).

6.1 **Login** (belum ada frame): form email + kata sandi di tengah halaman, gaya kartu publik, tombol utama pil. Tanpa registrasi dan tanpa "lupa kata sandi". Tandai sebagai halaman tanpa desain.

6.2 **Kerangka**: sidebar putih lebar ±260 (logo, 2 menu, tombol "Keluar" merah di bawah), topbar tinggi 70 (nama admin kanan), area konten latar `--bg-page`, judul halaman 32/700, kartu putih radius 20. Menu aktif: latar `--primary`, teks putih.

6.3 **Data Genangan**: judul + tombol "Tambah" (pil biru, ikon plus), kolom cari, filter (kecamatan, tingkat, status), tabel: Lokasi (thumbnail 56 + nama lokasi + kode), Kecamatan, Ketinggian, Tingkat (badge), Status (badge), Diperbarui, Aksi (lihat, ubah, hapus; tombol ikon 32×32). Footer tabel: "Menampilkan 1 - 5 dari N data", paginasi (angka aktif biru), pilihan "5 / halaman". Klik "lihat" membuka panel detail di samping.

6.4 **Form Tambah/Ubah**: Nama lokasi, Kecamatan, pemilih lokasi lewat peta (klik atau seret penanda mengisi Lat/Lon, dua arah), Lat, Lon, Ketinggian air (cm) dengan **pratinjau tingkat otomatis**, Foto (pratinjau), Deskripsi (penghitung /300), Status laporan (Menunggu / Terverifikasi / Selesai), tombol Simpan dan Batal. Penyebab (opsional) belum ada di Figma: tanyakan sebelum dipasang.

6.5 **Badge**: tingkat memakai pasangan tint + teks gelap + titik solid. Status: Menunggu = kuning tint, Terverifikasi = biru tint, Selesai = hijau tint.

6.6 **Dialog Hapus**: ikon peringatan, judul, nama data yang dihapus, tombol Batal (outline) dan Hapus (merah).

## 7. Model Data

Tabel `kecamatan` (id, nama). Tabel `genangan`:

| Kolom | Catatan |
|---|---|
| id, kode | kode unik `GM-YYMMDD-001` |
| nama_lokasi | jalan atau patokan |
| kecamatan_id | |
| lat, lng | decimal(10,7), harus di area Banjarmasin (±lat -3.26 sampai -3.38, lng 114.54 sampai 114.65) |
| tinggi_cm | nullable |
| tingkat | nullable, **dihitung dari tinggi_cm** (accessor atau observer, jangan input manual) |
| foto_path | nullable untuk admin, wajib untuk laporan warga |
| deskripsi | maks 300 karakter |
| penyebab, catatan_admin | nullable, opsional (lihat 6.4 dan 5.6) |
| status | menunggu / terverifikasi / selesai |
| sumber | warga / admin |
| timestamps | |

Tabel `users` (admin saja). Seeder membuat 1 admin dan **48 titik terverifikasi: 12 berat, 21 sedang, 15 ringan**, tersebar di lima kecamatan, supaya angka sama dengan Figma. Angka statistik di Beranda dihitung dari database, bukan ditulis tetap.

## 8. Peta (teknis)

- **Leaflet** lewat `react-leaflet`, pusat awal -3.3195, 114.5903, zoom 12. Penanda memakai `L.divIcon` dengan markup sendiri (lingkaran + ikon gelombang + glow), bukan gambar ikon bawaan Leaflet. Popup dan panel mengambang adalah komponen React biasa di atas peta.
- **Tile**: di Figma peta berlatar abu terang, **sungai biru muda**, taman hijau pucat, label jalan biru tua. Pakai **CARTO Voyager** (`https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png`), yang airnya biru dan paling dekat dengan Figma di antara tile gratis tanpa API key. CARTO Positron jangan dipakai karena airnya abu-abu. Atribusi wajib tampil: © OpenStreetMap contributors © CARTO. Cek syarat pemakaian terbaru sebelum rilis. Kalau warna masih kurang mirip, ganti ke MapLibre GL + OpenFreeMap (vektor, gratis) dengan style kustom: warna air, daratan, taman, dan label diambil dari Figma.
- Penanda dari endpoint GeoJSON `GET /api/genangan` (hanya `terverifikasi`, cache pendek). Admin memakai endpoint terpisah di balik login.
- Status bar (LAT/LON/ZOOM/TITIK/skala) memakai hook `useMapEvents` (`mousemove`, `zoomend`). CRS tetap EPSG:4326 sebagai label.
- Pencarian jalan cukup memfilter data sendiri, tanpa layanan geocoding berbayar.

## 9. Aturan Vibe Coding

1. Token dulu (CSS variables + `theme` Tailwind), baru komponen, baru halaman.
2. Komponen React reusable di `resources/js/Components`: layout publik, navbar, footer, tombol, badge tingkat/status, kartu statistik, kartu lokasi, popup, field, tabel, dialog, paginasi. Halaman di `resources/js/Pages` (satu berkas per rute di bagian 2). Layout publik dan layout admin dipasang sebagai layout halaman. Satu komponen satu berkas, tanpa gaya inline dan tanpa hex.
   - Navigasi antarhalaman memakai `Link` dari Inertia. Form memakai `useForm` Inertia; pesan galat validasi dari server ditampilkan di bawah field.
   - Pratinjau tingkat otomatis di form dihitung di klien dengan aturan yang sama seperti server (bagian 4), tetapi nilai yang disimpan tetap dihitung server.
   - Filter, pencarian, dan paginasi tabel berjalan di server lewat query string (`router.get` dengan `preserveState`). Jangan memuat semua data ke klien lalu menyaring di sana, kecuali peta.
   - Ikon memakai `lucide-react`.
3. Layout dengan flex/grid, bukan posisi absolut. Jangan menyalin koordinat Figma mentah.
4. Ikon set garis (Lucide). Ukuran 16/20/24.
5. Jangan memakai foto stok acak; area foto kosong pakai placeholder abu.
6. Tulis teks persis seperti di Figma, tidak ada Lorem ipsum.
7. Data yang dikirim ke halaman lewat props Inertia hanya kolom yang dibutuhkan, dan halaman publik tidak boleh menerima laporan `menunggu` atau data pelapor. Validasi dan pengamanan di server: Form Request, CSRF, upload hanya JPG/PNG maks 5 MB, `throttle` dan honeypot pada formulir publik, route admin dilindungi middleware `auth`.
8. Setelah tiap halaman selesai, bandingkan dengan screenshot Figma di 1440 px sebelum lanjut.

## 10. Ketidakkonsistenan Figma yang Diketahui

- Mockup ponsel di frame Aplikasi Mobile masih berisi sisa template ("Out for delivery", "James Williams", "$2.00"). Ganti dengan layar GenangMap atau kosongkan.
- Frame Aplikasi Mobile memakai "WIB", sedangkan frame lain "WITA". Pakai WITA.
- Navbar frame Pelaporan Masyarakat tidak memuat menu "Laporkan Banjir" di daftar layer. Pakai menu lengkap seperti frame lain.
- Beberapa teks di frame publik terpotong di nama layer (judul, deskripsi, isi Edukasi). Baca teks aslinya dari Figma.
- Tahun/tanggal contoh: "11 Des 2026" dan "21 Juni 2026" bercampur. Tanggal di aplikasi selalu dari database.
- Frame admin lama (Verifikasi, Tindak Lanjut, Statistik) masih memakai Inter di beberapa teks dan tidak dipakai.

## 11. Keputusan yang Perlu Dikonfirmasi

- Admin Peta Genangan: titik `menunggu` yang belum punya ketinggian ditampilkan abu-abu. Default ini tidak ada di Figma.
- Kolom `penyebab` dan `catatan_admin`: dipakai di popup publik, tetapi belum ada di form admin.
- Halaman login admin: belum ada desain.
