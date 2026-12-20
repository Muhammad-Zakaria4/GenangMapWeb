<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Genangan;
use Inertia\Inertia;
use Inertia\Response;

class BerandaController extends Controller
{
    public function index(): Response
    {
        $aktifQuery = Genangan::query()->aktif();

        $counts = (clone $aktifQuery)
            ->selectRaw('tingkat, COUNT(*) as total')
            ->groupBy('tingkat')
            ->pluck('total', 'tingkat');

        $berat = (int) ($counts['berat'] ?? 0);
        $sedang = (int) ($counts['sedang'] ?? 0);
        $ringan = (int) ($counts['ringan'] ?? 0);

        $stats = [
            'aktif' => $berat + $sedang + $ringan,
            'berat' => $berat,
            'sedang' => $sedang,
            'ringan' => $ringan,
        ];

        $items = (clone $aktifQuery)
            ->with('kecamatan:id,nama')
            ->latest('updated_at')
            ->get();

        $latest = $items->first();
        $latestWithAdmin = $items->first(fn (Genangan $item) => ! empty($item->catatan_admin)) ?? $latest;

        $latestWaktu = ($latest?->updated_at ?? $latest?->created_at)
            ?->copy()
            ->timezone('Asia/Makassar')
            ->locale('id');

        $latestUpdateWita = $latestWaktu
            ? $latestWaktu->translatedFormat('d M Y, H.i') . ' WITA'
            : null;

        $latestReport = $latestWithAdmin ? [
            'nama_lokasi' => $latestWithAdmin->nama_lokasi,
            'deskripsi' => $latestWithAdmin->deskripsi,
            'waktu_relatif' => $latestWithAdmin->waktu_relatif,
            'catatan_admin' => $latestWithAdmin->catatan_admin,
            'tingkat' => $latestWithAdmin->tingkat,
        ] : null;

        $mapItems = $items->map(fn (Genangan $item) => [
            'id' => $item->id,
            'nama_lokasi' => $item->nama_lokasi,
            'kecamatan' => $item->kecamatan?->nama,
            'lat' => (float) $item->lat,
            'lng' => (float) $item->lng,
            'tinggi_cm' => $item->tinggi_cm,
            'tingkat' => $item->tingkat,
            'penyebab' => $item->penyebab,
            'waktu_relatif' => $item->waktu_relatif,
        ])->values();

        $featuredLocations = $items->take(6)->map(fn (Genangan $item) => [
            'id' => $item->id,
            'nama_lokasi' => $item->nama_lokasi,
            'kecamatan' => $item->kecamatan?->nama,
            'lat' => $item->lat !== null ? (float) $item->lat : null,
            'lng' => $item->lng !== null ? (float) $item->lng : null,
            'tingkat' => $item->tingkat,
            'tinggi_cm' => $item->tinggi_cm,
            'deskripsi' => $item->deskripsi,
            'waktu_relatif' => $item->waktu_relatif,
        ])->values();

        return Inertia::render('Beranda', [
            'stats' => $stats,
            'latestUpdateWita' => $latestUpdateWita,
            'latestReport' => $latestReport,
            'mapItems' => $mapItems,
            'featuredLocations' => $featuredLocations,
        ]);
    }
}
