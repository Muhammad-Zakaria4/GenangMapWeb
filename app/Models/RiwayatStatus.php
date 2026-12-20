<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiwayatStatus extends Model
{
    protected $table = 'riwayat_status';

    protected $fillable = [
        'genangan_id',
        'aktivitas',
        'status',
        'pelaku',
        'catatan',
    ];

    public function genangan(): BelongsTo
    {
        return $this->belongsTo(Genangan::class, 'genangan_id');
    }

    protected function waktuRelatif(): Attribute
    {
        return Attribute::get(function (): ?string {
            $waktu = $this->created_at ?? $this->updated_at;

            return $waktu?->copy()->locale('id')->diffForHumans();
        });
    }
}

