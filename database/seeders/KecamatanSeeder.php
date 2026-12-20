<?php

namespace Database\Seeders;

use App\Models\Kecamatan;
use Illuminate\Database\Seeder;

class KecamatanSeeder extends Seeder
{
    public function run(): void
    {
        $daftar = [
            'Banjarmasin Utara',
            'Banjarmasin Timur',
            'Banjarmasin Tengah',
            'Banjarmasin Barat',
            'Banjarmasin Selatan',
        ];

        foreach ($daftar as $nama) {
            Kecamatan::query()->firstOrCreate(['nama' => $nama]);
        }
    }
}

