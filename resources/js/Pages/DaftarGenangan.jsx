import { useEffect, useRef, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import Button from '@/Components/UI/Button';
import FilterChip from '@/Components/UI/FilterChip';
import LocationCard from '@/Components/UI/LocationCard';
import Pagination from '@/Components/UI/Pagination';
import SearchInput from '@/Components/UI/SearchInput';

export default function DaftarGenangan({
    items,
    kecamatanList = [],
    filters = { q: '', kecamatan: '', tingkat: 'semua', semua: false },
}) {
    const [search, setSearch] = useState(filters.q ?? '');
    const isFirstRender = useRef(true);

    const visitWithFilters = (overrides = {}) => {
        const next = {
            q: search.trim(),
            kecamatan: filters.kecamatan || '',
            tingkat: filters.tingkat === 'semua' ? '' : filters.tingkat,
            semua: filters.semua ? '1' : '',
            ...overrides,
        };

        const params = {};
        if (next.q) params.q = next.q;
        if (next.kecamatan) params.kecamatan = next.kecamatan;
        if (next.tingkat && next.tingkat !== 'semua') params.tingkat = next.tingkat;
        if (next.semua) params.semua = '1';

        router.get('/daftar-genangan', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            if (search.trim() !== (filters.q ?? '')) {
                visitWithFilters({ q: search.trim(), semua: '1' });
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const rows = items?.data ?? [];

    return (
        <PublicLayout activeNav="daftar">
            <Head title="Daftar Genangan" />

            <section className="bg-surface-soft">
                <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 py-12 sm:px-8 lg:px-16 lg:py-16">
                    {/* Header sesuai Frame B + kontrol cari & kecamatan tambahan */}
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="flex flex-col gap-3">
                            <p className="text-[13px] font-bold tracking-[0.1em] text-primary">
                                DAFTAR GENANGAN
                            </p>
                            <h1 className="text-3xl font-bold leading-tight tracking-[-0.02em] text-text-public lg:text-[32px] lg:leading-[46px]">
                                Lokasi genangan terkini di seluruh kota
                            </h1>
                            <p className="max-w-[560px] text-base text-text-muted">
                                Setiap lokasi menampilkan tingkat genangan, ketinggian air, dan
                                waktu pembaruan terakhir.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <FilterChip
                                active={filters.tingkat === 'semua'}
                                onClick={() => visitWithFilters({ tingkat: '' })}
                            >
                                Semua
                            </FilterChip>
                            <FilterChip
                                dot="berat"
                                active={filters.tingkat === 'berat'}
                                onClick={() => visitWithFilters({ tingkat: 'berat' })}
                            >
                                Berat
                            </FilterChip>
                            <FilterChip
                                dot="sedang"
                                active={filters.tingkat === 'sedang'}
                                onClick={() => visitWithFilters({ tingkat: 'sedang' })}
                            >
                                Sedang
                            </FilterChip>
                            <FilterChip
                                dot="ringan"
                                active={filters.tingkat === 'ringan'}
                                onClick={() => visitWithFilters({ tingkat: 'ringan' })}
                            >
                                Ringan
                            </FilterChip>
                        </div>
                    </div>

                    {/* Bar tambahan: Kolom cari & Dropdown kecamatan */}
                    <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-3 shadow-card sm:flex-row sm:items-center sm:justify-between">
                        <div className="w-full sm:max-w-md">
                            <SearchInput
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="bg-surface"
                            />
                        </div>

                        <div className="relative w-full sm:w-56">
                            <select
                                value={filters.kecamatan ?? ''}
                                onChange={(e) =>
                                    visitWithFilters({ kecamatan: e.target.value, semua: '1' })
                                }
                                aria-label="Filter kecamatan"
                                className="h-11 w-full appearance-none rounded-control border border-border bg-surface pl-3.5 pr-9 text-sm font-medium text-text-public focus:border-primary focus:outline-none"
                            >
                                <option value="">Semua Kecamatan</option>
                                {kecamatanList.map((kec) => (
                                    <option key={kec.id} value={kec.id}>
                                        {kec.nama}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" />
                        </div>
                    </div>

                    {/* Grid Kartu Lokasi */}
                    {rows.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {rows.map((item) => (
                                <LocationCard
                                    key={item.id}
                                    lokasi={item.nama_lokasi}
                                    kecamatan={item.kecamatan}
                                    lat={item.lat}
                                    lng={item.lng}
                                    tingkat={item.tingkat}
                                    tinggiCm={item.tinggi_cm}
                                    deskripsi={item.deskripsi}
                                    waktuRelatif={item.waktu_relatif}
                                    href={`/peta?id=${item.id}`}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-3 rounded-card-lg border border-border bg-surface px-6 py-16 text-center shadow-card">
                            <p className="text-base font-semibold text-text-public">
                                Tidak ada lokasi genangan yang sesuai.
                            </p>
                            <p className="text-sm text-text-muted">
                                Coba ubah kata kunci pencarian atau filter tingkat dan kecamatan.
                            </p>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setSearch('');
                                    router.get('/daftar-genangan');
                                }}
                            >
                                Reset Filter
                            </Button>
                        </div>
                    )}

                    {/* Tombol "Lihat Semua Daftar Genangan" (mode ringkas) atau Paginasi (mode penuh) */}
                    {!filters.semua && (items?.total ?? 0) > rows.length ? (
                        <div className="flex justify-center pt-2">
                            <Button
                                variant="outline"
                                icon={ArrowRight}
                                onClick={() => visitWithFilters({ semua: '1' })}
                            >
                                Lihat Semua Daftar Genangan
                            </Button>
                        </div>
                    ) : (
                        <Pagination meta={items} />
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}

