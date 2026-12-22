import { useEffect, useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { ChevronDown, MapPin, Pentagon, Waves } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import GenangMap from '@/Components/Map/GenangMap';
import FilterChip from '@/Components/UI/FilterChip';
import SearchInput from '@/Components/UI/SearchInput';

function matchesFilter(item, { query, kecamatan, tingkat }) {
    if (kecamatan && String(item.kecamatan_id) !== String(kecamatan)) {
        return false;
    }
    if (tingkat !== 'semua' && item.tingkat !== tingkat) {
        return false;
    }
    if (query) {
        const haystack = [
            item.nama_lokasi,
            item.nama_area,
            item.kecamatan,
            item.keterangan,
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
        if (!haystack.includes(query)) {
            return false;
        }
    }
    return true;
}

export default function Peta({ kecamatanList = [], focusId = null }) {
    const [allItems, setAllItems] = useState([]);
    const [allPolygons, setAllPolygons] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedKecamatan, setSelectedKecamatan] = useState('');
    const [selectedTingkat, setSelectedTingkat] = useState('semua');

    useEffect(() => {
        let cancelled = false;

        Promise.all([
            fetch('/api/genangan').then((res) => (res.ok ? res.json() : null)),
            fetch('/api/area-genangan').then((res) => (res.ok ? res.json() : null)),
        ])
            .then(([pointData, areaData]) => {
                if (cancelled) return;

                if (pointData?.features) {
                    const mapped = pointData.features
                        .filter(
                            (feature) =>
                                feature?.geometry?.type === 'Point' &&
                                Array.isArray(feature.geometry.coordinates)
                        )
                        .map((feature) => ({
                            ...feature.properties,
                            lng: feature.geometry.coordinates[0],
                            lat: feature.geometry.coordinates[1],
                            is_polygon: false,
                        }));
                    setAllItems(mapped);
                }

                if (areaData?.features) {
                    const mapped = areaData.features
                        .filter(
                            (feature) =>
                                feature?.geometry &&
                                ['Polygon', 'MultiPolygon'].includes(feature.geometry.type)
                        )
                        .map((feature) => ({
                            ...feature.properties,
                            id:
                                feature.properties?.id ??
                                `area-${feature.properties?.area_id ?? ''}`,
                            geometry: feature.geometry,
                        }));
                    setAllPolygons(mapped);
                }
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, []);

    const filterState = useMemo(
        () => ({
            query: searchQuery.trim().toLowerCase(),
            kecamatan: selectedKecamatan,
            tingkat: selectedTingkat,
        }),
        [searchQuery, selectedKecamatan, selectedTingkat]
    );

    const filteredItems = useMemo(
        () => allItems.filter((item) => matchesFilter(item, filterState)),
        [allItems, filterState]
    );

    const filteredPolygons = useMemo(() => {
        const markersById = new Map(allItems.map((item) => [String(item.id), item]));

        return allPolygons.filter((polygon) => {
            const genanganId = polygon.genangan_id ?? polygon.genanganId;
            if (genanganId != null) {
                const marker = markersById.get(String(genanganId));
                return marker ? matchesFilter(marker, filterState) : false;
            }

            return matchesFilter(polygon, filterState);
        });
    }, [allItems, allPolygons, filterState]);

    const kondisi = useMemo(() => {
        let berat = 0;
        let sedang = 0;
        let ringan = 0;

        for (const item of filteredItems) {
            if (item.tingkat === 'berat') berat += 1;
            else if (item.tingkat === 'sedang') sedang += 1;
            else if (item.tingkat === 'ringan') ringan += 1;
        }

        const linkedPolygons = new Map(
            filteredPolygons
                .filter((polygon) => polygon.genangan_id != null || polygon.genanganId != null)
                .map((polygon) => [
                    String(polygon.genangan_id ?? polygon.genanganId),
                    polygon,
                ])
        );
        const demoMarkerAreas = filteredItems.filter((item) => {
            const polygon = linkedPolygons.get(String(item.id));
            return !polygon || polygon.adalah_demonstrasi;
        }).length;
        const standalonePolygons = filteredPolygons.filter(
            (polygon) => polygon.genangan_id == null && polygon.genanganId == null
        );

        return {
            total: filteredItems.length,
            berat,
            sedang,
            ringan,
            polygonCount: filteredItems.length + standalonePolygons.length,
            demoCount:
                demoMarkerAreas +
                standalonePolygons.filter((polygon) => polygon.adalah_demonstrasi).length,
        };
    }, [filteredItems, filteredPolygons]);

    const popupSafeInsets = useMemo(
        () => ({
            top: 92,
            bottom: 24,
            rightAvoidWidth: 576,
            rightAvoidHeight: 204,
            bottomLeftAvoidWidth: 400,
            bottomLeftAvoidHeight: 230,
            bottomRightAvoidWidth: 228,
            bottomRightAvoidHeight: 330,
        }),
        []
    );

    return (
        <PublicLayout activeNav="peta" hideFooter overlayNav>
            <Head title="Peta Genangan" />

            <section className="flex flex-col bg-surface">
                <GenangMap
                    items={filteredItems}
                    polygonFeatures={filteredPolygons}
                    polygonInteractive
                    showLayerControl
                    heightClass="gm-public-map-height"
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
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                                        <Pentagon className="size-4" />
                                    </div>
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-[22px] font-bold tracking-tight text-text-public tabular-nums">
                                            {kondisi.polygonCount}
                                        </span>
                                        <span className="text-[11.5px] font-medium text-text-muted">
                                            Area polygon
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

                                <div className="col-span-2 flex items-center justify-between rounded-card border border-border/70 bg-bg-page px-3.5 py-2">
                                    <span className="flex items-center gap-2 text-[11.5px] font-medium text-text-muted">
                                        <span className="size-2 rounded-full bg-pin-ringan" />
                                        Genangan ringan
                                    </span>
                                    <span className="text-sm font-bold text-text-public tabular-nums">
                                        {kondisi.ringan}
                                    </span>
                                </div>
                            </div>

                            {kondisi.demoCount > 0 && (
                                <p className="text-[10px] leading-relaxed text-text-muted">
                                    {kondisi.demoCount} area polygon ditandai sebagai{' '}
                                    <span className="font-semibold text-text-public">
                                        data demonstrasi
                                    </span>{' '}
                                    (bukan kejadian nyata).
                                </p>
                            )}
                        </div>
                    </div>
                </GenangMap>
            </section>
        </PublicLayout>
    );
}
