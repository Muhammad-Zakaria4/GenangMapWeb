<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('genangan', function (Blueprint $table) {
            $table->string('nama_pelapor', 120)->nullable()->after('sumber');
            $table->string('kontak_pelapor', 100)->nullable()->after('nama_pelapor');
            $table->string('metode_laporan', 30)->default('aplikasi')->after('kontak_pelapor');
            $table->timestamp('waktu_laporan')->nullable()->after('metode_laporan');
            $table->json('foto_paths')->nullable()->after('foto_path');
        });
    }

    public function down(): void
    {
        Schema::table('genangan', function (Blueprint $table) {
            $table->dropColumn([
                'nama_pelapor',
                'kontak_pelapor',
                'metode_laporan',
                'waktu_laporan',
                'foto_paths',
            ]);
        });
    }
};

