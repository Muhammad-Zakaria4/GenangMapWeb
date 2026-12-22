<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AreaGenangan;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class AreaGenanganGeoJsonController extends Controller
{
    public function index(): JsonResponse
    {
        $geojson = Cache::remember('api.area-genangan.geojson', now()->addSeconds(60), function () {
            $areas = AreaGenangan::query()
                ->whereIn('status', ['aktif', 'demonstrasi'])
                ->with('kecamatan:id,nama')
                ->latest('updated_at')
                ->get();

            return [
                'type' => 'FeatureCollection',
                'features' => $areas->map(function (AreaGenangan $area) {
                    $waktu = ($area->updated_at ?? $area->created_at)
                        ?->copy()
                        ->timezone('Asia/Makassar')
                        ->locale('id');

                    return [
                        'type' => 'Feature',
                        'geometry' => $area->geometry,
                        'properties' => [
                            'id' => 'area-' . $area->id,
                            'area_id' => $area->id,
                            'nama_area' => $area->nama_area,
                            'nama_lokasi' => $area->nama_area,
                            'kecamatan' => $area->kecamatan?->nama,
                            'kecamatan_id' => $area->kecamatan_id,
                            'tingkat' => $area->tingkat,
                            'tinggi_cm' => $area->tinggi_cm,
                            'status' => $area->status,
                            'adalah_demonstrasi' => $area->adalahDemonstrasi(),
                            'keterangan' => $area->keterangan,
                            'diperbarui_wita' => $waktu
                                ? $waktu->translatedFormat('d M Y, H.i') . ' WITA'
                                : null,
                            'is_polygon' => true,
                        ],
                    ];
                })->values(),
            ];
        });

        return response()->json($geojson);
    }
}
