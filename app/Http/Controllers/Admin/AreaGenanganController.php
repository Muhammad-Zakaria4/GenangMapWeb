<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AreaGenangan;
use App\Models\Genangan;
use App\Models\Kecamatan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AreaGenanganController extends Controller
{
    public function index(): JsonResponse
    {
        $areas = AreaGenangan::query()
            ->with('kecamatan:id,nama')
            ->latest('updated_at')
            ->get();

        return response()->json([
            'type' => 'FeatureCollection',
            'features' => $areas->map(fn (AreaGenangan $area) => $this->toFeature($area))->values(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatedData($request);
        $area = AreaGenangan::create($validated);
        $this->forgetPublicGeoJsonCache();

        return response()->json([
            'message' => 'Area polygon berhasil disimpan.',
            'feature' => $this->toFeature($area->fresh()),
        ], 201);
    }

    public function update(Request $request, AreaGenangan $areaGenangan): JsonResponse
    {
        $validated = $this->validatedData($request);
        $areaGenangan->update($validated);
        $this->forgetPublicGeoJsonCache();

        return response()->json([
            'message' => 'Area polygon berhasil diperbarui.',
            'feature' => $this->toFeature($areaGenangan->fresh()),
        ]);
    }

    public function destroy(AreaGenangan $areaGenangan): JsonResponse
    {
        $areaGenangan->delete();
        $this->forgetPublicGeoJsonCache();

        return response()->json([
            'message' => 'Area polygon berhasil dihapus.',
        ]);
    }

    public function importGeoJson(Request $request): JsonResponse
    {
        $payload = $request->validate([
            'geojson' => ['required'],
        ]);

        $geojson = $payload['geojson'];
        if (is_string($geojson)) {
            $decoded = json_decode($geojson, true);
            if (json_last_error() !== JSON_ERROR_NONE || ! is_array($decoded)) {
                throw ValidationException::withMessages([
                    'geojson' => 'File GeoJSON tidak valid.',
                ]);
            }
            $geojson = $decoded;
        }

        if (! is_array($geojson)) {
            throw ValidationException::withMessages([
                'geojson' => 'Format GeoJSON tidak valid.',
            ]);
        }

        $features = $this->extractFeatures($geojson);
        if (empty($features)) {
            throw ValidationException::withMessages([
                'geojson' => 'GeoJSON tidak memiliki fitur Polygon/MultiPolygon yang valid.',
            ]);
        }

        $created = 0;
        foreach ($features as $feature) {
            $geometry = $feature['geometry'] ?? null;
            $props = is_array($feature['properties'] ?? null) ? $feature['properties'] : [];
            $normalizedGeometry = $this->normalizeGeometry($geometry);
            if (! $normalizedGeometry) {
                continue;
            }

            $namaArea = trim((string) ($props['nama_area'] ?? $props['nama'] ?? $props['name'] ?? ''));
            $tingkat = $this->normalizeTingkat($props['tingkat'] ?? $props['level'] ?? null);
            $tinggiCm = $this->normalizeTinggi($props['tinggi_cm'] ?? $props['height_cm'] ?? null);
            $status = $this->normalizeStatus($props['status'] ?? null);
            $keterangan = $this->normalizeKeterangan($props['keterangan'] ?? $props['description'] ?? null);
            $kecamatanId = $this->normalizeKecamatanId($props['kecamatan_id'] ?? $props['kecamatan'] ?? null);

            if ($namaArea === '') {
                $namaArea = 'Area Genangan Impor ' . ($created + 1);
            }
            if (! $tingkat) {
                $tingkat = Genangan::hitungTingkat($tinggiCm) ?? 'ringan';
            }
            if (! $status) {
                $status = ! empty($props['adalah_demonstrasi']) || ! empty($props['demo'])
                    ? 'demonstrasi'
                    : 'aktif';
            }
            if ($status === 'demonstrasi' && ! str_contains((string) $keterangan, 'DEMONSTRASI')) {
                $keterangan = trim('[DATA DEMONSTRASI — bukan kejadian nyata] ' . (string) $keterangan);
            }

            AreaGenangan::create([
                'nama_area' => $namaArea,
                'kecamatan_id' => $kecamatanId,
                'tingkat' => $tingkat,
                'tinggi_cm' => $tinggiCm,
                'status' => $status,
                'keterangan' => $keterangan,
                'geometry' => $normalizedGeometry,
            ]);
            $created++;
        }

        if ($created === 0) {
            throw ValidationException::withMessages([
                'geojson' => 'Tidak ada polygon valid yang bisa diimpor.',
            ]);
        }

        $this->forgetPublicGeoJsonCache();

        return response()->json([
            'message' => $created . ' area polygon berhasil diimpor.',
            'count' => $created,
        ], 201);
    }

    private function validatedData(Request $request): array
    {
        $validated = $request->validate([
            'nama_area' => ['required', 'string', 'max:150'],
            'kecamatan_id' => ['nullable', 'integer', 'exists:kecamatan,id'],
            'tingkat' => ['required', Rule::in(['ringan', 'sedang', 'berat'])],
            'tinggi_cm' => ['nullable', 'integer', 'min:0', 'max:500'],
            'status' => ['required', Rule::in(['aktif', 'demonstrasi', 'nonaktif'])],
            'keterangan' => ['nullable', 'string', 'max:1000'],
            'geometry' => ['required', 'array'],
            'geometry.type' => ['required', Rule::in(['Polygon', 'MultiPolygon'])],
            'geometry.coordinates' => ['required', 'array'],
        ]);

        $normalizedGeometry = $this->normalizeGeometry($validated['geometry'] ?? null);
        if (! $normalizedGeometry) {
            throw ValidationException::withMessages([
                'geometry' => 'Geometri polygon tidak valid.',
            ]);
        }

        $validated['geometry'] = $normalizedGeometry;
        $validated['nama_area'] = trim($validated['nama_area']);
        $validated['status'] = trim($validated['status']);
        $validated['keterangan'] = $this->normalizeKeterangan($validated['keterangan'] ?? null);

        if ($validated['status'] === 'demonstrasi' && ! str_contains((string) $validated['keterangan'], 'DEMONSTRASI')) {
            $validated['keterangan'] = trim('[DATA DEMONSTRASI — bukan kejadian nyata] ' . (string) $validated['keterangan']);
        }

        return $validated;
    }

    private function toFeature(AreaGenangan $area): array
    {
        return [
            'type' => 'Feature',
            'geometry' => $area->geometry,
            'properties' => [
                'id' => $area->id,
                'nama_area' => $area->nama_area,
                'kecamatan' => $area->kecamatan?->nama,
                'kecamatan_id' => $area->kecamatan_id,
                'tingkat' => $area->tingkat,
                'tinggi_cm' => $area->tinggi_cm,
                'status' => $area->status,
                'adalah_demonstrasi' => $area->adalahDemonstrasi(),
                'keterangan' => $area->keterangan,
                'updated_at' => $area->updated_at?->copy()->timezone('Asia/Makassar')->translatedFormat('d M Y, H.i') . ' WITA',
            ],
        ];
    }

    private function forgetPublicGeoJsonCache(): void
    {
        Cache::forget('api.genangan.geojson');
        Cache::forget('api.area-genangan.geojson');
    }

    private function extractFeatures(array $geojson): array
    {
        $type = $geojson['type'] ?? null;

        if ($type === 'FeatureCollection' && is_array($geojson['features'] ?? null)) {
            return array_values(array_filter($geojson['features'], fn ($f) => is_array($f)));
        }

        if ($type === 'Feature') {
            return [$geojson];
        }

        if (in_array($type, ['Polygon', 'MultiPolygon'], true)) {
            return [[
                'type' => 'Feature',
                'geometry' => $geojson,
                'properties' => [],
            ]];
        }

        return [];
    }

    private function normalizeGeometry(mixed $geometry): ?array
    {
        if (! is_array($geometry)) {
            return null;
        }

        $type = $geometry['type'] ?? null;
        $coordinates = $geometry['coordinates'] ?? null;
        if (! is_array($coordinates)) {
            return null;
        }

        if ($type === 'Polygon') {
            $rings = $this->normalizePolygonRings($coordinates);
            if (! $rings) {
                return null;
            }

            return [
                'type' => 'Polygon',
                'coordinates' => $rings,
            ];
        }

        if ($type === 'MultiPolygon') {
            $polygons = [];
            foreach ($coordinates as $polygon) {
                if (! is_array($polygon)) {
                    continue;
                }
                $rings = $this->normalizePolygonRings($polygon);
                if ($rings) {
                    $polygons[] = $rings;
                }
            }

            if (empty($polygons)) {
                return null;
            }

            return [
                'type' => 'MultiPolygon',
                'coordinates' => $polygons,
            ];
        }

        return null;
    }

    private function normalizePolygonRings(array $polygon): ?array
    {
        $rings = [];
        foreach ($polygon as $ring) {
            if (! is_array($ring)) {
                continue;
            }
            $normalizedRing = $this->normalizeRing($ring);
            if ($normalizedRing) {
                $rings[] = $normalizedRing;
            }
        }

        if (empty($rings)) {
            return null;
        }

        // Ensure outer ring exists and is valid; holes kept as-is if valid.
        return $rings;
    }

    private function normalizeRing(array $ring): ?array
    {
        $points = [];
        foreach ($ring as $point) {
            if (! is_array($point) || count($point) < 2) {
                continue;
            }
            $lng = is_numeric($point[0]) ? (float) $point[0] : null;
            $lat = is_numeric($point[1]) ? (float) $point[1] : null;
            if ($lng === null || $lat === null) {
                continue;
            }
            if (abs($lat) > 90 || abs($lng) > 180) {
                continue;
            }
            $points[] = [$lng, $lat];
        }

        // Remove duplicate closing point for validation then re-close.
        if (count($points) > 1) {
            $first = $points[0];
            $last = $points[count($points) - 1];
            if ($first[0] === $last[0] && $first[1] === $last[1]) {
                array_pop($points);
            }
        }

        if (count($points) < 3) {
            return null;
        }

        // Close ring (GeoJSON linear ring requirement)
        $points[] = $points[0];

        return $points;
    }

    private function normalizeTingkat(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }
        $value = strtolower(trim($value));
        return in_array($value, ['ringan', 'sedang', 'berat'], true) ? $value : null;
    }

    private function normalizeStatus(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }
        $value = strtolower(trim($value));
        if (in_array($value, ['aktif', 'demonstrasi', 'nonaktif'], true)) {
            return $value;
        }

        return null;
    }

    private function normalizeKecamatanId(mixed $value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }
        if (is_numeric($value)) {
            $id = (int) $value;
            return Kecamatan::query()->whereKey($id)->exists() ? $id : null;
        }
        if (is_string($value)) {
            return Kecamatan::query()->where('nama', trim($value))->value('id');
        }

        return null;
    }

    private function normalizeTinggi(mixed $value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }
        if (! is_numeric($value)) {
            return null;
        }
        $int = (int) $value;
        if ($int < 0 || $int > 500) {
            return null;
        }
        return $int;
    }

    private function normalizeKeterangan(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }
        $value = trim($value);
        if ($value === '') {
            return null;
        }
        return mb_substr($value, 0, 1000);
    }
}
