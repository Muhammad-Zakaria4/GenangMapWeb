<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('area_genangan', function (Blueprint $table) {
            $table->id();
            $table->string('nama_area');
            $table->enum('tingkat', ['ringan', 'sedang', 'berat']);
            $table->unsignedInteger('tinggi_cm')->nullable();
            $table->string('status', 30)->default('aktif');
            $table->text('keterangan')->nullable();
            $table->json('geometry');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('area_genangan');
    }
};
