<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 60)->nullable()->unique()->after('name');
            $table->string('no_telepon', 25)->nullable()->after('email');
            $table->string('jabatan', 100)->nullable()->after('no_telepon');
            $table->string('instansi', 150)->nullable()->after('jabatan');
            $table->string('alamat', 255)->nullable()->after('instansi');
            $table->string('kota', 100)->nullable()->after('alamat');
            $table->string('kode_pos', 10)->nullable()->after('kota');
            $table->string('negara', 100)->nullable()->after('kode_pos');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'username',
                'no_telepon',
                'jabatan',
                'instansi',
                'alamat',
                'kota',
                'kode_pos',
                'negara',
            ]);
        });
    }
};

