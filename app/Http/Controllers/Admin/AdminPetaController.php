<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Genangan;
use App\Models\Kecamatan;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminPetaController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Peta', [
            'kecamatanList' => Kecamatan::query()
                ->orderBy('nama')
                ->get(['id', 'nama']),
        ]);
    }

    public function geojson(): JsonResponse
    {
        $items = Genangan::query()
            ->with('kecamatan:id,nama')
            ->latest('updated_at')
            ->get();

        $features = $items->map(function (Genangan $item) {
            $waktu = ($item->updated_at ?? $item->created_at)
                ?->copy()
                ->timezone('Asia/Makassar')
                ->locale('id');

            return [
                'type' => 'Feature',
                'geometry' => [
                    'type' => 'Point',
                    'coordinates' => [(float) $item->lng, (float) $item->lat],
                ],
                'properties' => [
                    'id' => $item->id,
                    'kode' => $item->kode,
                    'nama_lokasi' => $item->nama_lokasi,
                    'kecamatan' => $item->kecamatan?->nama,
                    'kecamatan_id' => $item->kecamatan_id,
                    'lat' => (float) $item->lat,
                    'lng' => (float) $item->lng,
                    'tinggi_cm' => $item->tinggi_cm,
                    'tingkat' => $item->tingkat,
                    'status' => $item->status,
                    'penyebab' => $item->penyebab,
                    'deskripsi' => $item->deskripsi,
                    'waktu_relatif' => $item->waktu_relatif,
                    'jam_wita' => $waktu ? $waktu->format('H.i') . ' WITA' : null,
                    'tanggal_iso' => $waktu ? $waktu->format('Y-m-d') : null,
                ],
            ];
        })->values();

        return response()->json([
            'type' => 'FeatureCollection',
            'features' => $features,
        ]);
    }
}

