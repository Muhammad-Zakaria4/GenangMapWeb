<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Genangan;
use App\Models\Kecamatan;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DaftarGenanganController extends Controller
{
    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));
        $kecamatanId = $request->integer('kecamatan') ?: null;
        $tingkat = (string) $request->query('tingkat', '');
        $showAll = $request->boolean('semua')
            || $request->has('page')
            || $q !== ''
            || $kecamatanId !== null
            || in_array($tingkat, ['berat', 'sedang', 'ringan'], true);

        $query = Genangan::query()
            ->aktif()
            ->with('kecamatan:id,nama')
            ->latest('updated_at');

        if ($q !== '') {
            $query->where(function ($sub) use ($q) {
                $sub->where('nama_lokasi', 'like', "%{$q}%")
                    ->orWhere('deskripsi', 'like', "%{$q}%")
                    ->orWhereHas('kecamatan', fn ($k) => $k->where('nama', 'like', "%{$q}%"));
            });
        }

        if ($kecamatanId !== null) {
            $query->where('kecamatan_id', $kecamatanId);
        }

        if (in_array($tingkat, ['berat', 'sedang', 'ringan'], true)) {
            $query->where('tingkat', $tingkat);
        }

        $perPage = $showAll ? 9 : 6;

        $paginator = $query->paginate($perPage)->withQueryString();

        $paginator->through(fn (Genangan $item) => [
            'id' => $item->id,
            'nama_lokasi' => $item->nama_lokasi,
            'kecamatan' => $item->kecamatan?->nama,
            'lat' => $item->lat !== null ? (float) $item->lat : null,
            'lng' => $item->lng !== null ? (float) $item->lng : null,
            'tingkat' => $item->tingkat,
            'tinggi_cm' => $item->tinggi_cm,
            'deskripsi' => $item->deskripsi,
            'waktu_relatif' => $item->waktu_relatif,
        ]);

        $kecamatanList = Kecamatan::query()
            ->orderBy('nama')
            ->get(['id', 'nama']);

        return Inertia::render('DaftarGenangan', [
            'items' => $paginator,
            'kecamatanList' => $kecamatanList,
            'filters' => [
                'q' => $q,
                'kecamatan' => $kecamatanId ? (string) $kecamatanId : '',
                'tingkat' => in_array($tingkat, ['berat', 'sedang', 'ringan'], true) ? $tingkat : 'semua',
                'semua' => $showAll,
            ],
        ]);
    }
}

