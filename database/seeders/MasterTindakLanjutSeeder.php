<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MasterTindakLanjutSeeder extends Seeder
{
    public function run(): void
    {
        $now = now('Asia/Makassar');

        // TODO: Konfirmasi daftar lengkap opsi dropdown dengan pemilik produk (Figma hanya menampilkan 1 nilai per dropdown).
        DB::table('master_penyebab')->insertOrIgnore([
            ['nama' => 'Drainase penuh & curah hujan tinggi', 'created_at' => $now, 'updated_at' => $now],
        ]);

        DB::table('master_jenis_tindak_lanjut')->insertOrIgnore([
            ['nama' => 'Pembersihan & Normalisasi Drainase', 'created_at' => $now, 'updated_at' => $now],
        ]);

        DB::table('master_instansi')->insertOrIgnore([
            ['nama' => 'Dinas PUPR Kota Banjarmasin', 'created_at' => $now, 'updated_at' => $now],
        ]);

        DB::table('master_penanggung_jawab')->insertOrIgnore([
            ['nama' => 'Tim 01 Lapangan', 'created_at' => $now, 'updated_at' => $now],
        ]);
    }
}

