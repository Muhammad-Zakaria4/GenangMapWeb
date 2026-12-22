<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Genangan;
use App\Models\Kecamatan;
use App\Models\RiwayatStatus;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class VerifikasiController extends Controller
{
    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));
        $kecamatanId = $request->integer('kecamatan') ?: null;
        $urut = (string) $request->query('urut', 'terbaru');
        $tanggal = trim((string) $request->query('tanggal', ''));
        $requestedId = trim((string) $request->query('laporan', ''));
        $selectedId = $request->integer('laporan') ?: null;

        if (! in_array($urut, ['terbaru', 'terlama'], true)) {
            $urut = 'terbaru';
        }

        $query = Genangan::query()
            ->where('status', 'menunggu')
            ->with('kecamatan:id,nama');

        if ($q !== '') {
            $query->where(function ($sub) use ($q) {
                $sub->where('nama_lokasi', 'like', "%{$q}%")
                    ->orWhere('kode', 'like', "%{$q}%")
                    ->orWhere('deskripsi', 'like', "%{$q}%");
            });
        }

        if ($kecamatanId !== null) {
            $query->where('kecamatan_id', $kecamatanId);
        }

        if ($tanggal !== '') {
            $query->whereDate('created_at', $tanggal);
        }

        if ($selectedId !== null) {
            $query->orderByRaw('CASE WHEN id = ? THEN 0 ELSE 1 END', [$selectedId]);
        }

        $urut === 'terlama' ? $query->oldest('created_at') : $query->latest('created_at');

        $paginator = $query->paginate(6)->withQueryString();

        $paginator->through(fn (Genangan $item) => $this->transformItem($item));

        $selectedItem = null;
        $selectedReportState = null;
        if ($selectedId !== null) {
            $found = Genangan::query()
                ->where('id', $selectedId)
                ->with('kecamatan:id,nama')
                ->first();

            if ($found?->status === 'menunggu') {
                $selectedItem = $this->transformItem($found);
            } elseif ($found) {
                $selectedReportState = [
                    'status' => $found->status,
                    'statusLabel' => match ($found->status) {
                        'terverifikasi' => 'Terverifikasi',
                        'selesai' => 'Selesai',
                        'ditolak' => 'Ditolak',
                        default => ucfirst(str_replace('_', ' ', $found->status)),
                    },
                ];
            } else {
                $selectedReportState = ['status' => 'tidak_ditemukan'];
            }
        } elseif ($requestedId !== '') {
            $selectedReportState = ['status' => 'tidak_ditemukan'];
        }

        return Inertia::render('Admin/Verifikasi', [
            'items' => $paginator,
            'selectedReport' => $selectedItem,
            'selectedReportState' => $selectedReportState,
            'kecamatanList' => Kecamatan::query()->orderBy('nama')->get(['id', 'nama']),
            'pendingTotal' => Genangan::query()->where('status', 'menunggu')->count(),
            'filters' => [
                'q' => $q,
                'kecamatan' => $kecamatanId ? (string) $kecamatanId : '',
                'urut' => $urut,
                'tanggal' => $tanggal,
                'laporan' => $selectedItem ? $selectedItem['id'] : null,
            ],
        ]);
    }

    public function approve(Request $request, Genangan $genangan): RedirectResponse
    {
        $validated = $request->validate([
            'tinggi_cm' => ['required', 'integer', 'min:0', 'max:500'],
            'prioritas' => ['required', Rule::in(['tinggi', 'sedang', 'rendah'])],
            'catatan_admin' => ['nullable', 'string', 'max:200'],
        ], [
            'tinggi_cm.required' => 'Tinggi genangan (cm) wajib diisi.',
            'tinggi_cm.integer' => 'Tinggi genangan harus berupa angka bulat.',
            'tinggi_cm.min' => 'Tinggi genangan minimal 0 cm.',
            'prioritas.required' => 'Prioritas wajib dipilih.',
            'prioritas.in' => 'Prioritas tidak valid.',
            'catatan_admin.max' => 'Catatan admin maksimal 200 karakter.',
        ]);

        $genangan->update([
            'tinggi_cm' => (int) $validated['tinggi_cm'],
            'prioritas' => $validated['prioritas'],
            'catatan_admin' => $validated['catatan_admin'] ?? null,
            'status' => 'terverifikasi',
            'verified_by' => $request->user()?->id,
            'verified_at' => now('Asia/Makassar'),
        ]);

        RiwayatStatus::query()->create([
            'genangan_id' => $genangan->id,
            'aktivitas' => 'Laporan disetujui dan diverifikasi',
            'status' => 'diverifikasi',
            'pelaku' => $request->user()?->name ?? 'Admin Dinas PUPR',
            'catatan' => $validated['catatan_admin'] ?? null,
        ]);

        Cache::forget('api.genangan.geojson');

        return redirect($this->redirectUrlWithoutLaporan($request))
            ->with('success', "Laporan {$genangan->kode} berhasil disetujui.");
    }

    public function reject(Request $request, Genangan $genangan): RedirectResponse
    {
        $validated = $request->validate([
            'catatan_admin' => ['nullable', 'string', 'max:200'],
        ], [
            'catatan_admin.max' => 'Catatan admin maksimal 200 karakter.',
        ]);

        $genangan->update([
            'catatan_admin' => $validated['catatan_admin'] ?? null,
            'status' => 'ditolak',
            'verified_by' => $request->user()?->id,
            'verified_at' => now('Asia/Makassar'),
        ]);

        RiwayatStatus::query()->create([
            'genangan_id' => $genangan->id,
            'aktivitas' => 'Laporan ditolak',
            'status' => 'ditolak',
            'pelaku' => $request->user()?->name ?? 'Admin Dinas PUPR',
            'catatan' => $validated['catatan_admin'] ?? null,
        ]);

        Cache::forget('api.genangan.geojson');

        return redirect($this->redirectUrlWithoutLaporan($request))
            ->with('success', "Laporan {$genangan->kode} telah ditolak.");
    }

    private function redirectUrlWithoutLaporan(Request $request): string
    {
        $query = collect($request->only(['q', 'kecamatan', 'urut', 'tanggal', 'page']))
            ->filter(fn ($v) => $v !== null && $v !== '')
            ->all();

        $qs = http_build_query($query);

        return '/admin/verifikasi' . ($qs ? "?{$qs}" : '');
    }

    private function transformItem(Genangan $item): array
    {
        $waktu = ($item->waktu_laporan ?? $item->created_at ?? $item->updated_at)
            ?->copy()
            ->timezone('Asia/Makassar')
            ->locale('id');

        $rawPaths = $item->foto_paths ?? ($item->foto_path ? [$item->foto_path] : []);
        $fotoUrls = collect($rawPaths)
            ->map(fn (string $p) => Genangan::resolveFotoUrl($p))
            ->filter()
            ->values()
            ->all();

        return [
            'id' => $item->id,
            'kode' => $item->kode,
            'nama_lokasi' => $item->nama_lokasi,
            'kecamatan' => $item->kecamatan?->nama,
            'kecamatan_id' => $item->kecamatan_id,
            'lat' => (float) $item->lat,
            'lng' => (float) $item->lng,
            'tinggi_cm' => $item->tinggi_cm,
            'tingkat' => $item->tingkat,
            'prioritas' => $item->prioritas,
            'foto_url' => $fotoUrls[0] ?? null,
            'foto_urls' => $fotoUrls,
            'deskripsi' => $item->deskripsi,
            'catatan_admin' => $item->catatan_admin,
            'sumber' => $item->sumber,
            'pelapor' => $item->nama_pelapor ?: ($item->sumber === 'warga' ? 'Warga' : 'Admin Dinas PUPR'),
            'waktu_lengkap' => $waktu
                ? $waktu->translatedFormat('d F Y') . ' · ' . $waktu->format('H.i') . ' WITA'
                : '-',
        ];
    }
}
