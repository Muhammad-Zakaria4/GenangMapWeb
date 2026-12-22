<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('area_genangan', function (Blueprint $table) {
            $table->foreignId('kecamatan_id')
                ->nullable()
                ->after('nama_area')
                ->constrained('kecamatan')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('area_genangan', function (Blueprint $table) {
            $table->dropConstrainedForeignId('kecamatan_id');
        });
    }
};
