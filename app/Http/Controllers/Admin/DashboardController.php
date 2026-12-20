<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Genangan;
use App\Models\RiwayatStatus;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $rentang = (string) $request->query('rentang', '7hari');
        if (! in_array($rentang, ['7hari', '30hari', '12bulan'], true)) {
            $rentang = '7hari';
        }

        $now = Carbon::now('Asia/Makassar');
        $kemarinAkhir = $now->copy()->subDay()->endOfDay();

        // 1. Empat kartu statistik
        $totalLaporan = Genangan::query()->count();
        $totalMingguLalu = Genangan::query()
            ->where('created_at', '<', $now->copy()->startOfWeek())
            ->count();

        $menunggu = Genangan::query()->where('status', 'menunggu')->count();
        $menungguKemarin = Genangan::query()
            ->where('status', 'menunggu')
            ->where('created_at', '<=', $kemarinAkhir)
            ->count();

        $tindakLanjut = Genangan::query()->where('status', 'terverifikasi')->count();
        $tindakLanjutKemarin = Genangan::query()
            ->where('status', 'terverifikasi')
            ->where('created_at', '<=', $kemarinAkhir)
            ->count();

        $selesai = Genangan::query()->where('status', 'selesai')->count();
        $selesaiBulanLalu = Genangan::query()
            ->where('status', 'selesai')
            ->where('updated_at', '<', $now->copy()->startOfMonth())
            ->count();

        $stats = [
            'total' => [
                'value' => $totalLaporan,
                'percentage' => $this->formatPerubahan($totalLaporan, $totalMingguLalu),
            ],
            'menunggu' => [
                'value' => $menunggu,
                'percentage' => $this->formatPerubahan($menunggu, $menungguKemarin),
            ],
            'tindakLanjut' => [
                'value' => $tindakLanjut,
                'percentage' => $this->formatPerubahan($tindakLanjut, $tindakLanjutKemarin),
            ],
            'selesai' => [
                'value' => $selesai,
                'percentage' => $this->formatPerubahan($selesai, $selesaiBulanLalu),
            ],
        ];

        // 2. Data grafik (masuk = biru, selesai = hijau)
        $chartData = $this->buildChartSeries($rentang, $now);

        // 3. Prioritas Hari Ini (3 laporan tertinggi)
        $prioritasItems = Genangan::query()
            ->with('kecamatan:id,nama')
            ->where('status', '!=', 'selesai')
            ->orderByDesc('tinggi_cm')
            ->latest('updated_at')
            ->take(3)
            ->get()
            ->map(function (Genangan $item) {
                $prioritas = match ($item->tingkat) {
                    'berat' => 'tinggi',
                    'sedang' => 'sedang',
                    default => 'rendah',
                };

                return [
                    'id' => $item->id,
                    'nama_lokasi' => $item->nama_lokasi,
                    'kecamatan' => $item->kecamatan?->nama,
                    'prioritas' => $prioritas,
                    'tingkat' => $item->tingkat,
                    'foto_url' => $item->foto_path ? Storage::url($item->foto_path) : null,
                    'waktu_relatif' => $item->waktu_relatif,
                ];
            })
            ->values();

        // 4. Aktivitas Terbaru dari riwayat_status
        $aktivitasTerbaru = RiwayatStatus::query()
            ->with('genangan:id,nama_lokasi')
            ->latest('created_at')
            ->take(5)
            ->get()
            ->map(fn (RiwayatStatus $item) => [
                'id' => $item->id,
                'aktivitas' => $item->aktivitas,
                'lokasi' => $item->genangan?->nama_lokasi ?? '—',
                'waktu' => $item->waktu_relatif,
                'status' => $item->status,
            ])
            ->values();

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'rentang' => $rentang,
            'chartData' => $chartData,
            'prioritasItems' => $prioritasItems,
            'aktivitasTerbaru' => $aktivitasTerbaru,
        ]);
    }

    private function formatPerubahan(int $sekarang, int $pembanding): string
    {
        if ($pembanding === 0) {
            return $sekarang > 0 ? '+100%' : '0%';
        }

        $diff = (int) round((($sekarang - $pembanding) / $pembanding) * 100);

        return ($diff > 0 ? '+' : '') . "{$diff}%";
    }

    private function buildChartSeries(string $rentang, Carbon $now): array
    {
        $points = [];

        if ($rentang === '12bulan') {
            for ($i = 11; $i >= 0; $i--) {
                $bulan = $now->copy()->subMonths($i);
                $start = $bulan->copy()->startOfMonth();
                $end = $bulan->copy()->endOfMonth();

                $masuk = Genangan::query()
                    ->whereBetween('created_at', [$start, $end])
                    ->count();
                $selesai = Genangan::query()
                    ->where('status', 'selesai')
                    ->whereBetween('updated_at', [$start, $end])
                    ->count();

                $points[] = [
                    'label' => $bulan->copy()->locale('id')->translatedFormat('M'),
                    'tooltipDate' => $bulan->copy()->locale('id')->translatedFormat('F Y'),
                    'masuk' => $masuk,
                    'selesai' => $selesai,
                ];
            }

            return $points;
        }

        $days = $rentang === '30hari' ? 30 : 7;

        for ($i = $days - 1; $i >= 0; $i--) {
            $hari = $now->copy()->subDays($i);
            $start = $hari->copy()->startOfDay();
            $end = $hari->copy()->endOfDay();

            $masuk = Genangan::query()
                ->whereBetween('created_at', [$start, $end])
                ->count();
            $selesai = Genangan::query()
                ->where('status', 'selesai')
                ->whereBetween('updated_at', [$start, $end])
                ->count();

            $points[] = [
                'label' => $days === 7
                    ? $hari->copy()->locale('id')->translatedFormat('D')
                    : $hari->format('d/m'),
                'tooltipDate' => $hari->copy()->locale('id')->translatedFormat('d M Y'),
                'masuk' => $masuk,
                'selesai' => $selesai,
            ];
        }

        return $points;
    }
}

