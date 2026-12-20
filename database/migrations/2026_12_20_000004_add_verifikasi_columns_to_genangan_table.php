<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('genangan', function (Blueprint $table) {
            $table->string('prioritas', 20)->nullable()->after('tingkat');
            $table->foreignId('verified_by')->nullable()->after('sumber')->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable()->after('verified_by');
        });
    }

    public function down(): void
    {
        Schema::table('genangan', function (Blueprint $table) {
            $table->dropConstrainedForeignId('verified_by');
            $table->dropColumn(['prioritas', 'verified_at']);
        });
    }
};

