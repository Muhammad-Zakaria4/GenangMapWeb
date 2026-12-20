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

        // 48 titik terverifikasi: 12 Berat (>70), 21 Sedang (30-70), 15 Ringan (<30)
        $titikTerverifikasi = [
            // 12 Berat (> 70 cm)
            ['Jl. Veteran Simpang Kuripan', 'Banjarmasin Timur', -3.3218, 114.6024, 85, 'Luapan Sungai Martapura & pasang air', 'Genangan setinggi pinggang orang dewasa menghambat arus kendaraan roda dua.', 'Petugas sedang menyiagakan pompa portable.', 12],
            ['Jl. Ahmad Yani Km 4,5', 'Banjarmasin Timur', -3.3279, 114.6112, 78, 'Drainase tersumbat sampah', 'Air menggenangi jalur lambat dan pintu masuk pertokoan.', null, 18],
            ['Jl. Kelayan B Ujung', 'Banjarmasin Selatan', -3.3412, 114.5931, 92, 'Pasang surut Sungai Kelayan', 'Rumah warga di bantaran mulai kemasukan air setinggi lutut hingga paha.', 'Tim BPBD dan PUPR sudah meninjau lokasi.', 25],
            ['Jl. Pekapuran Raya', 'Banjarmasin Timur', -3.3294, 114.6018, 75, 'Hujan deras durasi lama', 'Genangan merata di badan jalan sekitar pasar tradisional.', null, 34],
            ['Jl. Belitung Darat Gg. Amal', 'Banjarmasin Barat', -3.3147, 114.5764, 80, 'Air pasang sungai & saluran dangkal', 'Akses menuju permukiman hanya bisa dilalui kendaraan tinggi.', null, 45],
            ['Jl. HKSN Komplek AMD Permai', 'Banjarmasin Utara', -3.2856, 114.5789, 88, 'Luapan anak sungai Alalak', 'Genangan tinggi di perempatan komplek dan halaman sekolah.', 'Saluran pembuangan sedang dibersihkan.', 52],
            ['Jl. Sultan Adam Simpang Sungai Jingah', 'Banjarmasin Utara', -3.2968, 114.6032, 74, 'Curah hujan tinggi & air pasang', 'Arus lalu lintas tersendat karena genangan cukup dalam di sisi kiri.', null, 65],
            ['Jl. RK Ilir Dekat Pelabuhan', 'Banjarmasin Selatan', -3.3375, 114.5812, 95, 'Rob pasang maksimum Sungai Barito', 'Area pergudangan dan jalan utama tergenang cukup tinggi.', null, 78],
            ['Jl. Pangeran Antasari Pasar Sentra', 'Banjarmasin Tengah', -3.3248, 114.5945, 72, 'Drainase pusat kota penuh', 'Genangan di sekitar area parkir pasar dan pertigaan.', null, 95],
            ['Jl. Pemurus Dalam Km 7', 'Banjarmasin Selatan', -3.3521, 114.6148, 82, 'Limpasan air dari kawasan rawa', 'Beberapa ruas jalan komplek terputus sementara untuk motor.', null, 110],
            ['Jl. Teluk Tiram Darat', 'Banjarmasin Barat', -3.3267, 114.5735, 76, 'Pasang Sungai Barito', 'Genangan tinggi di depan gang permukiman warga.', null, 130],
            ['Jl. Sungai Andai Jl. Padat Karya', 'Banjarmasin Utara', -3.2912, 114.6124, 90, 'Luapan Sungai Jingah & rawa', 'Genangan meluas hingga halaman rumah warga di blok rendah.', 'Pompa penyedot diaktifkan sejak pagi.', 150],

            // 21 Sedang (30 - 70 cm)
            ['Jl. Brigjen H. Hasan Basri (Kayu Tangi)', 'Banjarmasin Utara', -3.2985, 114.5867, 45, 'Hujan lokal intensitas sedang', 'Genangan di depan area kampus dan jalur putar balik.', null, 8],
            ['Jl. Lambung Mangkurat', 'Banjarmasin Tengah', -3.3204, 114.5902, 35, 'Saluran kota meluap sementara', 'Genangan tipis hingga sedang di sisi trotoar barat.', null, 15],
            ['Jl. Pangeran Samudera', 'Banjarmasin Tengah', -3.3189, 114.5879, 40, 'Drainase tersumbat daun & plastik', 'Pengendara motor diimbau melaju pelan di lajur tengah.', null, 22],
            ['Jl. Gatot Subroto Raya', 'Banjarmasin Timur', -3.3241, 114.6135, 55, 'Hujan deras lebih dari 2 jam', 'Genangan di depan pertokoan dan persimpangan lampu merah.', null, 29],
            ['Jl. Pramuka Komplek Rahayu', 'Banjarmasin Timur', -3.3346, 114.6214, 60, 'Limpasan saluran sekunder', 'Genangan setinggi betis di jalan masuk perumahan.', null, 38],
            ['Jl. Sutoyo S (Teluk Dalam)', 'Banjarmasin Barat', -3.3198, 114.5788, 50, 'Pasang sungai & drainase lambat', 'Kendaraan roda dua masih bisa melintas dengan hati-hati.', null, 44],
            ['Jl. Cemara Raya Ujung', 'Banjarmasin Utara', -3.2895, 114.5915, 42, 'Hujan deras & air rawa naik', 'Air menggenang di badan jalan sekitar 150 meter.', null, 56],
            ['Jl. Banua Anyar', 'Banjarmasin Timur', -3.3045, 114.6098, 48, 'Pasang Sungai Martapura', 'Genangan di jalan tepi sungai dekat kawasan kuliner.', null, 63],
            ['Jl. Kelayan A', 'Banjarmasin Selatan', -3.3342, 114.5918, 65, 'Pasang Sungai Kelayan', 'Air naik ke badan jalan menjelang sore.', null, 72],
            ['Jl. Cempaka Besar', 'Banjarmasin Tengah', -3.3176, 114.5854, 30, 'Air hujan lambat surut', 'Genangan tepat 30 cm di bagian cekungan jalan.', null, 84],
            ['Jl. Simpang Ulin', 'Banjarmasin Tengah', -3.3259, 114.5987, 38, 'Drainase penuh saat jam sibuk', 'Genangan di sekitar area rumah sakit dan pertigaan.', null, 92],
            ['Jl. Kuripan', 'Banjarmasin Timur', -3.3208, 114.5994, 52, 'Luapan saluran Kuripan', 'Air menggenangi sebagian besar lajur kiri jalan.', null, 105],
            ['Jl. Jahri Saleh', 'Banjarmasin Utara', -3.3021, 114.6012, 46, 'Hujan deras', 'Genangan di dekat jembatan kecil dan area taman.', null, 118],
            ['Jl. Adhyaksa', 'Banjarmasin Utara', -3.2954, 114.5841, 34, 'Saluran tersumbat sedimen', 'Genangan di depan area pendidikan, masih lancar dilalui.', null, 126],
            ['Jl. Dahlia Raya', 'Banjarmasin Barat', -3.3235, 114.5769, 58, 'Pasang sungai & hujan', 'Genangan cukup merata di pertigaan pasar.', null, 140],
            ['Jl. Kuin Selatan', 'Banjarmasin Barat', -3.3058, 114.5682, 68, 'Pasang Sungai Barito', 'Air mulai surut perlahan mengikuti surut sungai.', null, 155],
            ['Jl. Mantuil Raya', 'Banjarmasin Selatan', -3.3564, 114.5827, 70, 'Pasang maksimum sore hari', 'Genangan tepat 70 cm di titik terendah dekat dermaga.', null, 168],
            ['Jl. Gerilya Komplek Tata Banua', 'Banjarmasin Selatan', -3.3478, 114.6034, 44, 'Limpasan saluran pemukiman', 'Warga memasang penanda kayu di sisi jalan berlubang.', null, 180],
            ['Jl. S. Parman', 'Banjarmasin Tengah', -3.3142, 114.5849, 36, 'Hujan lokal', 'Genangan di lajur lambat dekat bundaran.', null, 195],
            ['Jl. Martapura Lama Km 5', 'Banjarmasin Timur', -3.3167, 114.6245, 54, 'Luapan Sungai Martapura', 'Genangan sepanjang 100 meter di dekat jembatan.', null, 210],
            ['Jl. Tembus Mantuil', 'Banjarmasin Selatan', -3.3492, 114.5896, 62, 'Pasang sungai & drainase sempit', 'Pengendara disarankan menggunakan jalur alternatif.', null, 230],

            // 15 Ringan (< 30 cm)
            ['Jl. Jenderal Sudirman', 'Banjarmasin Tengah', -3.3182, 114.5914, 15, 'Hujan ringan-sedang', 'Genangan tipis di bahu jalan depan Siring.', null, 5],
            ['Jl. A. Yani Km 2', 'Banjarmasin Tengah', -3.3264, 114.5978, 18, 'Saluran tepi jalan penuh', 'Air menggenang sebatas mata kaki, lalu lintas lancar.', null, 14],
            ['Jl. Dharma Praja', 'Banjarmasin Timur', -3.3318, 114.6182, 22, 'Hujan lokal', 'Genangan ringan di depan komplek perkantoran.', null, 27],
            ['Jl. Malkon Temon', 'Banjarmasin Utara', -3.3012, 114.6078, 25, 'Air pasang mulai turun', 'Genangan tersisa di beberapa cekungan aspal.', null, 36],
            ['Jl. Perdagangan', 'Banjarmasin Utara', -3.2874, 114.5823, 20, 'Hujan sore', 'Genangan ringan di depan ruko sepanjang 50 meter.', null, 49],
            ['Jl. Alalak Tengah', 'Banjarmasin Utara', -3.2839, 114.5712, 28, 'Pasang surut Sungai Alalak', 'Genangan hampir 30 cm di dekat jembatan kayu.', null, 61],
            ['Jl. Belitung Laut', 'Banjarmasin Barat', -3.3126, 114.5719, 19, 'Pasang ringan', 'Air menggenangi sisi kanan jalan menuju dermaga.', null, 74],
            ['Jl. Zafri Zamzam', 'Banjarmasin Barat', -3.3229, 114.5742, 14, 'Hujan lokal', 'Genangan tipis di depan area perkantoran.', null, 88],
            ['Jl. Cenderawasih', 'Banjarmasin Barat', -3.3271, 114.5781, 24, 'Drainase lambat mengalir', 'Masih aman dilalui seluruh jenis kendaraan.', null, 102],
            ['Jl. Pekauman', 'Banjarmasin Selatan', -3.3358, 114.5865, 26, 'Pasang Sungai Martapura', 'Genangan di jalan lingkungan dekat pasar.', null, 116],
            ['Jl. Basirih Selatan', 'Banjarmasin Selatan', -3.3461, 114.5763, 21, 'Pasang ringan', 'Air menggenang di halaman rumah panggung.', null, 134],
            ['Jl. Tanjung Berkat', 'Banjarmasin Selatan', -3.3396, 114.5798, 16, 'Hujan lokal', 'Genangan ringan dan mulai surut.', null, 148],
            ['Jl. Kolonel Sugiono', 'Banjarmasin Tengah', -3.3273, 114.5934, 12, 'Hujan singkat', 'Genangan tipis di sekitar persimpangan.', null, 162],
            ['Jl. Bumi Mas Raya', 'Banjarmasin Timur', -3.3389, 114.6164, 27, 'Limpasan saluran komplek', 'Genangan ringan di depan gerbang perumahan.', null, 185],
            ['Jl. Sungai Lulut Km 6', 'Banjarmasin Timur', -3.3254, 114.6312, 23, 'Pasang Sungai Martapura', 'Genangan ringan di sisi jalan menuju perbatasan.', null, 205],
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

        // 3 laporan menunggu dari warga (tinggi_cm & tingkat kosong)
        $laporanWarga = [
            ['Jl. Kayu Tangi II Jalur 3', 'Banjarmasin Utara', -3.2934, 114.5882, 'Air mulai naik ke badan jalan setelah hujan deras sejak pagi.', 7],
            ['Jl. Sungai Baru Dekat Jembatan', 'Banjarmasin Tengah', -3.3225, 114.5958, 'Drainase meluap di depan deretan warung, mohon dicek petugas.', 16],
            ['Jl. Prona I Pemurus Baru', 'Banjarmasin Selatan', -3.3449, 114.6067, 'Genangan cukup mengganggu pengendara motor yang melintas.', 28],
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

        // Seed riwayat_status untuk 5 titik terbaru agar Aktivitas Terbaru terisi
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

        // Seed 6 data Tindak Lanjut dari titik terverifikasi
        $contohTindakLanjut = [
            ['Pembersihan & Normalisasi Drainase', 'tinggi', 'dalam-tindak-lanjut', 'Tim 01 Lapangan', 'Dinas PUPR Kota Banjarmasin', 'Pompa penyedot portabel dan pembersihan sedimen saluran sedang berlangsung.'],
            ['Pengerukan Saluran Sekunder', 'tinggi', 'masuk-prioritas', 'Tim 02 Drainase', 'Dinas PUPR Kota Banjarmasin', 'Prioritas tinggi karena menghambat akses jalan utama.'],
            ['Pemantauan Pasang Surut Sungai', 'sedang', 'monitoring', 'Regu Siaga Barat', 'BPBD Kota Banjarmasin', 'Dipantau berkala setiap 2 jam hingga air surut.'],
            ['Pemasangan Pompa Mobile', 'tinggi', 'dalam-tindak-lanjut', 'Tim Reaksi Cepat', 'Dinas PUPR Kota Banjarmasin', 'Unit pompa kapasitas sedang dioperasikan di titik terendah.'],
            ['Pembersihan Gorong-gorong', 'sedang', 'monitoring', 'Tim 03 Pemeliharaan', 'Dinas PUPR Kota Banjarmasin', 'Sampah penyumbat sudah diangkat, kondisi air mulai turun.'],
            ['Penanganan Genangan Ringan', 'rendah', 'selesai', 'Tim 04 Wilayah Tengah', 'Dinas PUPR Kota Banjarmasin', 'Saluran lancar kembali dan genangan telah surut.'],
        ];

        $enamTerbaru = Genangan::query()->where('status', 'terverifikasi')->latest('updated_at')->take(6)->get();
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

