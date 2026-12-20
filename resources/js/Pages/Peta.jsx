import { useEffect, useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { ChevronDown, MapPin, Waves } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import GenangMap from '@/Components/Map/GenangMap';
import FilterChip from '@/Components/UI/FilterChip';
import SearchInput from '@/Components/UI/SearchInput';

export default function Peta({ kecamatanList = [], focusId = null }) {
    const [allItems, setAllItems] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedKecamatan, setSelectedKecamatan] = useState('');
    const [selectedTingkat, setSelectedTingkat] = useState('semua');

    useEffect(() => {
        let cancelled = false;

        fetch('/api/genangan')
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
        const query = searchQuery.trim().toLowerCase();

        return allItems.filter((item) => {
            if (selectedKecamatan && String(item.kecamatan_id) !== String(selectedKecamatan)) {
                return false;
            }
            if (selectedTingkat !== 'semua' && item.tingkat !== selectedTingkat) {
                return false;
            }
            if (query) {
                const lokasi = String(item.nama_lokasi || '').toLowerCase();
                const kec = String(item.kecamatan || '').toLowerCase();
                if (!lokasi.includes(query) && !kec.includes(query)) {
                    return false;
                }
            }
            return true;
        });
    }, [allItems, searchQuery, selectedKecamatan, selectedTingkat]);

    const kondisi = useMemo(() => {
        let berat = 0;
        let sedang = 0;
        let ringan = 0;

        for (const item of filteredItems) {
            if (item.tingkat === 'berat') berat += 1;
            else if (item.tingkat === 'sedang') sedang += 1;
            else if (item.tingkat === 'ringan') ringan += 1;
        }

        return {
            total: filteredItems.length,
            berat,
            sedang,
            ringan,
        };
    }, [filteredItems]);

    const popupSafeInsets = useMemo(
        () => ({
            top: 92,
            bottom: 24,
            rightAvoidWidth: 576,
            rightAvoidHeight: 204,
            bottomLeftAvoidWidth: 400,
            bottomLeftAvoidHeight: 230,
        }),
        []
    );

    return (
        <PublicLayout activeNav="peta" hideFooter overlayNav>
            <Head title="Peta Genangan" />

            <section className="flex flex-col bg-surface">
                <GenangMap
                    items={filteredItems}
                    heightClass="h-[calc(100vh-36px)] min-h-[580px]"
                    legendPosition="bottom-right"
                    zoomPosition="topleft"
                    showDistrictLabels
                    initialSelectedId={focusId}
                    focusOnInitialSelected={Boolean(focusId)}
                    dynamicPopup
                    popupSafeInsets={popupSafeInsets}
                    className="gm-zoom-overlay rounded-none border-0 shadow-none"
                >
                    {/* Toolbar Pencarian & Filter (kanan atas, di bawah navbar mengambang) */}
                    <div className="pointer-events-none absolute right-4 top-[92px] z-[1000] w-[560px] max-w-[calc(100vw-2rem)]">
                        <div className="pointer-events-auto flex flex-col gap-2.5 rounded-card border border-border bg-surface/95 p-3 shadow-[0_4px_16px_rgba(15,23,42,0.08)] backdrop-blur-md">
                            <SearchInput
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />

                            <div className="flex flex-wrap items-center gap-2">
                                <div className="relative">
                                    <select
                                        value={selectedKecamatan}
                                        onChange={(e) => setSelectedKecamatan(e.target.value)}
                                        aria-label="Filter kecamatan"
                                        className="h-10 appearance-none rounded-control border border-border bg-surface pl-3 pr-8 text-[13px] font-medium text-text-public transition-colors hover:border-primary/40 focus:border-primary focus:outline-none"
                                    >
                                        <option value="">Semua Kecamatan</option>
                                        {kecamatanList.map((kec) => (
                                            <option key={kec.id} value={kec.id}>
                                                {kec.nama}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-text-muted" />
                                </div>

                                <FilterChip
                                    active={selectedTingkat === 'semua'}
                                    onClick={() => setSelectedTingkat('semua')}
                                >
                                    Semua
                                </FilterChip>
                                <FilterChip
                                    dot="berat"
                                    active={selectedTingkat === 'berat'}
                                    onClick={() => setSelectedTingkat('berat')}
                                >
                                    Berat
                                </FilterChip>
                                <FilterChip
                                    dot="sedang"
                                    active={selectedTingkat === 'sedang'}
                                    onClick={() => setSelectedTingkat('sedang')}
                                >
                                    Sedang
                                </FilterChip>
                                <FilterChip
                                    dot="ringan"
                                    active={selectedTingkat === 'ringan'}
                                    onClick={() => setSelectedTingkat('ringan')}
                                >
                                    Ringan
                                </FilterChip>
                            </div>
                        </div>
                    </div>

                    {/* Panel Kondisi Saat Ini (kiri bawah) */}
                    <div className="pointer-events-none absolute bottom-6 left-4 z-[1000] hidden w-[388px] max-w-[calc(100vw-2rem)] sm:block">
                        <div className="pointer-events-auto flex flex-col gap-3 rounded-card-lg border border-border bg-surface/95 p-4 shadow-[0_4px_16px_rgba(15,23,42,0.08)] backdrop-blur-md">
                            <div className="flex items-center justify-between">
                                <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-text-muted">
                                    KONDISI SAAT INI
                                </p>
                                <span className="text-xs font-medium text-text-muted">
                                    {kecamatanList.length} kecamatan
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                                <div className="flex items-center gap-3 rounded-card border border-border/70 bg-bg-page px-3.5 py-2.5">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                                        <MapPin className="size-4" />
                                    </div>
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-[22px] font-bold tracking-tight text-text-public tabular-nums">
                                            {kondisi.total}
                                        </span>
                                        <span className="text-[11.5px] font-medium text-text-muted">
                                            Total titik aktif
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 rounded-card border border-border/70 bg-bg-page px-3.5 py-2.5">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-pin-berat text-white">
                                        <Waves className="size-4" />
                                    </div>
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-[22px] font-bold tracking-tight text-text-public tabular-nums">
                                            {kondisi.berat}
                                        </span>
                                        <span className="text-[11.5px] font-medium text-text-muted">
                                            Genangan berat
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 rounded-card border border-border/70 bg-bg-page px-3.5 py-2.5">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-pin-sedang text-white">
                                        <Waves className="size-4" />
                                    </div>
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-[22px] font-bold tracking-tight text-text-public tabular-nums">
                                            {kondisi.sedang}
                                        </span>
                                        <span className="text-[11.5px] font-medium text-text-muted">
                                            Genangan sedang
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 rounded-card border border-border/70 bg-bg-page px-3.5 py-2.5">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-pin-ringan text-white">
                                        <Waves className="size-4" />
                                    </div>
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-[22px] font-bold tracking-tight text-text-public tabular-nums">
                                            {kondisi.ringan}
                                        </span>
                                        <span className="text-[11.5px] font-medium text-text-muted">
                                            Genangan ringan
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </GenangMap>
            </section>
        </PublicLayout>
    );
}

