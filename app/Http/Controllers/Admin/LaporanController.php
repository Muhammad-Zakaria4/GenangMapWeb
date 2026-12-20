<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\LaporanManualRequest;
use App\Models\Genangan;
use App\Models\Kecamatan;
use App\Models\RiwayatStatus;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class LaporanController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Admin/FormLaporan', [
            'kecamatanList' => Kecamatan::query()->orderBy('nama')->get(['id', 'nama']),
            'laporan' => null,
        ]);
    }

    public function store(LaporanManualRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        [$lat, $lng] = LaporanManualRequest::parseKoordinat($validated['koordinat']);

        $paths = [];
        foreach ($request->file('foto', []) as $file) {
            $paths[] = $file->store('laporan', 'public');
        }

        $waktu = Carbon::parse($validated['waktu_laporan'], 'Asia/Makassar');

        $genangan = new Genangan([
            'nama_pelapor' => $validated['nama_pelapor'],
            'kontak_pelapor' => $validated['kontak_pelapor'] ?? null,
            'nama_lokasi' => $validated['nama_lokasi'],
            'kecamatan_id' => (int) $validated['kecamatan_id'],
            'lat' => $lat,
            'lng' => $lng,
            'tinggi_cm' => $validated['tinggi_cm'] ?? null,
            'prioritas' => $validated['prioritas'] ?: null,
            'foto_path' => $paths[0] ?? null,
            'foto_paths' => $paths,
            'deskripsi' => $validated['deskripsi'],
            'metode_laporan' => 'manual',
            'waktu_laporan' => $waktu,
            'status' => 'menunggu',
            'sumber' => 'admin',
        ]);
        $genangan->created_at = $waktu;
        $genangan->updated_at = $waktu;
        $genangan->save();

        RiwayatStatus::query()->create([
            'genangan_id' => $genangan->id,
            'aktivitas' => 'Laporan manual dicatat',
            'status' => 'baru',
            'pelaku' => $request->user()?->name ?? 'Admin Dinas PUPR',
        ]);

        Cache::forget('api.genangan.geojson');

        return redirect('/admin/verifikasi')
            ->with('success', "Laporan {$genangan->kode} berhasil dicatat dan masuk antrean verifikasi.");
    }

    public function edit(Genangan $genangan): Response
    {
        $waktu = ($genangan->waktu_laporan ?? $genangan->created_at)
            ?->copy()
            ->timezone('Asia/Makassar');

        $rawPaths = $genangan->foto_paths ?? ($genangan->foto_path ? [$genangan->foto_path] : []);
        $fotos = collect($rawPaths)->map(fn (string $path, int $idx) => [
            'id' => "existing-{$idx}",
            'path' => $path,
            'url' => Genangan::resolveFotoUrl($path),
            'name' => basename($path),
        ])->values();

        return Inertia::render('Admin/FormLaporan', [
            'kecamatanList' => Kecamatan::query()->orderBy('nama')->get(['id', 'nama']),
            'laporan' => [
                'id' => $genangan->id,
                'kode' => $genangan->kode,
                'nama_pelapor' => $genangan->nama_pelapor ?? ($genangan->sumber === 'warga' ? 'Warga' : ''),
                'kontak_pelapor' => $genangan->kontak_pelapor ?? '',
                'nama_lokasi' => $genangan->nama_lokasi,
                'kecamatan_id' => (string) $genangan->kecamatan_id,
                'koordinat' => "{$genangan->lat}, {$genangan->lng}",
                'waktu_laporan' => $waktu ? $waktu->format('Y-m-d\TH:i') : '',
                'tinggi_cm' => $genangan->tinggi_cm !== null ? (string) $genangan->tinggi_cm : '',
                'prioritas' => $genangan->prioritas ?? '',
                'deskripsi' => $genangan->deskripsi,
                'fotos' => $fotos,
            ],
        ]);
    }

    public function update(LaporanManualRequest $request, Genangan $genangan): RedirectResponse
    {
        $validated = $request->validated();
        [$lat, $lng] = LaporanManualRequest::parseKoordinat($validated['koordinat']);

        $oldPaths = $genangan->foto_paths ?? ($genangan->foto_path ? [$genangan->foto_path] : []);
        $keptPaths = array_values(array_intersect($oldPaths, $validated['existing_fotos'] ?? []));

        foreach (array_diff($oldPaths, $keptPaths) as $removedPath) {
            Storage::disk('public')->delete($removedPath);
        }

        $newPaths = [];
        $remainingSlots = max(0, 5 - count($keptPaths));
        foreach (array_slice($request->file('foto', []), 0, $remainingSlots) as $file) {
            $newPaths[] = $file->store('laporan', 'public');
        }

        $allPaths = array_values(array_merge($keptPaths, $newPaths));
        $waktu = Carbon::parse($validated['waktu_laporan'], 'Asia/Makassar');

        $genangan->update([
            'nama_pelapor' => $validated['nama_pelapor'],
            'kontak_pelapor' => $validated['kontak_pelapor'] ?? null,
            'nama_lokasi' => $validated['nama_lokasi'],
            'kecamatan_id' => (int) $validated['kecamatan_id'],
            'lat' => $lat,
            'lng' => $lng,
            'tinggi_cm' => $validated['tinggi_cm'] ?? null,
            'prioritas' => $validated['prioritas'] ?: null,
            'foto_path' => $allPaths[0] ?? null,
            'foto_paths' => $allPaths,
            'deskripsi' => $validated['deskripsi'],
            'waktu_laporan' => $waktu,
        ]);

        Cache::forget('api.genangan.geojson');

        return redirect("/admin/verifikasi?laporan={$genangan->id}")
            ->with('success', "Laporan {$genangan->kode} berhasil diperbarui.");
    }

    public function destroy(Genangan $genangan): RedirectResponse
    {
        $allPaths = array_unique(array_filter(array_merge(
            $genangan->foto_paths ?? [],
            $genangan->foto_path ? [$genangan->foto_path] : []
        )));

        foreach ($allPaths as $path) {
            if (! Genangan::isStaticAsset($path)) {
                Storage::disk('public')->delete($path);
            }
        }

        $kode = $genangan->kode;
        $genangan->delete();

        Cache::forget('api.genangan.geojson');

        return redirect('/admin/verifikasi')
            ->with('success', "Laporan {$kode} berhasil dihapus.");
    }
}

