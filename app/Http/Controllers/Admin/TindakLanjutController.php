<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\TindakLanjutRequest;
use App\Models\Genangan;
use App\Models\Kecamatan;
use App\Models\RiwayatStatus;
use App\Models\TindakLanjut;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TindakLanjutController extends Controller
{
    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));
        $kecamatanId = $request->integer('kecamatan') ?: null;
        $prioritas = (string) $request->query('prioritas', '');
        $dari = trim((string) $request->query('dari', ''));
        $sampai = trim((string) $request->query('sampai', ''));
        $perPage = $request->integer('per_page', 5);

        if (! in_array($perPage, [5, 10, 25], true)) {
            $perPage = 5;
        }

        // Empat kartu statistik (dari keseluruhan database)
        $stats = [
            'total' => TindakLanjut::query()->count(),
            'dalamTindakLanjut' => TindakLanjut::query()->where('status', 'dalam-tindak-lanjut')->count(),
            'monitoring' => TindakLanjut::query()->where('status', 'monitoring')->count(),
            'selesai' => TindakLanjut::query()->where('status', 'selesai')->count(),
        ];

        $query = TindakLanjut::query()
            ->with(['genangan.kecamatan:id,nama'])
            ->latest('updated_at');

        if ($q !== '') {
            $query->whereHas('genangan', function ($sub) use ($q) {
                $sub->where('nama_lokasi', 'like', "%{$q}%")
                    ->orWhere('kode', 'like', "%{$q}%");
            });
        }

        if ($kecamatanId !== null) {
            $query->whereHas('genangan', fn ($sub) => $sub->where('kecamatan_id', $kecamatanId));
        }

        if (in_array($prioritas, ['tinggi', 'sedang', 'rendah'], true)) {
            $query->where('prioritas', $prioritas);
        }

        if ($dari !== '') {
            $query->whereDate('updated_at', '>=', $dari);
        }

        if ($sampai !== '') {
            $query->whereDate('updated_at', '<=', $sampai);
        }

        $paginator = $query->paginate($perPage)->withQueryString();

        $paginator->through(function (TindakLanjut $item) {
            $genangan = $item->genangan;
            $waktu = ($item->updated_at ?? $item->created_at)
                ?->copy()
                ->timezone('Asia/Makassar')
                ->locale('id');

            $rawPaths = $item->foto_paths
                ?? $genangan?->foto_paths
                ?? ($genangan?->foto_path ? [$genangan->foto_path] : []);
            $thumbnail = ! empty($rawPaths) ? Genangan::resolveFotoUrl($rawPaths[0]) : null;

            return [
                'id' => $item->id,
                'genangan_id' => $item->genangan_id,
                'lokasi' => $genangan?->nama_lokasi ?? '-',
                'kode' => $genangan ? '#' . $genangan->kode : '-',
                'kecamatan' => $genangan?->kecamatan?->nama ?? '-',
                'prioritas' => $item->prioritas,
                'status' => $item->status,
                'thumbnail' => $thumbnail,
                'tanggal' => $waktu ? $waktu->translatedFormat('d M Y') : '-',
                'jam' => $waktu ? $waktu->format('H.i') . ' WITA' : '-',
            ];
        });

        return Inertia::render('Admin/TindakLanjut', [
            'stats' => $stats,
            'items' => $paginator,
            'kecamatanList' => Kecamatan::query()->orderBy('nama')->get(['id', 'nama']),
            'filters' => [
                'q' => $q,
                'kecamatan' => $kecamatanId ? (string) $kecamatanId : '',
                'prioritas' => $prioritas,
                'dari' => $dari,
                'sampai' => $sampai,
                'per_page' => $perPage,
            ],
        ]);
    }

    public function create(): Response
    {
        $availableReports = Genangan::query()
            ->where('status', 'terverifikasi')
            ->whereDoesntHave('tindakLanjut')
            ->with('kecamatan:id,nama')
            ->latest('updated_at')
            ->get()
            ->map(fn (Genangan $g) => [
                'id' => $g->id,
                'kode' => $g->kode,
                'nama_lokasi' => $g->nama_lokasi,
                'kecamatan' => $g->kecamatan?->nama ?? '-',
                'label' => "#{$g->kode} · {$g->nama_lokasi}",
            ])
            ->values();

        return Inertia::render('Admin/FormTindakLanjut', [
            'tindakLanjut' => null,
            'availableReports' => $availableReports,
            'masterOptions' => $this->getMasterOptions(),
        ]);
    }

    public function store(TindakLanjutRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $paths = [];
        foreach ($request->file('foto', []) as $file) {
            $paths[] = $file->store('tindak-lanjut', 'public');
        }

        $tindakLanjut = TindakLanjut::query()->create([
            'genangan_id' => (int) $validated['genangan_id'],
            'penyebab_dugaan' => $validated['penyebab_dugaan'],
            'jenis_tindak_lanjut' => $validated['jenis_tindak_lanjut'],
            'prioritas' => $validated['prioritas'],
            'penanggung_jawab' => $validated['penanggung_jawab'],
            'instansi' => $validated['instansi'],
            'status' => $validated['status'],
            'catatan_admin' => $validated['catatan_admin'] ?? null,
            'foto_paths' => $paths,
        ]);

        if ($validated['status'] === 'selesai' && $tindakLanjut->genangan) {
            $tindakLanjut->genangan->update(['status' => 'selesai']);
            Cache::forget('api.genangan.geojson');
        }

        RiwayatStatus::query()->create([
            'genangan_id' => $tindakLanjut->genangan_id,
            'aktivitas' => 'Tindak lanjut ditambahkan: ' . $this->statusLabel($validated['status']),
            'status' => $this->riwayatStatusKey($validated['status']),
            'pelaku' => $request->user()?->name ?? 'Admin Dinas PUPR',
            'catatan' => $validated['catatan_admin'] ?? null,
        ]);

        return redirect('/admin/tindak-lanjut')
            ->with('success', 'Data tindak lanjut berhasil ditambahkan.');
    }

    public function edit(TindakLanjut $tindakLanjut): Response
    {
        $tindakLanjut->load('genangan.kecamatan:id,nama');
        $genangan = $tindakLanjut->genangan;

        $fotos = collect($tindakLanjut->foto_paths ?? [])->map(fn (string $path, int $idx) => [
            'id' => "existing-{$idx}",
            'path' => $path,
            'url' => Genangan::resolveFotoUrl($path),
            'name' => basename($path),
        ])->values();

        return Inertia::render('Admin/FormTindakLanjut', [
            'tindakLanjut' => [
                'id' => $tindakLanjut->id,
                'genangan_id' => $tindakLanjut->genangan_id,
                'kode' => $genangan ? "#{$genangan->kode}" : '-',
                'laporan_label' => $genangan ? "#{$genangan->kode} · {$genangan->nama_lokasi}" : '-',
                'kecamatan' => $genangan?->kecamatan?->nama ?? '-',
                'penyebab_dugaan' => $tindakLanjut->penyebab_dugaan ?? '',
                'jenis_tindak_lanjut' => $tindakLanjut->jenis_tindak_lanjut,
                'prioritas' => $tindakLanjut->prioritas,
                'penanggung_jawab' => $tindakLanjut->penanggung_jawab,
                'instansi' => $tindakLanjut->instansi,
                'status' => $tindakLanjut->status,
                'catatan_admin' => $tindakLanjut->catatan_admin ?? '',
                'fotos' => $fotos,
            ],
            'availableReports' => [],
            'masterOptions' => $this->getMasterOptions($tindakLanjut),
        ]);
    }

    public function update(TindakLanjutRequest $request, TindakLanjut $tindakLanjut): RedirectResponse
    {
        $validated = $request->validated();

        $oldPaths = $tindakLanjut->foto_paths ?? [];
        $keptPaths = array_values(array_intersect($oldPaths, $validated['existing_fotos'] ?? []));

        foreach (array_diff($oldPaths, $keptPaths) as $removedPath) {
            Storage::disk('public')->delete($removedPath);
        }

        $newPaths = [];
        $remainingSlots = max(0, 5 - count($keptPaths));
        foreach (array_slice($request->file('foto', []), 0, $remainingSlots) as $file) {
            $newPaths[] = $file->store('tindak-lanjut', 'public');
        }

        $allPaths = array_values(array_merge($keptPaths, $newPaths));
        $statusBerubah = $tindakLanjut->status !== $validated['status'];

        $tindakLanjut->update([
            'penyebab_dugaan' => $validated['penyebab_dugaan'],
            'jenis_tindak_lanjut' => $validated['jenis_tindak_lanjut'],
            'prioritas' => $validated['prioritas'],
            'penanggung_jawab' => $validated['penanggung_jawab'],
            'instansi' => $validated['instansi'],
            'status' => $validated['status'],
            'catatan_admin' => $validated['catatan_admin'] ?? null,
            'foto_paths' => $allPaths,
        ]);

        if ($validated['status'] === 'selesai' && $tindakLanjut->genangan) {
            $tindakLanjut->genangan->update(['status' => 'selesai']);
            Cache::forget('api.genangan.geojson');
        }

        RiwayatStatus::query()->create([
            'genangan_id' => $tindakLanjut->genangan_id,
            'aktivitas' => $statusBerubah
                ? 'Status tindak lanjut diubah menjadi ' . $this->statusLabel($validated['status'])
                : 'Data tindak lanjut diperbarui',
            'status' => $this->riwayatStatusKey($validated['status']),
            'pelaku' => $request->user()?->name ?? 'Admin Dinas PUPR',
            'catatan' => $validated['catatan_admin'] ?? null,
        ]);

        return redirect("/admin/tindak-lanjut/{$tindakLanjut->id}")
            ->with('success', 'Data tindak lanjut berhasil diperbarui.');
    }

    public function show(TindakLanjut $tindakLanjut): Response
    {
        $tindakLanjut->load(['genangan.kecamatan:id,nama', 'genangan.riwayatStatus']);
        $genangan = $tindakLanjut->genangan;

        $rawPaths = array_values(array_unique(array_filter(array_merge(
            $tindakLanjut->foto_paths ?? [],
            $genangan?->foto_paths ?? [],
            $genangan?->foto_path ? [$genangan->foto_path] : []
        ))));

        $photos = collect($rawPaths)->map(fn (string $path, int $idx) => [
            'id' => "photo-{$idx}",
            'url' => Genangan::resolveFotoUrl($path),
            'caption' => $genangan?->nama_lokasi ?? 'Dokumentasi Tindak Lanjut',
        ])->values()->all();

        $waktuLaporan = ($genangan?->waktu_laporan ?? $genangan?->created_at)
            ?->copy()
            ->timezone('Asia/Makassar')
            ->locale('id');

        $riwayatItems = collect($genangan?->riwayatStatus ?? [])
            ->sortBy('created_at')
            ->values()
            ->map(function (RiwayatStatus $r, int $idx) {
                $w = ($r->created_at ?? $r->updated_at)
                    ?->copy()
                    ->timezone('Asia/Makassar')
                    ->locale('id');

                return [
                    'id' => $r->id,
                    'title' => $r->aktivitas,
                    'time' => $w ? $w->translatedFormat('d M Y, H.i') . ' WITA' : '-',
                    'actor' => $r->pelaku ? "oleh {$r->pelaku}" : null,
                    'note' => $r->catatan,
                    'active' => $r->status === 'selesai',
                ];
            })
            ->all();

        // Tambahkan item terakhir "Selesai / Belum selesai" sesuai keputusan default
        if ($tindakLanjut->status !== 'selesai') {
            $riwayatItems[] = [
                'id' => 'belum-selesai',
                'title' => 'Selesai',
                'time' => 'Belum selesai',
                'actor' => null,
                'note' => null,
                'active' => false,
            ];
        }

        $isManual = ($genangan?->metode_laporan ?? 'aplikasi') === 'manual';

        return Inertia::render('Admin/DetailTindakLanjut', [
            'tindakLanjut' => [
                'id' => $tindakLanjut->id,
                'penyebab_dugaan' => $tindakLanjut->penyebab_dugaan ?? ($genangan?->penyebab ?? '-'),
                'jenis_tindak_lanjut' => $tindakLanjut->jenis_tindak_lanjut,
                'prioritas' => $tindakLanjut->prioritas,
                'penanggung_jawab' => $tindakLanjut->penanggung_jawab,
                'instansi' => $tindakLanjut->instansi,
                'status' => $tindakLanjut->status,
                'catatan_admin' => $tindakLanjut->catatan_admin ?? '',
            ],
            'laporan' => [
                'id' => $genangan?->id,
                'kode' => $genangan?->kode ?? '-',
                'nama_lokasi' => $genangan?->nama_lokasi ?? '-',
                'kecamatan' => $genangan?->kecamatan?->nama ?? '-',
                'tinggi_cm' => $genangan?->tinggi_cm,
                'tingkat' => $genangan?->tingkat,
                'waktu_laporan' => $waktuLaporan
                    ? $waktuLaporan->translatedFormat('d F Y · H.i') . ' WITA'
                    : '-',
                'nama_pelapor' => $genangan?->nama_pelapor
                    ?: (($genangan?->sumber ?? 'warga') === 'warga' ? 'Warga' : 'Admin Dinas PUPR'),
                'kontak_pelapor' => $genangan?->kontak_pelapor ?: '-',
                'metode_laporan' => $isManual ? 'Manual' : 'Online',
                'aplikasi' => $isManual ? null : 'Situs Web',
                'photos' => $photos,
            ],
            'riwayat' => $riwayatItems,
        ]);
    }

    public function complete(Request $request, TindakLanjut $tindakLanjut): RedirectResponse
    {
        $tindakLanjut->update([
            'status' => 'selesai',
        ]);

        if ($tindakLanjut->genangan) {
            $tindakLanjut->genangan->update([
                'status' => 'selesai',
            ]);

            RiwayatStatus::query()->create([
                'genangan_id' => $tindakLanjut->genangan->id,
                'aktivitas' => 'Tindak lanjut ditandai selesai',
                'status' => 'selesai',
                'pelaku' => $request->user()?->name ?? 'Admin Dinas PUPR',
            ]);
        }

        Cache::forget('api.genangan.geojson');

        return redirect("/admin/tindak-lanjut/{$tindakLanjut->id}")
            ->with('success', 'Tindak lanjut berhasil ditandai selesai.');
    }

    public function destroy(TindakLanjut $tindakLanjut): RedirectResponse
    {
        foreach ($tindakLanjut->foto_paths ?? [] as $path) {
            if (! Genangan::isStaticAsset($path)) {
                Storage::disk('public')->delete($path);
            }
        }

        $tindakLanjut->delete();

        return redirect('/admin/tindak-lanjut')
            ->with('success', 'Data tindak lanjut berhasil dihapus.');
    }

    private function getMasterOptions(?TindakLanjut $current = null): array
    {
        $penyebab = DB::table('master_penyebab')->orderBy('nama')->pluck('nama')->all();
        $jenis = DB::table('master_jenis_tindak_lanjut')->orderBy('nama')->pluck('nama')->all();
        $instansi = DB::table('master_instansi')->orderBy('nama')->pluck('nama')->all();
        $pj = DB::table('master_penanggung_jawab')->orderBy('nama')->pluck('nama')->all();

        // Pastikan nilai data lama yang sedang diubah tetap tersedia di dropdown
        if ($current) {
            if ($current->penyebab_dugaan && ! in_array($current->penyebab_dugaan, $penyebab, true)) {
                $penyebab[] = $current->penyebab_dugaan;
            }
            if ($current->jenis_tindak_lanjut && ! in_array($current->jenis_tindak_lanjut, $jenis, true)) {
                $jenis[] = $current->jenis_tindak_lanjut;
            }
            if ($current->instansi && ! in_array($current->instansi, $instansi, true)) {
                $instansi[] = $current->instansi;
            }
            if ($current->penanggung_jawab && ! in_array($current->penanggung_jawab, $pj, true)) {
                $pj[] = $current->penanggung_jawab;
            }
        }

        return [
            'penyebab' => $penyebab,
            'jenis' => $jenis,
            'instansi' => $instansi,
            'penanggungJawab' => $pj,
        ];
    }

    private function statusLabel(string $status): string
    {
        return match ($status) {
            'masuk-prioritas' => 'Masuk Prioritas',
            'dalam-tindak-lanjut' => 'Dalam Tindak Lanjut',
            'monitoring' => 'Monitoring',
            'selesai' => 'Selesai',
            default => ucfirst($status),
        };
    }

    private function riwayatStatusKey(string $status): string
    {
        return $status === 'selesai' ? 'selesai' : 'proses';
    }
}

