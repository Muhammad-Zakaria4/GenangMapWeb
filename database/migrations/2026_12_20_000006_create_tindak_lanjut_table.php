<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tindak_lanjut', function (Blueprint $table) {
            $table->id();
            $table->foreignId('genangan_id')->constrained('genangan')->cascadeOnDelete();
            $table->string('penyebab_dugaan')->nullable();
            $table->string('jenis_tindak_lanjut');
            $table->string('prioritas', 20)->default('sedang');
            $table->string('penanggung_jawab');
            $table->string('instansi')->default('Dinas PUPR Kota Banjarmasin');
            $table->string('status', 30)->default('dalam-tindak-lanjut');
            $table->string('catatan_admin', 300)->nullable();
            $table->json('foto_paths')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tindak_lanjut');
    }
};

