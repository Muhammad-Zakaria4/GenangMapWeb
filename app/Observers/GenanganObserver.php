<?php

namespace App\Observers;

use App\Models\Genangan;
use Carbon\Carbon;

class GenanganObserver
{
    /**
     * Isi kode otomatis (GM-YYMMDD-001) jika belum ditentukan.
     */
    public function creating(Genangan $genangan): void
    {
        if (! empty($genangan->kode)) {
            return;
        }

        $tanggal = ($genangan->created_at ?? Carbon::now('Asia/Makassar'))
            ->copy()
            ->timezone('Asia/Makassar')
            ->format('ymd');

        $prefix = "GM-{$tanggal}-";

        $kodeTerakhir = Genangan::query()
            ->where('kode', 'like', "{$prefix}%")
            ->orderByDesc('kode')
            ->value('kode');

        $urut = $kodeTerakhir
            ? ((int) substr($kodeTerakhir, -3)) + 1
            : 1;

        $genangan->kode = sprintf('%s%03d', $prefix, $urut);
    }

    /**
     * Hitung ulang tingkat genangan setiap kali data disimpan.
     */
    public function saving(Genangan $genangan): void
    {
        $genangan->tingkat = Genangan::hitungTingkat($genangan->tinggi_cm);
    }
}

