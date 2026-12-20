import { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpRight,
    CheckCircle2,
    FileText,
    Hourglass,
    Image as ImageIcon,
    RefreshCw,
} from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import KartuStatistikAdmin from '@/Components/Admin/KartuStatistikAdmin';
import BadgePrioritas from '@/Components/Admin/BadgePrioritas';
import BadgeStatus from '@/Components/Admin/BadgeStatus';

const CHART_TABS = [
    { key: '7hari', label: '7 Hari' },
    { key: '30hari', label: '30 Hari' },
    { key: '12bulan', label: '12 Bulan' },
];

const PRIORITAS_TINT = {
    tinggi: 'bg-surface border-border hover:border-stat-rose/35 hover:bg-surface-soft/50',
    sedang: 'bg-surface border-border hover:border-stat-amber/35 hover:bg-surface-soft/50',
    rendah: 'bg-surface border-border hover:border-stat-emerald/35 hover:bg-surface-soft/50',
};

function buildSmoothPath(points) {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i += 1) {
        const p0 = points[i];
        const p1 = points[i + 1];
        const cx = (p0.x + p1.x) / 2;
        d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
}

export default function Dashboard({
    stats = {
        total: { value: 0, percentage: '0%' },
        menunggu: { value: 0, percentage: '0%' },
        tindakLanjut: { value: 0, percentage: '0%' },
        selesai: { value: 0, percentage: '0%' },
    },
    rentang = '7hari',
    chartData = [],
    prioritasItems = [],
    aktivitasTerbaru = [],
}) {
    const [selectedIndex, setSelectedIndex] = useState(
        chartData.length > 0 ? chartData.length - 1 : 0
    );

    const chartTitle =
        rentang === '30hari'
            ? 'Laporan 30 Hari Terakhir'
            : rentang === '12bulan'
              ? 'Laporan 12 Bulan Terakhir'
              : 'Laporan 7 Hari Terakhir';

    const { width, height, padX, padY, maxVal, masukPts, selesaiPts } = useMemo(() => {
        const w = 640;
        const h = 220;
        const px = 20;
        const py = 20;
        const innerW = w - px * 2;
        const innerH = h - py * 2;

        const max = Math.max(
            4,
            ...chartData.map((d) => Math.max(d.masuk ?? 0, d.selesai ?? 0))
        );

        const count = chartData.length;
        const stepX = count > 1 ? innerW / (count - 1) : 0;

        const mPts = chartData.map((d, i) => ({
            x: px + i * stepX,
            y: py + innerH - ((d.masuk ?? 0) / max) * innerH,
        }));

        const sPts = chartData.map((d, i) => ({
            x: px + i * stepX,
            y: py + innerH - ((d.selesai ?? 0) / max) * innerH,
        }));

        return {
            width: w,
            height: h,
            padX: px,
            padY: py,
            maxVal: max,
            masukPts: mPts,
            selesaiPts: sPts,
        };
    }, [chartData]);

    const masukLine = buildSmoothPath(masukPts);
    const selesaiLine = buildSmoothPath(selesaiPts);
    const masukArea =
        masukPts.length > 0
            ? `${masukLine} L ${masukPts[masukPts.length - 1].x} ${height - padY} L ${masukPts[0].x} ${height - padY} Z`
            : '';
    const selesaiArea =
        selesaiPts.length > 0
            ? `${selesaiLine} L ${selesaiPts[selesaiPts.length - 1].x} ${height - padY} L ${selesaiPts[0].x} ${height - padY} Z`
            : '';

    const activeIdx = Math.min(selectedIndex, Math.max(0, chartData.length - 1));
    const activePoint = chartData[activeIdx] ?? null;
    const activeMasukCoord = masukPts[activeIdx] ?? null;

    const handleTabChange = (nextRentang) => {
        router.get(
            '/admin',
            nextRentang === '7hari' ? {} : { rentang: nextRentang },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    return (
        <AdminLayout activeMenu="dashboard">
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6">
                {/* 1. Judul Dashboard (tanpa deskripsi) */}
                <h1 className="text-[32px] font-bold tracking-tight text-text">Dashboard</h1>

                {/* 2. Empat kartu statistik */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <KartuStatistikAdmin
                        title="Total Laporan"
                        subtitle="Perbandingan mingguan"
                        value={stats.total.value}
                        percentage={stats.total.percentage}
                        variant="blue"
                        icon={FileText}
                    />
                    <KartuStatistikAdmin
                        title="Menunggu Verifikasi"
                        subtitle="Status saat ini"
                        value={stats.menunggu.value}
                        percentage={stats.menunggu.percentage}
                        variant="yellow"
                        icon={Hourglass}
                    />
                    <KartuStatistikAdmin
                        title="Dalam Tindak Lanjut"
                        subtitle="Status saat ini"
                        value={stats.tindakLanjut.value}
                        percentage={stats.tindakLanjut.percentage}
                        variant="blue"
                        icon={RefreshCw}
                    />
                    <KartuStatistikAdmin
                        title="Selesai"
                        subtitle="Perbandingan bulanan"
                        value={stats.selesai.value}
                        percentage={stats.selesai.percentage}
                        variant="green"
                        icon={CheckCircle2}
                    />
                </div>

                {/* 3 & 4. Grafik + Prioritas Hari Ini */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                    {/* Kartu Grafik */}
                    <section className="flex flex-col justify-between rounded-card-lg border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] xl:col-span-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-base font-semibold text-text">{chartTitle}</h2>

                            <div className="inline-flex rounded-control bg-surface-soft p-1">
                                {CHART_TABS.map((tab) => {
                                    const active = rentang === tab.key;
                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => handleTabChange(tab.key)}
                                            className={`cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                                                active
                                                    ? 'bg-surface text-primary shadow-card'
                                                    : 'text-text-muted hover:text-text'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="relative mt-6">
                            {activePoint && activeMasukCoord && (
                                <div className="mb-3 flex justify-end">
                                    <div className="rounded-control border border-border bg-surface px-3 py-2 shadow-card">
                                        <p className="text-[11px] font-medium text-text-muted">
                                            {activePoint.tooltipDate}
                                        </p>
                                        <p className="text-xs font-bold text-text">
                                            {activePoint.masuk} Laporan
                                        </p>
                                    </div>
                                </div>
                            )}

                            <svg
                                viewBox={`0 0 ${width} ${height}`}
                                className="h-[220px] w-full overflow-visible"
                                role="img"
                                aria-label={chartTitle}
                            >
                                <defs>
                                    <linearGradient id="gmBlueArea" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
                                        <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                                    </linearGradient>
                                    <linearGradient id="gmGreenArea" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="var(--ringan)" stopOpacity="0.2" />
                                        <stop offset="100%" stopColor="var(--ringan)" stopOpacity="0.0" />
                                    </linearGradient>
                                </defs>

                                {/* Garis bantu horizontal */}
                                {[0.25, 0.5, 0.75, 1].map((ratio) => {
                                    const y = padY + (height - padY * 2) * ratio;
                                    return (
                                        <line
                                            key={ratio}
                                            x1={padX}
                                            y1={y}
                                            x2={width - padX}
                                            y2={y}
                                            stroke="var(--border)"
                                            strokeDasharray="4 4"
                                        />
                                    );
                                })}

                                {/* Area & Garis Selesai (hijau) */}
                                {selesaiArea && <path d={selesaiArea} fill="url(#gmGreenArea)" />}
                                {selesaiLine && (
                                    <path
                                        d={selesaiLine}
                                        fill="none"
                                        stroke="var(--ringan)"
                                        strokeWidth="2.5"
                                    />
                                )}

                                {/* Area & Garis Masuk (biru) */}
                                {masukArea && <path d={masukArea} fill="url(#gmBlueArea)" />}
                                {masukLine && (
                                    <path
                                        d={masukLine}
                                        fill="none"
                                        stroke="var(--primary)"
                                        strokeWidth="2.5"
                                    />
                                )}

                                {/* Titik interaktif */}
                                {masukPts.map((pt, idx) => {
                                    const isSelected = idx === activeIdx;
                                    return (
                                        <g key={idx}>
                                            <circle
                                                cx={pt.x}
                                                cy={pt.y}
                                                r={isSelected ? 5.5 : 3.5}
                                                fill={isSelected ? 'var(--primary)' : 'var(--surface)'}
                                                stroke="var(--primary)"
                                                strokeWidth="2"
                                                className="cursor-pointer"
                                                onMouseEnter={() => setSelectedIndex(idx)}
                                                onClick={() => setSelectedIndex(idx)}
                                            />
                                        </g>
                                    );
                                })}
                            </svg>

                            {/* Label sumbu bawah */}
                            <div className="mt-2 flex items-center justify-between px-2 text-[11px] font-medium text-text-muted">
                                {chartData.map((d, idx) => {
                                    const showLabel =
                                        chartData.length <= 12 ||
                                        idx % 5 === 0 ||
                                        idx === chartData.length - 1;
                                    return (
                                        <button
                                            key={`${d.label}-${idx}`}
                                            type="button"
                                            onClick={() => setSelectedIndex(idx)}
                                            className={`cursor-pointer ${
                                                idx === activeIdx
                                                    ? 'font-bold text-primary'
                                                    : 'text-text-muted'
                                            }`}
                                        >
                                            {showLabel ? d.label : ''}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* Kartu Prioritas Hari Ini */}
                    <section className="flex flex-col gap-4 rounded-card-lg border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] xl:col-span-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold text-text">
                                Prioritas Hari Ini
                            </h2>
                            <Link
                                href="/admin/verifikasi"
                                title="Lihat semua laporan"
                                aria-label="Lihat semua laporan"
                                className="inline-flex size-8 items-center justify-center rounded-control border border-border/80 bg-surface-soft text-text-muted transition-[transform,border-color,background-color,color] duration-150 ease-out hover:border-primary/30 hover:bg-primary-tint hover:text-primary active:scale-[0.95]"
                            >
                                <ArrowUpRight className="size-4" />
                            </Link>
                        </div>

                        <div className="flex flex-1 flex-col gap-3">
                            {prioritasItems.map((item) => {
                                const tintClass =
                                    PRIORITAS_TINT[item.prioritas] ??
                                    'bg-surface-soft border-border';

                                return (
                                    <Link
                                        key={item.id}
                                        href={`/admin/verifikasi?q=${encodeURIComponent(item.nama_lokasi)}`}
                                        className={`flex items-center gap-3 rounded-card border p-3 transition-colors duration-150 ${tintClass}`}
                                    >
                                        {item.foto_url ? (
                                            <img
                                                src={item.foto_url}
                                                alt={item.nama_lokasi}
                                                className="size-12 shrink-0 rounded-control object-cover"
                                            />
                                        ) : (
                                            <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-surface text-text-placeholder">
                                                <ImageIcon className="size-5" />
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-text">
                                                {item.nama_lokasi}
                                            </p>
                                            <p className="truncate text-xs text-text-muted">
                                                {item.kecamatan}
                                            </p>
                                            <div className="mt-1.5 flex items-center justify-between gap-2">
                                                <BadgePrioritas prioritas={item.prioritas} />
                                                <span className="text-[11px] text-text-muted">
                                                    {item.waktu_relatif}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}

                            {prioritasItems.length === 0 && (
                                <p className="py-8 text-center text-sm text-text-muted">
                                    Belum ada laporan prioritas hari ini.
                                </p>
                            )}
                        </div>
                    </section>
                </div>

                {/* 5. Kartu Aktivitas Terbaru */}
                <section className="overflow-hidden rounded-card-lg border border-border bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                    <div className="flex items-center justify-between border-b border-border px-6 py-4">
                        <h2 className="text-base font-semibold text-text">Aktivitas Terbaru</h2>
                        <Link
                            href="/admin/verifikasi"
                            className="text-sm font-semibold text-primary hover:underline"
                        >
                            Lihat Semua
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                            <thead>
                                <tr className="border-b border-border bg-surface-soft text-xs font-semibold text-text-muted">
                                    <th className="px-6 py-3.5">Aktivitas</th>
                                    <th className="px-4 py-3.5">Lokasi</th>
                                    <th className="px-4 py-3.5">Waktu</th>
                                    <th className="px-6 py-3.5 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {aktivitasTerbaru.map((row) => (
                                    <tr key={row.id} className="hover:bg-surface-soft/50">
                                        <td className="px-6 py-3.5 font-medium text-text">
                                            {row.aktivitas}
                                        </td>
                                        <td className="px-4 py-3.5 text-text-muted">
                                            {row.lokasi}
                                        </td>
                                        <td className="px-4 py-3.5 text-xs text-text-muted">
                                            {row.waktu}
                                        </td>
                                        <td className="px-6 py-3.5 text-right">
                                            <BadgeStatus status={row.status} />
                                        </td>
                                    </tr>
                                ))}

                                {aktivitasTerbaru.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-6 py-10 text-center text-sm text-text-muted"
                                        >
                                            Belum ada aktivitas terbaru.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
