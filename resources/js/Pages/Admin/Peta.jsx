import { useEffect, useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { ArrowRight, Search, Waves } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import BilahFilter from '@/Components/Admin/BilahFilter';
import PemilihTanggal from '@/Components/Admin/PemilihTanggal';
import BadgeStatus from '@/Components/Admin/BadgeStatus';
import SeverityBadge from '@/Components/UI/SeverityBadge';
import GenangMap from '@/Components/Map/GenangMap';

const INITIAL_LIST_LIMIT = 8;

export default function AdminPeta({ kecamatanList = [] }) {
    const [allItems, setAllItems] = useState([]);
    const [kecamatanId, setKecamatanId] = useState('');
    const [status, setStatus] = useState('');
    const [tingkat, setTingkat] = useState('');
    const [tanggal, setTanggal] = useState('');
    const [mapSearch, setMapSearch] = useState('');
    const [listSearch, setListSearch] = useState('');
    const [selectedId, setSelectedId] = useState(null);
    const [showAllList, setShowAllList] = useState(false);

    useEffect(() => {
        let cancelled = false;

        fetch('/admin/api/genangan')
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (cancelled || !data?.features) {
                    return;
                }
                const mapped = data.features.map((feature) => ({
                    ...feature.properties,
                    lng: feature.geometry.coordinates[0],
                    lat: feature.geometry.coordinates[1],
                }));
                setAllItems(mapped);
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, []);

    const filteredItems = useMemo(() => {
        const q = (mapSearch || listSearch).trim().toLowerCase();

        return allItems.filter((item) => {
            if (item.status === 'menunggu') {
                return false;
            }
            if (kecamatanId && String(item.kecamatan_id) !== String(kecamatanId)) {
                return false;
            }
            if (status && item.status !== status) {
                return false;
            }
            if (tingkat && item.tingkat !== tingkat) {
                return false;
            }
            if (tanggal && item.tanggal_iso !== tanggal) {
                return false;
            }
            if (q) {
                const lokasi = String(item.nama_lokasi || '').toLowerCase();
                const kec = String(item.kecamatan || '').toLowerCase();
                const kode = String(item.kode || '').toLowerCase();
                if (!lokasi.includes(q) && !kec.includes(q) && !kode.includes(q)) {
                    return false;
                }
            }
            return true;
        });
    }, [allItems, kecamatanId, status, tingkat, tanggal, mapSearch, listSearch]);

    const visibleListItems = useMemo(
        () => (showAllList ? filteredItems : filteredItems.slice(0, INITIAL_LIST_LIMIT)),
        [filteredItems, showAllList]
    );

    const handleReset = () => {
        setKecamatanId('');
        setStatus('');
        setTingkat('');
        setTanggal('');
        setMapSearch('');
        setListSearch('');
        setSelectedId(null);
        setShowAllList(false);
    };

    return (
        <AdminLayout activeMenu="peta" showSearch={false}>
            <Head title="Peta Genangan" />

            <div className="flex flex-col gap-5">
                {/* 1. Judul & deskripsi */}
                <div>
                    <h1 className="text-[32px] font-bold tracking-tight text-text">
                        Peta Genangan
                    </h1>
                    <p className="mt-1 text-base text-text-muted">
                        Pantau sebaran dan tingkat genangan di seluruh wilayah Kota Banjarmasin
                        secara real-time.
                    </p>
                </div>

                {/* 2. Bilah filter */}
                <BilahFilter
                    filters={[
                        {
                            key: 'kecamatan',
                            label: 'Kecamatan',
                            value: kecamatanId,
                            onChange: setKecamatanId,
                            options: [
                                { value: '', label: 'Semua Kecamatan' },
                                ...kecamatanList.map((kec) => ({
                                    value: String(kec.id),
                                    label: kec.nama,
                                })),
                            ],
                        },
                        {
                            key: 'status',
                            label: 'Status Genangan',
                            value: status,
                            onChange: setStatus,
                            options: [
                                { value: '', label: 'Semua Status' },
                                { value: 'terverifikasi', label: 'Terverifikasi' },
                                { value: 'selesai', label: 'Selesai' },
                            ],
                        },
                        {
                            key: 'tingkat',
                            label: 'Tingkat Genangan',
                            value: tingkat,
                            onChange: setTingkat,
                            options: [
                                { value: '', label: 'Semua Tingkat' },
                                { value: 'berat', label: 'Berat' },
                                { value: 'sedang', label: 'Sedang' },
                                { value: 'ringan', label: 'Ringan' },
                            ],
                        },
                    ]}
                    extra={
                        <PemilihTanggal
                            mode="single"
                            label="Tanggal"
                            value={tanggal}
                            onChange={setTanggal}
                            className="min-w-[185px] flex-1"
                        />
                    }
                    onReset={handleReset}
                />

                {/* 3 & 4. Peta di kiri + Panel Daftar Titik Genangan di kanan */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                    <div className="xl:col-span-8">
                        <GenangMap
                            items={filteredItems}
                            heightClass="h-[680px]"
                            showLegend={false}
                            showStatusBar={false}
                            zoomPosition="topright"
                            showLocateControl
                            showPopup={false}
                            showDistrictLabels
                            selectedId={selectedId}
                            onSelect={setSelectedId}
                            focusOnInitialSelected
                            className="rounded-card"
                        >
                            {/* Kolom cari melayang di kiri atas peta */}
                            <div className="pointer-events-none absolute left-3 top-4 z-[1000] w-[300px] max-w-[calc(100vw-6rem)]">
                                <div className="pointer-events-auto flex h-12 items-center rounded-pill border border-border bg-surface px-4 shadow-card">
                                    <Search className="mr-2.5 size-4 shrink-0 text-text-muted" />
                                    <input
                                        type="search"
                                        value={mapSearch}
                                        onChange={(e) => setMapSearch(e.target.value)}
                                        placeholder="Cari lokasi, jalan, atau alamat..."
                                        className="w-full bg-transparent text-[13px] text-text placeholder:text-text-placeholder focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Kartu legenda Tingkat Genangan di kiri bawah */}
                            <div className="pointer-events-none absolute bottom-4 left-4 z-[1000]">
                                <div className="pointer-events-auto w-[196px] rounded-[14px] border border-border bg-surface/95 p-3.5 shadow-card">
                                    <p className="text-xs font-semibold text-text">
                                        Tingkat Genangan
                                    </p>
                                    <ul className="mt-2.5 flex flex-col gap-2 text-[11px] text-text">
                                        <li className="flex items-center gap-2">
                                            <span className="size-2.5 shrink-0 rounded-full bg-pin-ringan" />
                                            <span>Ringan (&lt; 30 cm)</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="size-2.5 shrink-0 rounded-full bg-pin-sedang" />
                                            <span>Sedang (30 - 70 cm)</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="size-2.5 shrink-0 rounded-full bg-pin-berat" />
                                            <span>Berat (&gt; 70 cm)</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </GenangMap>
                    </div>

                    {/* Panel kanan: Daftar Titik Genangan */}
                    <aside className="flex h-[682px] flex-col rounded-card border border-border bg-surface shadow-card xl:col-span-4">
                        <div className="flex items-center justify-between px-5 pt-5">
                            <h2 className="text-[15px] font-semibold text-text">
                                Daftar Titik Genangan
                            </h2>
                            <span className="text-[11px] font-medium text-primary">
                                {filteredItems.length} titik
                            </span>
                        </div>

                        <div className="px-4 py-3">
                            <div className="flex h-10 items-center rounded-pill bg-bg-page px-3.5">
                                <Search className="mr-2 size-3.5 shrink-0 text-text-muted" />
                                <input
                                    type="search"
                                    value={listSearch}
                                    onChange={(e) => setListSearch(e.target.value)}
                                    placeholder="Cari lokasi..."
                                    className="w-full bg-transparent text-xs text-text placeholder:text-text-placeholder focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex-1 divide-y divide-border overflow-y-auto px-4">
                            {visibleListItems.map((item) => {
                                const markerBg =
                                    item.tingkat === 'berat'
                                        ? 'bg-pin-berat'
                                        : item.tingkat === 'sedang'
                                          ? 'bg-pin-sedang'
                                          : item.tingkat === 'ringan'
                                            ? 'bg-pin-ringan'
                                            : 'bg-text-muted';

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setSelectedId(item.id)}
                                        className={`flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left transition-colors duration-150 ease-out hover:bg-surface-soft/70 ${
                                            selectedId === item.id ? 'bg-primary-tint/40' : ''
                                        }`}
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span
                                                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-white ${markerBg}`}
                                            >
                                                <Waves className="size-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-semibold text-text">
                                                    {item.nama_lokasi}
                                                </p>
                                                <p className="truncate text-[11px] text-text-muted">
                                                    Kec. {item.kecamatan}
                                                </p>
                                                <p className="text-[10px] text-text-placeholder">
                                                    {item.jam_wita}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-col items-end gap-0.5">
                                            {item.tingkat ? (
                                                <SeverityBadge
                                                    tingkat={item.tingkat}
                                                    label={
                                                        item.tingkat.charAt(0).toUpperCase() +
                                                        item.tingkat.slice(1)
                                                    }
                                                    className="px-2 py-0.5 text-[10px]"
                                                />
                                            ) : (
                                                <BadgeStatus
                                                    status={item.status}
                                                    className="px-2 py-0.5 text-[10px]"
                                                />
                                            )}
                                            <span className="mt-0.5 text-[9px] text-text-placeholder">
                                                Tinggi Air
                                            </span>
                                            <span className="text-[11px] font-bold text-text">
                                                {item.tinggi_cm !== null &&
                                                item.tinggi_cm !== undefined
                                                    ? `${item.tinggi_cm} cm`
                                                    : '—'}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}

                            {visibleListItems.length === 0 && (
                                <p className="py-10 text-center text-xs text-text-muted">
                                    Tidak ada titik genangan yang sesuai filter.
                                </p>
                            )}
                        </div>

                        {!showAllList && filteredItems.length > INITIAL_LIST_LIMIT && (
                            <div className="border-t border-border p-4 text-center">
                                <button
                                    type="button"
                                    onClick={() => setShowAllList(true)}
                                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                                >
                                    <span>Lihat Semua Titik</span>
                                    <ArrowRight className="size-3.5" />
                                </button>
                            </div>
                        )}
                    </aside>
                </div>
            </div>
        </AdminLayout>
    );
}
