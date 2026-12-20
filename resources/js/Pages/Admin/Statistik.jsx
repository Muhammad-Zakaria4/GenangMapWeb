import { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import {
    CheckCircle2,
    ChevronDown,
    FileText,
    Hourglass,
    MoreHorizontal,
    RefreshCw,
} from 'lucide-react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    LabelList,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AdminLayout from '@/Layouts/AdminLayout';
import KartuStatistikAdmin from '@/Components/Admin/KartuStatistikAdmin';

const DISTRIBUSI_META = {
    ringan: {
        color: 'var(--ringan)',
        dotClass: 'bg-ringan',
        tintClass: 'bg-ringan-tint/60 border-ringan/25',
        textClass: 'text-ringan-text',
    },
    sedang: {
        color: 'var(--sedang)',
        dotClass: 'bg-sedang',
        tintClass: 'bg-sedang-tint/60 border-sedang/30',
        textClass: 'text-sedang-text',
    },
    berat: {
        color: 'var(--berat)',
        dotClass: 'bg-berat',
        tintClass: 'bg-berat-tint/60 border-berat/25',
        textClass: 'text-berat-text',
    },
};

function TooltipLaporan({ active, payload }) {
    if (!active || !payload || payload.length === 0) return null;
    const row = payload[0]?.payload;

    return (
        <div className="rounded-control border border-border bg-surface px-3.5 py-2.5 shadow-popup">
            <p className="text-xs font-semibold text-text">
                {row?.hariLengkap}
                {row?.tanggal ? ` · ${row.tanggal}` : ''}
            </p>
            <div className="mt-1.5 flex flex-col gap-1">
                {payload.map((entry) => (
                    <div
                        key={entry.dataKey}
                        className="flex items-center justify-between gap-4 text-xs"
                    >
                        <span className="flex items-center gap-1.5 text-text-muted">
                            <span
                                className="size-2 rounded-full"
                                style={{ backgroundColor: entry.color }}
                            />
                            {entry.name}
                        </span>
                        <span className="font-bold text-text">{entry.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function TooltipTinggi({ active, payload }) {
    if (!active || !payload || payload.length === 0) return null;
    const row = payload[0]?.payload;

    return (
        <div className="rounded-control border border-border bg-surface px-3.5 py-2.5 shadow-popup">
            <p className="text-xs font-semibold text-text">{row?.hariLengkap}</p>
            <div className="mt-1.5 flex flex-col gap-1">
                {payload.map((entry) => (
                    <div
                        key={entry.dataKey}
                        className="flex items-center justify-between gap-4 text-xs"
                    >
                        <span className="flex items-center gap-1.5 text-text-muted">
                            <span
                                className="size-2 rounded-full"
                                style={{ backgroundColor: entry.stroke }}
                            />
                            {entry.name}
                        </span>
                        <span className="font-bold text-text">{entry.value} cm</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function TooltipKecamatan({ active, payload }) {
    if (!active || !payload || payload.length === 0) return null;
    const row = payload[0]?.payload;

    return (
        <div className="rounded-control border border-border bg-surface px-3.5 py-2 shadow-popup">
            <p className="text-xs font-semibold text-text">{row?.namaLengkap}</p>
            <p className="mt-0.5 text-xs font-bold text-primary">{row?.total} Laporan</p>
        </div>
    );
}

function TooltipDistribusi({ active, payload }) {
    if (!active || !payload || payload.length === 0) return null;
    const row = payload[0]?.payload;

    return (
        <div className="rounded-control border border-border bg-surface px-3.5 py-2 shadow-popup">
            <p className="text-xs font-semibold text-text">Genangan {row?.name}</p>
            <p className="mt-0.5 text-xs text-text-muted">
                <span className="font-bold text-text">{row?.value}</span> titik ({row?.percentage}%)
            </p>
        </div>
    );
}

export default function Statistik({
    stats = {
        total: { value: 0, percentage: '0%' },
        menunggu: { value: 0, percentage: '0%' },
        tindakLanjut: { value: 0, percentage: '0%' },
        selesai: { value: 0, percentage: '0%' },
    },
    laporanPerHari = [],
    trenTinggi = {
        series: [],
        rataMingguIni: 0,
        rataMingguLalu: 0,
    },
    perKecamatan = [],
    distribusi = {
        periode: 'bulan-ini',
        labelPeriode: 'Bulan ini',
        total: 0,
        items: [],
    },
}) {
    const [periode, setPeriode] = useState(distribusi.periode || 'bulan-ini');

    const maxLaporan = useMemo(() => {
        const highest = Math.max(
            0,
            ...laporanPerHari.map((d) => Math.max(d.masuk ?? 0, d.selesai ?? 0))
        );
        return highest > 50 ? Math.ceil(highest / 10) * 10 : 50;
    }, [laporanPerHari]);

    const maxTinggi = useMemo(() => {
        const highest = Math.max(
            0,
            ...trenTinggi.series.map((d) => Math.max(d.mingguIni ?? 0, d.mingguLalu ?? 0))
        );
        return highest > 50 ? Math.ceil(highest / 10) * 10 : 50;
    }, [trenTinggi.series]);

    const maxKecamatan = useMemo(() => {
        const highest = Math.max(10, ...perKecamatan.map((d) => d.total ?? 0));
        return Math.ceil(highest * 1.15);
    }, [perKecamatan]);

    const pieData = useMemo(
        () =>
            (distribusi.items || []).map((item) => ({
                ...item,
                color: DISTRIBUSI_META[item.key]?.color ?? 'var(--text-muted)',
            })),
        [distribusi.items]
    );

    const hasPieData = distribusi.total > 0;

    return (
        <AdminLayout activeMenu="statistik" searchPlaceholder="Cari">
            <Head title="Statistik" />

            <div className="flex flex-col gap-6">
                {/* 1. Judul Statistik */}
                <h1 className="text-[32px] font-bold tracking-tight text-text">Statistik</h1>

                {/* Empat kartu statistik (sama dengan Dashboard) */}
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

                {/* 2. Baris grafik atas */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                    {/* Jumlah Laporan (7 Hari Terakhir) */}
                    <section className="flex flex-col rounded-card-lg border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] xl:col-span-6">
                        <h2 className="text-base font-semibold text-text">
                            Jumlah Laporan (7 Hari Terakhir)
                        </h2>

                        <div className="mt-5 h-[260px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={laporanPerHari}
                                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                                    barGap={4}
                                    barCategoryGap="24%"
                                >
                                    <CartesianGrid
                                        vertical={false}
                                        stroke="var(--border)"
                                        strokeDasharray="4 4"
                                    />
                                    <XAxis
                                        dataKey="hariLengkap"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                                        dy={6}
                                    />
                                    <YAxis
                                        domain={[0, maxLaporan]}
                                        ticks={
                                            maxLaporan === 50
                                                ? [0, 10, 20, 30, 40, 50]
                                                : undefined
                                        }
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'var(--surface-soft)', opacity: 0.7 }}
                                        content={<TooltipLaporan />}
                                    />
                                    <Bar
                                        dataKey="masuk"
                                        name="Laporan Masuk"
                                        fill="var(--primary)"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={10}
                                    />
                                    <Bar
                                        dataKey="selesai"
                                        name="Laporan Selesai"
                                        fill="var(--ringan)"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={10}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Legenda di bawah */}
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-text-muted">
                            <span className="inline-flex items-center gap-2">
                                <span className="size-2.5 rounded-full bg-primary" />
                                Laporan Masuk
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <span className="size-2.5 rounded-full bg-ringan" />
                                Laporan Selesai
                            </span>
                        </div>
                    </section>

                    {/* Tren Rata-Rata Tinggi Genangan */}
                    <section className="flex flex-col rounded-card-lg border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] xl:col-span-6">
                        <h2 className="text-base font-semibold text-text">
                            Tren Rata-Rata Tinggi Genangan
                        </h2>

                        <div className="mt-5 h-[260px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={trenTinggi.series}
                                    margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
                                >
                                    <defs>
                                        <linearGradient id="gmTrenBlue" x1="0" y1="0" x2="0" y2="1">
                                            <stop
                                                offset="0%"
                                                stopColor="var(--primary)"
                                                stopOpacity={0.22}
                                            />
                                            <stop
                                                offset="100%"
                                                stopColor="var(--primary)"
                                                stopOpacity={0.0}
                                            />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid
                                        vertical={false}
                                        stroke="var(--border)"
                                        strokeDasharray="4 4"
                                    />
                                    <XAxis
                                        dataKey="hariLengkap"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={false}
                                        height={8}
                                    />
                                    <YAxis
                                        domain={[0, maxTinggi]}
                                        ticks={
                                            maxTinggi === 50
                                                ? [0, 10, 20, 30, 40, 50]
                                                : undefined
                                        }
                                        tickFormatter={(v) => `${v} CM`}
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                                        width={54}
                                    />
                                    <Tooltip content={<TooltipTinggi />} />
                                    <Area
                                        type="monotone"
                                        dataKey="mingguLalu"
                                        name="Minggu Lalu"
                                        stroke="var(--text-muted)"
                                        strokeWidth={2}
                                        fill="none"
                                        dot={{
                                            r: 3.5,
                                            fill: 'var(--text-muted)',
                                            stroke: 'var(--surface)',
                                            strokeWidth: 1.5,
                                        }}
                                        activeDot={{
                                            r: 5,
                                            fill: 'var(--text-muted)',
                                            stroke: 'var(--surface)',
                                            strokeWidth: 2,
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="mingguIni"
                                        name="Minggu Ini"
                                        stroke="var(--primary)"
                                        strokeWidth={2.5}
                                        fill="url(#gmTrenBlue)"
                                        dot={{
                                            r: 3.5,
                                            fill: 'var(--primary)',
                                            stroke: 'var(--surface)',
                                            strokeWidth: 1.5,
                                        }}
                                        activeDot={{
                                            r: 5,
                                            fill: 'var(--primary)',
                                            stroke: 'var(--surface)',
                                            strokeWidth: 2,
                                        }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Legenda dengan garis pemisah vertikal & nilai rata-rata */}
                        <div className="mt-4 flex items-center justify-center gap-8 text-xs">
                            <div className="flex flex-col items-center gap-1">
                                <span className="inline-flex items-center gap-2 text-text-muted">
                                    <span className="inline-flex items-center">
                                        <span className="h-0.5 w-2 bg-primary" />
                                        <span className="size-2 rounded-full bg-primary" />
                                        <span className="h-0.5 w-2 bg-primary" />
                                    </span>
                                    Minggu Ini
                                </span>
                                <span className="text-sm font-bold text-text">
                                    {trenTinggi.rataMingguIni} CM
                                </span>
                            </div>

                            <div className="h-8 w-px bg-border" />

                            <div className="flex flex-col items-center gap-1">
                                <span className="inline-flex items-center gap-2 text-text-muted">
                                    <span className="inline-flex items-center">
                                        <span className="h-0.5 w-2 bg-text-muted" />
                                        <span className="size-2 rounded-full bg-text-muted" />
                                        <span className="h-0.5 w-2 bg-text-muted" />
                                    </span>
                                    Minggu Lalu
                                </span>
                                <span className="text-sm font-bold text-text">
                                    {trenTinggi.rataMingguLalu} CM
                                </span>
                            </div>
                        </div>
                    </section>
                </div>

                {/* 3. Baris bawah */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                    {/* Jumlah Laporan Per Kecamatan */}
                    <section className="flex flex-col rounded-card-lg border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] xl:col-span-7">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold text-text">
                                Jumlah Laporan Per Kecamatan
                            </h2>
                            <button
                                type="button"
                                aria-label="Opsi lainnya"
                                title="Opsi lainnya"
                                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-control bg-surface-soft text-text-muted transition-colors hover:text-text"
                            >
                                <MoreHorizontal className="size-4" />
                            </button>
                        </div>

                        <div className="mt-5 h-[260px] w-full">
                            {perKecamatan.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={perKecamatan}
                                        layout="vertical"
                                        margin={{ top: 8, right: 44, left: 4, bottom: 8 }}
                                    >
                                        <XAxis type="number" domain={[0, maxKecamatan]} hide />
                                        <YAxis
                                            type="category"
                                            dataKey="namaLengkap"
                                            width={142}
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{
                                                fill: 'var(--text)',
                                                fontSize: 13,
                                                fontWeight: 600,
                                            }}
                                        />
                                        <Tooltip
                                            cursor={{ fill: 'var(--surface-soft)', opacity: 0.5 }}
                                            content={<TooltipKecamatan />}
                                        />
                                        <Bar
                                            dataKey="total"
                                            fill="var(--primary)"
                                            radius={[999, 999, 999, 999]}
                                            barSize={8}
                                        >
                                            <LabelList
                                                dataKey="total"
                                                position="right"
                                                offset={12}
                                                style={{
                                                    fill: 'var(--text)',
                                                    fontSize: 13,
                                                    fontWeight: 600,
                                                }}
                                            />
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full items-center justify-center text-sm text-text-muted">
                                    Belum ada data laporan per kecamatan.
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Distribusi Tingkat Genangan */}
                    <section className="flex flex-col rounded-card-lg border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] xl:col-span-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-base font-semibold text-text">
                                Distribusi Tingkat Genangan
                            </h2>

                            <div className="relative">
                                <select
                                    aria-label="Pilih periode bulan"
                                    value={periode}
                                    onChange={(e) => setPeriode(e.target.value)}
                                    className="cursor-pointer appearance-none bg-transparent py-1 pl-2 pr-5 text-xs font-semibold text-primary focus:outline-none"
                                >
                                    {/* TODO: tambahkan opsi periode bulan lain jika sudah ditentukan */}
                                    <option value="bulan-ini">Bulan</option>
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-0 top-1/2 size-3.5 -translate-y-1/2 text-primary" />
                            </div>
                        </div>

                        <div className="mt-4 flex flex-1 flex-col items-center justify-between gap-4">
                            <div className="relative h-[180px] w-full">
                                {hasPieData ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={76}
                                                startAngle={90}
                                                endAngle={-270}
                                                stroke="none"
                                            >
                                                {pieData.map((entry) => (
                                                    <Cell key={entry.key} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<TooltipDistribusi />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="flex h-full items-center justify-center rounded-full border border-dashed border-border text-sm text-text-muted">
                                        Belum ada data bulan ini
                                    </div>
                                )}
                            </div>

                            {/* Satu kartu putih memanjang untuk persentase */}
                            <div className="grid w-full grid-cols-3 rounded-card border border-border/60 bg-surface px-4 py-3.5 shadow-card">
                                {(distribusi.items || []).map((item) => {
                                    const meta = DISTRIBUSI_META[item.key] ?? {
                                        dotClass: 'bg-text-muted',
                                    };
                                    return (
                                        <div
                                            key={item.key}
                                            className="flex flex-col items-center text-center"
                                        >
                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted">
                                                <span
                                                    className={`size-2 rounded-full ${meta.dotClass}`}
                                                />
                                                {item.name}
                                            </span>
                                            <span className="mt-0.5 text-lg font-bold text-text">
                                                {item.percentage}%
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </AdminLayout>
    );
}
