<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AreaGenangan extends Model
{
    protected $table = 'area_genangan';

    protected $fillable = [
        'nama_area',
        'kecamatan_id',
        'tingkat',
        'tinggi_cm',
        'status',
        'keterangan',
        'geometry',
    ];

    protected function casts(): array
    {
        return [
            'geometry' => 'array',
            'tinggi_cm' => 'integer',
            'kecamatan_id' => 'integer',
        ];
    }

    public function kecamatan(): BelongsTo
    {
        return $this->belongsTo(Kecamatan::class, 'kecamatan_id');
    }

    public function adalahDemonstrasi(): bool
    {
        return $this->status === 'demonstrasi';
    }
}
