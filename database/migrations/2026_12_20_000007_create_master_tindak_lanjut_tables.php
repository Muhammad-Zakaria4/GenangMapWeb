<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('master_penyebab', function (Blueprint $table) {
            $table->id();
            $table->string('nama')->unique();
            $table->timestamps();
        });

        Schema::create('master_jenis_tindak_lanjut', function (Blueprint $table) {
            $table->id();
            $table->string('nama')->unique();
            $table->timestamps();
        });

        Schema::create('master_instansi', function (Blueprint $table) {
            $table->id();
            $table->string('nama')->unique();
            $table->timestamps();
        });

        Schema::create('master_penanggung_jawab', function (Blueprint $table) {
            $table->id();
            $table->string('nama')->unique();
            $table->timestamps();
        });

        Schema::table('tindak_lanjut', function (Blueprint $table) {
            $table->unique('genangan_id');
        });
    }

    public function down(): void
    {
        Schema::table('tindak_lanjut', function (Blueprint $table) {
            $table->dropUnique(['genangan_id']);
        });

        Schema::dropIfExists('master_penanggung_jawab');
        Schema::dropIfExists('master_instansi');
        Schema::dropIfExists('master_jenis_tindak_lanjut');
        Schema::dropIfExists('master_penyebab');
    }
};

