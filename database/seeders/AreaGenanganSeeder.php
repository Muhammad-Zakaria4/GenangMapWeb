<?php

namespace Database\Seeders;

use App\Models\AreaGenangan;
use App\Models\Kecamatan;
use Illuminate\Database\Seeder;

class AreaGenanganSeeder extends Seeder
{
    /**
     * Contoh area polygon untuk demonstrasi tampilan - BUKAN kejadian banjir terverifikasi.
     * Koordinat berformat GeoJSON [lng, lat] di wilayah Kota Banjarmasin.
     */
    public function run(): void
    {
        if (AreaGenangan::query()->exists()) {
            return;
        }

        $kecamatan = Kecamatan::query()->pluck('id', 'nama');
        $catatanDemo = '[DATA DEMONSTRASI - bukan kejadian nyata] Area ilustrasi untuk menampilkan batas kawasan genangan di peta.';

        $areas = [
            [
                'nama_area' => 'Demo - Kawasan Simpang Kuripan',
                'kecamatan' => 'Banjarmasin Timur',
                'tingkat' => 'berat',
                'tinggi_cm' => 82,
                'geometry' => [
                    'type' => 'Polygon',
                    'coordinates' => [[
                        [114.5994, -3.3199],
                        [114.6046, -3.3197],
                        [114.6052, -3.3233],
                        [114.6015, -3.3242],
                        [114.5990, -3.3221],
                        [114.5994, -3.3199],
                    ]],
                ],
            ],
            [
                'nama_area' => 'Demo - Bantaran Kelayan B',
                'kecamatan' => 'Banjarmasin Selatan',
                'tingkat' => 'sedang',
                'tinggi_cm' => 58,
                'geometry' => [
                    'type' => 'Polygon',
                    'coordinates' => [[
                        [114.5895, -3.3386],
                        [114.5952, -3.3389],
                        [114.5963, -3.3425],
                        [114.5924, -3.3439],
                        [114.5892, -3.3415],
                        [114.5895, -3.3386],
                    ]],
                ],
            ],
            [
                'nama_area' => 'Demo - Komplek AMD Permai',
                'kecamatan' => 'Banjarmasin Utara',
                'tingkat' => 'sedang',
                'tinggi_cm' => 45,
                'geometry' => [
                    'type' => 'Polygon',
                    'coordinates' => [[
                        [114.5756, -3.2837],
                        [114.5818, -3.2835],
                        [114.5826, -3.2874],
                        [114.5771, -3.2883],
                        [114.5756, -3.2837],
                    ]],
                ],
            ],
            [
                'nama_area' => 'Demo - Koridor Siring Samudera',
                'kecamatan' => 'Banjarmasin Tengah',
                'tingkat' => 'ringan',
                'tinggi_cm' => 18,
                'geometry' => [
                    'type' => 'Polygon',
                    'coordinates' => [[
                        [114.5849, -3.3167],
                        [114.5904, -3.3166],
                        [114.5914, -3.3186],
                        [114.5900, -3.3204],
                        [114.5862, -3.3202],
                        [114.5846, -3.3185],
                        [114.5849, -3.3167],
                    ]],
                ],
            ],
        ];

        foreach ($areas as $area) {
            AreaGenangan::create([
                'nama_area' => $area['nama_area'],
                'kecamatan_id' => $kecamatan[$area['kecamatan']] ?? null,
                'tingkat' => $area['tingkat'],
                'tinggi_cm' => $area['tinggi_cm'],
                'status' => 'demonstrasi',
                'keterangan' => $catatanDemo,
                'geometry' => $area['geometry'],
            ]);
        }
    }
}
