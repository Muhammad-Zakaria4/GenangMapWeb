<?php

namespace Database\Seeders;

use App\Models\Genangan;
use App\Models\Kecamatan;
use App\Models\RiwayatStatus;
use App\Models\TindakLanjut;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class GenanganSeeder extends Seeder
{
    public function run(): void
    {
        if (Genangan::query()->exists()) {
            return;
        }

        $kecamatan = Kecamatan::query()->pluck('id', 'nama');
        $sekarang = Carbon::now('Asia/Makassar');

        // Data contoh: 5 berat, 6 sedang, 3 ringan (terverifikasi) + 1 surut (selesai).
        // Maksimal 5 genangan berat sesuai batas yang ditentukan.
        $titikTerverifikasi = [
            // 5 Berat (> 70 cm)
            ['Jl. Veteran Simpang Kuripan', 'Banjarmasin Timur', -3.3218, 114.6024, 85, 'Luapan Sungai Martapura & pasang air', 'Genangan setinggi pinggang orang dewasa menghambat arus kendaraan roda dua di simpang.', 'Petugas menyiagakan pompa portable.', 12],
            ['Jl. Kelayan B Ujung', 'Banjarmasin Selatan', -3.3412, 114.5931, 92, 'Pasang surut Sungai Kelayan', 'Rumah warga di bantaran mulai kemasukan air setinggi lutut hingga paha.', 'Tim BPBD dan PUPR sudah meninjau lokasi.', 25],
            ['Jl. HKSN Komplek AMD Permai', 'Banjarmasin Utara', -3.2856, 114.5789, 88, 'Luapan anak sungai Alalak', 'Genangan tinggi di perempatan komplek dan halaman sekolah.', 'Saluran pembuangan sedang dibersihkan.', 52],
            ['Jl. RK Ilir Dekat Pelabuhan', 'Banjarmasin Selatan', -3.3375, 114.5812, 95, 'Rob pasang maksimum Sungai Barito', 'Area pergudangan dan jalan utama tergenang cukup tinggi.', null, 78],
            ['Jl. Sungai Andai Jl. Padat Karya', 'Banjarmasin Utara', -3.2912, 114.6124, 90, 'Luapan Sungai Jingah & rawa', 'Genangan meluas hingga halaman rumah warga di blok rendah.', 'Pompa penyedot diaktifkan sejak pagi.', 150],

            // 6 Sedang (30 - 70 cm)
            ['Jl. Brigjen H. Hasan Basri (Kayu Tangi)', 'Banjarmasin Utara', -3.2985, 114.5867, 45, 'Hujan lokal intensitas sedang', 'Genangan di depan area kampus dan jalur putar balik.', null, 8],
            ['Jl. Pangeran Samudera', 'Banjarmasin Tengah', -3.3189, 114.5879, 40, 'Drainase tersumbat daun & plastik', 'Pengendara motor diimbau melaju pelan di lajur tengah.', null, 22],
            ['Jl. Gatot Subroto Raya', 'Banjarmasin Timur', -3.3241, 114.6135, 55, 'Hujan deras lebih dari 2 jam', 'Genangan di depan pertokoan dan persimpangan lampu merah.', null, 29],
            ['Jl. Sutoyo S (Teluk Dalam)', 'Banjarmasin Barat', -3.3198, 114.5788, 50, 'Pasang sungai & drainase lambat', 'Kendaraan roda dua masih bisa melintas dengan hati-hati.', null, 44],
            ['Jl. Kelayan A', 'Banjarmasin Selatan', -3.3342, 114.5918, 65, 'Pasang Sungai Kelayan', 'Air naik ke badan jalan menjelang sore.', null, 72],
            ['Jl. Mantuil Raya', 'Banjarmasin Selatan', -3.3564, 114.5827, 70, 'Pasang maksimum sore hari', 'Genangan tepat 70 cm di titik terendah dekat dermaga.', null, 168],

            // 3 Ringan (< 30 cm)
            ['Jl. Jenderal Sudirman', 'Banjarmasin Tengah', -3.3182, 114.5914, 15, 'Hujan ringan-sedang', 'Genangan tipis di bahu jalan depan Siring, lalu lintas lancar.', null, 5],
            ['Jl. A. Yani Km 2', 'Banjarmasin Tengah', -3.3264, 114.5978, 18, 'Saluran tepi jalan penuh', 'Air menggenang sebatas mata kaki di sisi trotoar.', null, 14],
            ['Jl. Belitung Laut', 'Banjarmasin Barat', -3.3126, 114.5719, 19, 'Pasang ringan', 'Air menggenangi sisi kanan jalan menuju dermaga.', null, 74],
        ];

        // 1 data surut (status selesai, tidak masuk peta aktif publik namun tampil di statistik selesai admin)
        $titikSurut = [
            ['Jl. Cempaka Besar', 'Banjarmasin Tengah', -3.3176, 114.5854, 8, 'Air hujan sudah surut', 'Genangan yang sempat mencapai 30 cm telah surut, saluran kembali lancar.', 'Tim lapangan menyelesaikan pembersihan saluran.', 210],
        ];

        // Foto dokumentasi simulasi (AI) untuk demo admin — bukan kejadian banjir nyata
        $dummyPhotos = [
            'images/reports/flood-report-01.jpg',
            'images/reports/flood-report-02.jpg',
            'images/reports/flood-report-03.jpg',
            'images/reports/flood-report-04.jpg',
            'images/reports/flood-report-05.jpg',
            'images/reports/flood-report-06.jpg',
            'images/reports/flood-report-07.jpg',
        ];

        foreach ($titikTerverifikasi as $index => [$lokasi, $namaKecamatan, $lat, $lng, $tinggiCm, $penyebab, $deskripsi, $catatanAdmin, $menitLalu]) {
            $waktu = $sekarang->copy()->subMinutes($menitLalu);
            $fotoDummy = $index < count($dummyPhotos) ? $dummyPhotos[$index] : null;

            $genangan = new Genangan([
                'nama_lokasi' => $lokasi,
                'kecamatan_id' => $kecamatan[$namaKecamatan],
                'lat' => $lat,
                'lng' => $lng,
                'tinggi_cm' => $tinggiCm,
                'foto_path' => $fotoDummy,
                'foto_paths' => $fotoDummy ? [$fotoDummy] : null,
                'deskripsi' => $deskripsi,
                'penyebab' => $penyebab,
                'catatan_admin' => $catatanAdmin,
                'status' => 'terverifikasi',
                'sumber' => 'admin',
            ]);
            $genangan->created_at = $waktu;
            $genangan->updated_at = $waktu;
            $genangan->save();
        }

        foreach ($titikSurut as $index => [$lokasi, $namaKecamatan, $lat, $lng, $tinggiCm, $penyebab, $deskripsi, $catatanAdmin, $menitLalu]) {
            $waktu = $sekarang->copy()->subMinutes($menitLalu);
            $genangan = new Genangan([
                'nama_lokasi' => $lokasi,
                'kecamatan_id' => $kecamatan[$namaKecamatan],
                'lat' => $lat,
                'lng' => $lng,
                'tinggi_cm' => $tinggiCm,
                'foto_path' => $dummyPhotos[($index + 2) % count($dummyPhotos)],
                'foto_paths' => [$dummyPhotos[($index + 2) % count($dummyPhotos)]],
                'deskripsi' => $deskripsi,
                'penyebab' => $penyebab,
                'catatan_admin' => $catatanAdmin,
                'status' => 'selesai',
                'sumber' => 'admin',
            ]);
            $genangan->created_at = $waktu;
            $genangan->updated_at = $waktu;
            $genangan->save();
        }

        // 2 laporan menunggu dari warga agar fitur Verifikasi Laporan tetap teruji
        $laporanWarga = [
            ['Jl. Kayu Tangi II Jalur 3', 'Banjarmasin Utara', -3.2934, 114.5882, 'Air mulai naik ke badan jalan setelah hujan deras sejak pagi.', 7],
            ['Jl. Sungai Baru Dekat Jembatan', 'Banjarmasin Tengah', -3.3225, 114.5958, 'Drainase meluap di depan deretan warung, mohon dicek petugas.', 16],
        ];

        foreach ($laporanWarga as $index => [$lokasi, $namaKecamatan, $lat, $lng, $deskripsi, $menitLalu]) {
            $waktu = $sekarang->copy()->subMinutes($menitLalu);
            $fotoDummy = $dummyPhotos[($index + 4) % count($dummyPhotos)];

            $genangan = new Genangan([
                'nama_lokasi' => $lokasi,
                'kecamatan_id' => $kecamatan[$namaKecamatan],
                'lat' => $lat,
                'lng' => $lng,
                'tinggi_cm' => null,
                'foto_path' => $fotoDummy,
                'foto_paths' => [$fotoDummy],
                'deskripsi' => $deskripsi,
                'status' => 'menunggu',
                'sumber' => 'warga',
            ]);
            $genangan->created_at = $waktu;
            $genangan->updated_at = $waktu;
            $genangan->save();
        }

        // Riwayat status agar Aktivitas Terbaru terisi
        $terbaru = Genangan::query()->latest('updated_at')->take(5)->get();
        $aktivitasTemplates = [
            ['Laporan diverifikasi petugas', 'diverifikasi', 'Admin Dinas PUPR'],
            ['Penanganan lapangan dimulai', 'proses', 'Tim 01 PUPR'],
            ['Laporan baru diterima', 'baru', 'Warga'],
            ['Laporan diverifikasi petugas', 'diverifikasi', 'Admin Dinas PUPR'],
            ['Penanganan genangan selesai', 'selesai', 'Tim 02 PUPR'],
        ];

        foreach ($terbaru as $index => $item) {
            [$judul, $statusRiwayat, $pelaku] = $aktivitasTemplates[$index % count($aktivitasTemplates)];
            $riwayat = new RiwayatStatus([
                'genangan_id' => $item->id,
                'aktivitas' => $judul,
                'status' => $statusRiwayat,
                'pelaku' => $pelaku,
            ]);
            $riwayat->created_at = $item->updated_at;
            $riwayat->updated_at = $item->updated_at;
            $riwayat->save();
        }

        // 6 data Tindak Lanjut (2 dalam tindak lanjut, 2 monitoring, 1 masuk prioritas, 1 selesai)
        $contohTindakLanjut = [
            ['Pembersihan & Normalisasi Drainase', 'tinggi', 'dalam-tindak-lanjut', 'Tim 01 Lapangan', 'Dinas PUPR Kota Banjarmasin', 'Pompa penyedot portabel dan pembersihan sedimen saluran sedang berlangsung.'],
            ['Pengerukan Saluran Sekunder', 'tinggi', 'dalam-tindak-lanjut', 'Tim 02 Drainase', 'Dinas PUPR Kota Banjarmasin', 'Prioritas tinggi karena menghambat akses jalan utama.'],
            ['Pemantauan Pasang Surut Sungai', 'sedang', 'monitoring', 'Regu Siaga Barat', 'BPBD Kota Banjarmasin', 'Dipantau berkala setiap 2 jam hingga air surut.'],
            ['Normalisasi Saluran Kelayan', 'tinggi', 'masuk-prioritas', 'Tim 03 Drainase', 'Dinas PUPR Kota Banjarmasin', 'Menunggu jadwal alat berat untuk pengerukan bantaran.'],
            ['Pengecekan Drainase Komplek AMD', 'sedang', 'monitoring', 'Regu Siaga Utara', 'BPBD Kota Banjarmasin', 'Petugas memantau debit air setelah hujan sore.'],
            ['Pembersihan Saluran Cempaka Besar', 'rendah', 'selesai', 'Tim 02 PUPR', 'Dinas PUPR Kota Banjarmasin', 'Saluran sudah dibersihkan dan genangan dinyatakan surut.'],
        ];

        $enamTerbaru = Genangan::query()
            ->where('status', 'terverifikasi')
            ->latest('updated_at')
            ->take(5)
            ->get()
            ->push(Genangan::query()->where('status', 'selesai')->firstOrFail());
        foreach ($enamTerbaru as $idx => $g) {
            [$jenis, $prio, $st, $pj, $inst, $catatan] = $contohTindakLanjut[$idx % count($contohTindakLanjut)];
            $fotoDummy = $dummyPhotos[$idx % count($dummyPhotos)];
            $tl = new TindakLanjut([
                'genangan_id' => $g->id,
                'penyebab_dugaan' => $g->penyebab ?? 'Drainase penuh & curah hujan tinggi',
                'jenis_tindak_lanjut' => $jenis,
                'prioritas' => $prio,
                'penanggung_jawab' => $pj,
                'instansi' => $inst,
                'status' => $st,
                'foto_paths' => [$fotoDummy],
                'catatan_admin' => $catatan,
            ]);
            $tl->created_at = $g->updated_at;
            $tl->updated_at = $g->updated_at;
            $tl->save();
        }
    }
}
