import { useEffect, useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    FileText,
    Hourglass,
    Plus,
    RefreshCw,
} from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import BadgePrioritas from '@/Components/Admin/BadgePrioritas';
import BadgeStatus from '@/Components/Admin/BadgeStatus';
import BilahFilter from '@/Components/Admin/BilahFilter';
import DialogKonfirmasi from '@/Components/Admin/DialogKonfirmasi';
import KartuStatistikAdmin from '@/Components/Admin/KartuStatistikAdmin';
import PemilihTanggal from '@/Components/Admin/PemilihTanggal';
import TabelData from '@/Components/Admin/TabelData';
import Button from '@/Components/UI/Button';
import SearchInput from '@/Components/UI/SearchInput';

export default function TindakLanjut({
    stats = { total: 0, dalamTindakLanjut: 0, monitoring: 0, selesai: 0 },
    items,
    kecamatanList = [],
    filters = { q: '', kecamatan: '', prioritas: '', dari: '', sampai: '', per_page: 5 },
}) {
    const { flash } = usePage().props;
    const [search, setSearch] = useState(filters.q ?? '');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const isFirstRender = useRef(true);

    const visitWithFilters = (overrides = {}) => {
        const next = {
            q: search.trim(),
            kecamatan: filters.kecamatan || '',
            prioritas: filters.prioritas || '',
            dari: filters.dari || '',
            sampai: filters.sampai || '',
            per_page: filters.per_page || 5,
            page: 1,
            ...overrides,
        };

        const params = {};
        if (next.q) params.q = next.q;
        if (next.kecamatan) params.kecamatan = next.kecamatan;
        if (next.prioritas) params.prioritas = next.prioritas;
        if (next.dari) params.dari = next.dari;
        if (next.sampai) params.sampai = next.sampai;
        if (Number(next.per_page) !== 5) params.per_page = next.per_page;
        if (Number(next.page) > 1) params.page = next.page;

        router.get('/admin/tindak-lanjut', params, {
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
                visitWithFilters({ q: search.trim(), page: 1 });
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/tindak-lanjut/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const rows = items?.data ?? [];

    return (
        <AdminLayout activeMenu="tindak-lanjut">
            <Head title="Tindak Lanjut" />

            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-[32px] font-bold tracking-tight text-text">
                            Tindak Lanjut
                        </h1>
                        <p className="mt-1 text-base text-text-muted">
                            Kelola dan pantau tindak lanjut laporan genangan yang telah
                            diverifikasi.
                        </p>
                    </div>

                    <Button
                        href="/admin/tindak-lanjut/tambah"
                        variant="primary"
                        size="sm"
                        pill
                        icon={Plus}
                    >
                        Tambah Tindak Lanjut
                    </Button>
                </div>

                {flash?.success && (
                    <div
                        role="status"
                        className="flex items-center gap-2.5 rounded-card border border-ringan/30 bg-ringan-tint px-4 py-3 text-sm font-semibold text-ringan-text"
                    >
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {/* Empat Kartu Statistik */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <KartuStatistikAdmin
                        title="Total Tindak Lanjut"
                        value={stats.total}
                        variant="blue"
                        icon={FileText}
                    />
                    <KartuStatistikAdmin
                        title="Dalam Tindak Lanjut"
                        value={stats.dalamTindakLanjut}
                        variant="yellow"
                        icon={RefreshCw}
                    />
                    <KartuStatistikAdmin
                        title="Monitoring"
                        value={stats.monitoring}
                        variant="blue"
                        icon={Hourglass}
                    />
                    <KartuStatistikAdmin
                        title="Selesai"
                        value={stats.selesai}
                        variant="green"
                        icon={CheckCircle2}
                    />
                </div>

                {/* Bilah Filter */}
                <div className="flex flex-col gap-3">
                    <div className="w-full max-w-md">
                        <SearchInput
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari lokasi atau jalan..."
                            className="border border-border bg-surface"
                        />
                    </div>

                    <BilahFilter
                        filters={[
                            {
                                key: 'kecamatan',
                                label: 'Kecamatan',
                                value: filters.kecamatan ?? '',
                                onChange: (val) => visitWithFilters({ kecamatan: val, page: 1 }),
                                options: [
                                    { value: '', label: 'Semua Kecamatan' },
                                    ...kecamatanList.map((kec) => ({
                                        value: String(kec.id),
                                        label: kec.nama,
                                    })),
                                ],
                            },
                            {
                                key: 'prioritas',
                                label: 'Prioritas',
                                value: filters.prioritas ?? '',
                                onChange: (val) => visitWithFilters({ prioritas: val, page: 1 }),
                                options: [
                                    { value: '', label: 'Semua Prioritas' },
                                    { value: 'tinggi', label: 'Tinggi' },
                                    { value: 'sedang', label: 'Sedang' },
                                    { value: 'rendah', label: 'Rendah' },
                                ],
                            },
                        ]}
                        extra={
                            <PemilihTanggal
                                mode="range"
                                label="Rentang Tanggal"
                                startDate={filters.dari ?? ''}
                                endDate={filters.sampai ?? ''}
                                onRangeChange={({ startDate, endDate }) =>
                                    visitWithFilters({ dari: startDate, sampai: endDate, page: 1 })
                                }
                                className="min-w-[260px] flex-1"
                            />
                        }
                        onReset={() => {
                            setSearch('');
                            router.get('/admin/tindak-lanjut');
                        }}
                    />
                </div>

                {/* Tabel Data */}
                <TabelData
                    columns={[
                        {
                            key: 'lokasi',
                            subKey: 'kode',
                            label: 'Lokasi',
                            type: 'thumbnail-title',
                        },
                        {
                            key: 'kecamatan',
                            label: 'Kecamatan',
                        },
                        {
                            key: 'prioritas',
                            label: 'Prioritas',
                            render: (row) => <BadgePrioritas prioritas={row.prioritas} />,
                        },
                        {
                            key: 'status',
                            label: 'Status',
                            render: (row) => <BadgeStatus status={row.status} />,
                        },
                        {
                            key: 'tanggal',
                            label: 'Terakhir Diperbarui',
                            headerClass: 'text-right',
                            cellClass: 'text-right',
                            render: (row) => (
                                <div className="leading-tight">
                                    <p className="text-xs font-medium text-text">{row.tanggal}</p>
                                    <p className="mt-0.5 text-[11px] text-text-muted">{row.jam}</p>
                                </div>
                            ),
                        },
                    ]}
                    rows={rows}
                    onRowClick={(row) => router.visit(`/admin/tindak-lanjut/${row.id}`)}
                    onEdit={(row) => router.visit(`/admin/tindak-lanjut/${row.id}/ubah`)}
                    onDelete={(row) => setDeleteTarget(row)}
                    pagination={{
                        from: items?.from ?? 0,
                        to: items?.to ?? 0,
                        total: items?.total ?? 0,
                        current_page: items?.current_page ?? 1,
                        last_page: items?.last_page ?? 1,
                        onPageChange: (page) => visitWithFilters({ page }),
                    }}
                    perPage={filters.per_page ?? 5}
                    onPerPageChange={(perPage) => visitWithFilters({ per_page: perPage, page: 1 })}
                    emptyText="Belum ada data tindak lanjut yang sesuai filter."
                />
            </div>

            <DialogKonfirmasi
                open={Boolean(deleteTarget)}
                title="Hapus Tindak Lanjut?"
                message="Data tindak lanjut berikut akan dihapus permanen dan tidak dapat dikembalikan."
                summary={
                    deleteTarget
                        ? {
                              title: deleteTarget.lokasi,
                              subtitle: `${deleteTarget.kode} · ${deleteTarget.kecamatan}`,
                          }
                        : null
                }
                loading={deleting}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />
        </AdminLayout>
    );
}
