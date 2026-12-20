<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('genangan', function (Blueprint $table) {
            $table->id();
            $table->string('kode', 20)->unique();
            $table->string('nama_lokasi');
            $table->foreignId('kecamatan_id')->constrained('kecamatan')->restrictOnDelete();
            $table->decimal('lat', 10, 7);
            $table->decimal('lng', 10, 7);
            $table->unsignedInteger('tinggi_cm')->nullable();
            $table->string('tingkat', 20)->nullable()->index();
            $table->string('foto_path')->nullable();
            $table->string('deskripsi', 300);
            $table->string('penyebab')->nullable();
            $table->text('catatan_admin')->nullable();
            $table->string('status', 20)->default('menunggu')->index();
            $table->string('sumber', 20)->default('warga');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('genangan');
    }
};

