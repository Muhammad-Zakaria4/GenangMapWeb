<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TindakLanjut extends Model
{
    protected $table = 'tindak_lanjut';

    protected $fillable = [
        'genangan_id',
        'penyebab_dugaan',
        'jenis_tindak_lanjut',
        'prioritas',
        'penanggung_jawab',
        'instansi',
        'status',
        'catatan_admin',
        'foto_paths',
    ];

    protected function casts(): array
    {
        return [
            'foto_paths' => 'array',
        ];
    }

    public function genangan(): BelongsTo
    {
        return $this->belongsTo(Genangan::class, 'genangan_id');
    }
}

