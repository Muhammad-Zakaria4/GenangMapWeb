<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLaporanRequest;
use App\Models\Genangan;
use App\Models\Kecamatan;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class LaporkanController extends Controller
{
    /**
     * Titik tengah perkiraan lima kecamatan Banjarmasin untuk penentuan otomatis.
     */
    private const KECAMATAN_CENTROIDS = [
        'Banjarmasin Utara' => [-3.2895, 114.5915],
        'Banjarmasin Barat' => [-3.3145, 114.5695],
        'Banjarmasin Tengah' => [-3.3188, 114.5915],
        'Banjarmasin Timur' => [-3.3245, 114.6165],
        'Banjarmasin Selatan' => [-3.3465, 114.5925],
    ];

    public function create(): Response
    {
        return Inertia::render('Laporkan');
    }

    public function store(StoreLaporanRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $fotoPath = $request->file('foto')->store('laporan', 'public');

        $lat = (float) $validated['lat'];
        $lng = (float) $validated['lng'];

        $genangan = Genangan::query()->create([
            'nama_lokasi' => $validated['nama_lokasi'],
            'kecamatan_id' => $this->resolveNearestKecamatanId($lat, $lng),
            'lat' => $lat,
            'lng' => $lng,
            'tinggi_cm' => null,
            'foto_path' => $fotoPath,
            'deskripsi' => $validated['deskripsi'],
            'status' => 'menunggu',
            'sumber' => 'warga',
        ]);

        return back()->with([
            'success' => 'Laporan berhasil dikirim dan menunggu verifikasi petugas.',
            'kode' => $genangan->kode,
        ]);
    }

    private function resolveNearestKecamatanId(float $lat, float $lng): int
    {
        $terdekat = 'Banjarmasin Tengah';
        $jarakMin = INF;

        foreach (self::KECAMATAN_CENTROIDS as $nama => [$cLat, $cLng]) {
            $jarak = (($lat - $cLat) ** 2) + (($lng - $cLng) ** 2);
            if ($jarak < $jarakMin) {
                $jarakMin = $jarak;
                $terdekat = $nama;
            }
        }

        return Kecamatan::query()
            ->where('nama', $terdekat)
            ->value('id')
            ?? Kecamatan::query()->value('id');
    }
}

