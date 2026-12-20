<?php

namespace App\Models;

use App\Observers\GenanganObserver;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[ObservedBy([GenanganObserver::class])]
class Genangan extends Model
{
    protected $table = 'genangan';

    protected $fillable = [
        'kode',
        'nama_lokasi',
        'kecamatan_id',
        'lat',
        'lng',
        'tinggi_cm',
        'foto_path',
        'foto_paths',
        'deskripsi',
        'penyebab',
        'catatan_admin',
        'status',
        'sumber',
        'nama_pelapor',
        'kontak_pelapor',
        'metode_laporan',
        'waktu_laporan',
        'prioritas',
        'verified_by',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'lat' => 'float',
            'lng' => 'float',
            'tinggi_cm' => 'integer',
            'foto_paths' => 'array',
            'waktu_laporan' => 'datetime',
            'verified_at' => 'datetime',
        ];
    }

    /**
     * Hitung tingkat genangan dari ketinggian air (cm).
     */
    public static function hitungTingkat(?int $tinggiCm): ?string
    {
        if ($tinggiCm === null) {
            return null;
        }

        if ($tinggiCm < 30) {
            return 'ringan';
        }

        if ($tinggiCm <= 70) {
            return 'sedang';
        }

        return 'berat';
    }

    public function kecamatan(): BelongsTo
    {
        return $this->belongsTo(Kecamatan::class, 'kecamatan_id');
    }

    public function riwayatStatus(): HasMany
    {
        return $this->hasMany(RiwayatStatus::class, 'genangan_id')->latest();
    }

    public function tindakLanjut(): HasMany
    {
        return $this->hasMany(TindakLanjut::class, 'genangan_id')->latest();
    }

    /**
     * Scope untuk titik genangan aktif (berstatus terverifikasi).
     */
    public function scopeAktif(Builder $query): Builder
    {
        return $query->where('status', 'terverifikasi');
    }

    /**
     * Waktu pembaruan relatif dalam bahasa Indonesia (mis. "15 menit yang lalu").
     */
    protected function waktuRelatif(): Attribute
    {
        return Attribute::get(function (): ?string {
            $waktu = $this->updated_at ?? $this->created_at;

            return $waktu?->copy()->locale('id')->diffForHumans();
        });
    }
}

