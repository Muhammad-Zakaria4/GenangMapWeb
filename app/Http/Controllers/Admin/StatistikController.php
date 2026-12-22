<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Genangan;
use App\Models\Kecamatan;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StatistikController extends Controller
{
    public function index(Request $request): Response
    {
        $now = Carbon::now('Asia/Makassar');
        $kemarinAkhir = $now->copy()->subDay()->endOfDay();

        // 1. Empat kartu statistik (sama dengan Dashboard)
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

        // 2. Jumlah Laporan (7 Hari Terakhir) - Senin sampai Minggu (minggu berjalan)
        $startOfThisWeek = $now->copy()->startOfWeek(Carbon::MONDAY);
        $startOfLastWeek = $startOfThisWeek->copy()->subWeek();
        $namaHari = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
        $namaHariLengkap = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

        $laporanPerHari = [];
        $trenTinggi = [];
        $rataMingguIniValues = [];
        $rataMingguLaluValues = [];

        for ($i = 0; $i < 7; $i++) {
            $hariIni = $startOfThisWeek->copy()->addDays($i);
            $hariIniStart = $hariIni->copy()->startOfDay();
            $hariIniEnd = $hariIni->copy()->endOfDay();

            $hariLalu = $startOfLastWeek->copy()->addDays($i);
            $hariLaluStart = $hariLalu->copy()->startOfDay();
            $hariLaluEnd = $hariLalu->copy()->endOfDay();

            $masuk = Genangan::query()
                ->whereBetween('created_at', [$hariIniStart, $hariIniEnd])
                ->count();

            $selesaiHari = Genangan::query()
                ->where('status', 'selesai')
                ->whereBetween('updated_at', [$hariIniStart, $hariIniEnd])
                ->count();

            $laporanPerHari[] = [
                'hari' => $namaHari[$i],
                'hariLengkap' => $namaHariLengkap[$i],
                'tanggal' => $hariIni->copy()->locale('id')->translatedFormat('d M Y'),
                'masuk' => $masuk,
                'selesai' => $selesaiHari,
            ];

            $avgIni = Genangan::query()
                ->whereNotNull('tinggi_cm')
                ->whereBetween('created_at', [$hariIniStart, $hariIniEnd])
                ->avg('tinggi_cm');

            $avgLalu = Genangan::query()
                ->whereNotNull('tinggi_cm')
                ->whereBetween('created_at', [$hariLaluStart, $hariLaluEnd])
                ->avg('tinggi_cm');

            $valIni = $avgIni !== null ? round((float) $avgIni, 1) : 0;
            $valLalu = $avgLalu !== null ? round((float) $avgLalu, 1) : 0;

            if ($avgIni !== null) {
                $rataMingguIniValues[] = (float) $avgIni;
            }
            if ($avgLalu !== null) {
                $rataMingguLaluValues[] = (float) $avgLalu;
            }

            $trenTinggi[] = [
                'hari' => $namaHari[$i],
                'hariLengkap' => $namaHariLengkap[$i],
                'mingguIni' => $valIni,
                'mingguLalu' => $valLalu,
            ];
        }

        $rataMingguIni = count($rataMingguIniValues) > 0
            ? (int) round(array_sum($rataMingguIniValues) / count($rataMingguIniValues))
            : 0;
        $rataMingguLalu = count($rataMingguLaluValues) > 0
            ? (int) round(array_sum($rataMingguLaluValues) / count($rataMingguLaluValues))
            : 0;

        // 3. Jumlah Laporan Per Kecamatan (urut dari terbanyak)
        $perKecamatan = Kecamatan::query()
            ->withCount('genangan')
            ->orderByDesc('genangan_count')
            ->orderBy('nama')
            ->get()
            ->map(fn (Kecamatan $kec) => [
                'nama' => str_replace('Banjarmasin ', '', $kec->nama),
                'namaLengkap' => $kec->nama,
                'total' => (int) $kec->genangan_count,
            ])
            ->values();

        // 4. Distribusi Tingkat Genangan (periode bulan berjalan)
        $periodeBulan = (string) $request->query('periode', 'bulan-ini');
        if ($periodeBulan !== 'bulan-ini') {
            $periodeBulan = 'bulan-ini';
        }

        $startOfMonth = $now->copy()->startOfMonth();
        $endOfMonth = $now->copy()->endOfMonth();

        $distribusiRaw = Genangan::query()
            ->selectRaw('tingkat, COUNT(*) as total')
            ->whereNotNull('tingkat')
            ->whereBetween('created_at', [$startOfMonth, $endOfMonth])
            ->groupBy('tingkat')
            ->pluck('total', 'tingkat');

        $ringan = (int) ($distribusiRaw['ringan'] ?? 0);
        $sedang = (int) ($distribusiRaw['sedang'] ?? 0);
        $berat = (int) ($distribusiRaw['berat'] ?? 0);
        $totalDistribusi = $ringan + $sedang + $berat;

        $persen = fn (int $count): int => $totalDistribusi > 0
            ? (int) round(($count / $totalDistribusi) * 100)
            : 0;

        $distribusi = [
            [
                'key' => 'ringan',
                'name' => 'Ringan',
                'value' => $ringan,
                'percentage' => $persen($ringan),
            ],
            [
                'key' => 'sedang',
                'name' => 'Sedang',
                'value' => $sedang,
                'percentage' => $persen($sedang),
            ],
            [
                'key' => 'berat',
                'name' => 'Berat',
                'value' => $berat,
                'percentage' => $persen($berat),
            ],
        ];

        $labelBulanBerjalan = $now->copy()->locale('id')->translatedFormat('F Y');

        return Inertia::render('Admin/Statistik', [
            'stats' => $stats,
            'laporanPerHari' => $laporanPerHari,
            'trenTinggi' => [
                'series' => $trenTinggi,
                'rataMingguIni' => $rataMingguIni,
                'rataMingguLalu' => $rataMingguLalu,
            ],
            'perKecamatan' => $perKecamatan,
            'distribusi' => [
                'periode' => $periodeBulan,
                'labelPeriode' => $labelBulanBerjalan,
                'total' => $totalDistribusi,
                'items' => $distribusi,
            ],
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
}

