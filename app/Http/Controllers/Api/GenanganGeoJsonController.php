<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Genangan;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class GenanganGeoJsonController extends Controller
{
    public function index(): JsonResponse
    {
        $geojson = Cache::remember('api.genangan.geojson', now()->addSeconds(60), function () {
            $items = Genangan::query()
                ->aktif()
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
                        'penyebab' => $item->penyebab,
                        'catatan_admin' => $item->catatan_admin,
                        'deskripsi' => $item->deskripsi,
                        'waktu_relatif' => $item->waktu_relatif,
                        'diperbarui_wita' => $waktu
                            ? $waktu->translatedFormat('d M Y, H.i') . ' WITA'
                            : null,
                    ],
                ];
            })->values();

            return [
                'type' => 'FeatureCollection',
                'features' => $features,
            ];
        });

        return response()->json($geojson);
    }
}

