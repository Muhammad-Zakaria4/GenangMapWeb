import { useEffect, useMemo, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    ClipboardCheck,
    Image as ImageIcon,
    MapPin,
    Plus,
} from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import BilahFilter from '@/Components/Admin/BilahFilter';
import PemilihTanggal from '@/Components/Admin/PemilihTanggal';
import PanelDetail from '@/Components/Admin/PanelDetail';
import GaleriFoto from '@/Components/Admin/GaleriFoto';
import FieldForm from '@/Components/Admin/FieldForm';
import DialogKonfirmasi from '@/Components/Admin/DialogKonfirmasi';
import Button from '@/Components/UI/Button';
import Pagination from '@/Components/UI/Pagination';
import SeverityBadge from '@/Components/UI/SeverityBadge';

const EMPTY_STEPS = [
    { num: '01', text: 'Periksa foto dan lokasi laporan' },
    { num: '02', text: 'Nilai tinggi genangan, kategori, dan prioritas' },
    { num: '03', text: 'Setujui atau tolak laporan' },
];

function computeKategoriLabel(tinggiCm) {
    if (tinggiCm === '' || tinggiCm === null || tinggiCm === undefined) {
        return 'Terisi otomatis dari laporan';
    }
    const val = Number(tinggiCm);
    if (!Number.isFinite(val)) {
        return 'Terisi otomatis dari laporan';
    }
    if (val < 30) return 'Ringan (< 30 cm)';
    if (val <= 70) return 'Sedang (30 - 70 cm)';
    return 'Berat (> 70 cm)';
}

export default function Verifikasi({
    items,
    selectedReport = null,
    selectedReportState = null,
    kecamatanList = [],
    pendingTotal = 0,
    filters = { q: '', kecamatan: '', urut: 'terbaru', tanggal: '', laporan: null },
}) {
    const { flash } = usePage().props;
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        tinggi_cm: selectedReport?.tinggi_cm ?? '',
        prioritas: selectedReport?.prioritas ?? '',
        catatan_admin: selectedReport?.catatan_admin ?? '',
    });

    useEffect(() => {
        setData({
            tinggi_cm: selectedReport?.tinggi_cm ?? '',
            prioritas: selectedReport?.prioritas ?? '',
            catatan_admin: selectedReport?.catatan_admin ?? '',
        });
        clearErrors();
    }, [selectedReport?.id]);

    const kategoriOtomatis = useMemo(
        () => computeKategoriLabel(data.tinggi_cm),
        [data.tinggi_cm]
    );

    const buildQueryParams = (overrides = {}) => {
        const next = {
            q: filters.q || '',
            kecamatan: filters.kecamatan || '',
            urut: filters.urut || 'terbaru',
            tanggal: filters.tanggal || '',
            laporan: filters.laporan || '',
            ...overrides,
        };

        const params = {};
        if (next.q) params.q = next.q;
        if (next.kecamatan) params.kecamatan = next.kecamatan;
        if (next.urut && next.urut !== 'terbaru') params.urut = next.urut;
        if (next.tanggal) params.tanggal = next.tanggal;
        if (next.laporan) params.laporan = next.laporan;

        return params;
    };

    const visitFilters = (overrides = {}) => {
        router.get('/admin/verifikasi', buildQueryParams(overrides), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleApprove = () => {
        if (!selectedReport) return;
        const qs = new URLSearchParams(buildQueryParams({ laporan: '' })).toString();
        const url = `/admin/verifikasi/${selectedReport.id}/setujui${qs ? `?${qs}` : ''}`;
        post(url, {
            preserveScroll: true,
        });
    };

    const handleReject = () => {
        if (!selectedReport) return;
        const qs = new URLSearchParams(buildQueryParams({ laporan: '' })).toString();
        const url = `/admin/verifikasi/${selectedReport.id}/tolak${qs ? `?${qs}` : ''}`;
        post(url, {
            preserveScroll: true,
        });
    };

    const handleConfirmDelete = () => {
        if (!selectedReport) return;
        setDeleting(true);
        router.delete(`/admin/laporan/${selectedReport.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteDialogOpen(false),
            onFinish: () => setDeleting(false),
        });
    };

    const rows = items?.data ?? [];

    return (
        <AdminLayout activeMenu="verifikasi">
            <Head title="Verifikasi Laporan" />

            <div className="flex flex-col gap-5">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-[32px] font-bold tracking-tight text-text">
                            Verifikasi Laporan
                        </h1>
                        <p className="mt-1 text-base text-text-muted">
                            Tinjau dan verifikasi laporan genangan yang dikirimkan oleh masyarakat.
                        </p>
                    </div>

                    <Button
                        href="/admin/laporan/tambah"
                        variant="primary"
                        size="sm"
                        pill
                        icon={Plus}
                    >
                        Input Laporan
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

                {/* Bilah Filter */}
                <BilahFilter
                    filters={[
                        {
                            key: 'kecamatan',
                            label: 'Kecamatan',
                            value: filters.kecamatan ?? '',
                            onChange: (val) => visitFilters({ kecamatan: val, laporan: '' }),
                            options: [
                                { value: '', label: 'Semua Kecamatan' },
                                ...kecamatanList.map((kec) => ({
                                    value: String(kec.id),
                                    label: kec.nama,
                                })),
                            ],
                        },
                        {
                            key: 'urut',
                            label: 'Urutkan',
                            value: filters.urut ?? 'terbaru',
                            onChange: (val) => visitFilters({ urut: val }),
                            options: [
                                { value: 'terbaru', label: 'Terbaru' },
                                { value: 'terlama', label: 'Terlama' },
                            ],
                        },
                    ]}
                    extra={
                        <PemilihTanggal
                            mode="single"
                            label="Tanggal"
                            value={filters.tanggal ?? ''}
                            onChange={(val) => visitFilters({ tanggal: val, laporan: '' })}
                            className="min-w-[190px] flex-1"
                        />
                    }
                    onReset={() => router.get('/admin/verifikasi')}
                />

                {/* Dua Kolom: Daftar Laporan (kiri) + Panel Detail / Kosong (kanan) */}
                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
                    {/* Kolom kiri: Daftar Laporan */}
                    <section className="flex flex-col overflow-hidden rounded-card-lg border border-border bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.03)] xl:col-span-6">
                        <div className="flex items-center justify-between border-b border-border px-5 py-4">
                            <div className="flex items-center gap-2.5">
                                <h2 className="text-base font-semibold text-text">
                                    Daftar Laporan
                                </h2>
                                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-pill bg-primary-tint px-2 text-xs font-bold text-primary">
                                    {pendingTotal}
                                </span>
                            </div>
                            <span className="text-xs font-medium text-text-muted">
                                {filters.urut === 'terlama' ? 'Terlama' : 'Terbaru'}
                            </span>
                        </div>

                        <div className="divide-y divide-border">
                            {rows.map((item) => {
                                const isSelected = selectedReport?.id === item.id;

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => visitFilters({ laporan: item.id })}
                                        className={`flex w-full cursor-pointer items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-soft/70 ${
                                            isSelected ? 'bg-primary-tint/55' : ''
                                        }`}
                                    >
                                        {item.foto_url ? (
                                            <img
                                                src={item.foto_url}
                                                alt={item.nama_lokasi}
                                                className="size-16 shrink-0 rounded-control object-cover"
                                            />
                                        ) : (
                                            <div className="flex size-16 shrink-0 items-center justify-center rounded-control bg-surface-soft text-text-placeholder">
                                                <ImageIcon className="size-6" />
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="truncate text-sm font-bold text-text">
                                                    {item.nama_lokasi}
                                                </p>
                                                {item.tingkat && (
                                                    <SeverityBadge tingkat={item.tingkat} />
                                                )}
                                            </div>

                                            <p className="mt-0.5 flex items-center gap-1 text-xs text-text-muted">
                                                <MapPin className="size-3.5 shrink-0 text-primary" />
                                                <span className="truncate">{item.kecamatan}</span>
                                            </p>

                                            <p className="mt-1 text-xs text-text-placeholder">
                                                {item.waktu_lengkap}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}

                            {rows.length === 0 && (
                                <div className="px-6 py-14 text-center">
                                    <p className="text-sm font-semibold text-text">
                                        Tidak ada laporan menunggu verifikasi.
                                    </p>
                                    <p className="mt-1 text-xs text-text-muted">
                                        Semua laporan warga pada filter ini sudah ditinjau.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="px-5 pb-4">
                            <Pagination meta={items} />
                        </div>
                    </section>

                    {/* Kolom kanan: Belum dipilih vs Detail Laporan */}
                    <div className="xl:col-span-6">
                        {selectedReport ? (
                            <PanelDetail
                                title="Detail Laporan"
                                subtitle={`ID: ${selectedReport.kode}`}
                                onEdit={() =>
                                    router.visit(`/admin/laporan/${selectedReport.id}/ubah`)
                                }
                                onDelete={() => setDeleteDialogOpen(true)}
                                onClose={() => visitFilters({ laporan: '' })}
                                footer={
                                    <div className="flex items-center gap-3">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={processing}
                                            onClick={handleReject}
                                            className="flex-1"
                                        >
                                            Tolak Laporan
                                        </Button>
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            disabled={processing}
                                            onClick={handleApprove}
                                            className="flex-1"
                                        >
                                            Setujui Laporan
                                        </Button>
                                    </div>
                                }
                            >
                                <div className="flex flex-col gap-6">
                                    <GaleriFoto
                                        photos={
                                            selectedReport.foto_urls?.length
                                                ? selectedReport.foto_urls.map((url, idx) => ({
                                                      id: `${selectedReport.id}-${idx}`,
                                                      url,
                                                      caption: selectedReport.nama_lokasi,
                                                  }))
                                                : []
                                        }
                                    />

                                    {/* Informasi Laporan */}
                                    <div className="flex flex-col gap-3">
                                        <h3 className="text-sm font-bold text-text">
                                            Informasi Laporan
                                        </h3>
                                        <dl className="divide-y divide-border rounded-control border border-border px-4 text-sm">
                                            <div className="flex justify-between gap-4 py-2.5">
                                                <dt className="text-text-muted">Pelapor</dt>
                                                <dd className="font-medium text-text">
                                                    {selectedReport.pelapor}
                                                </dd>
                                            </div>
                                            <div className="flex justify-between gap-4 py-2.5">
                                                <dt className="text-text-muted">Lokasi</dt>
                                                <dd className="text-right font-medium text-text">
                                                    {selectedReport.nama_lokasi} (
                                                    {selectedReport.kecamatan})
                                                </dd>
                                            </div>
                                            <div className="flex justify-between gap-4 py-2.5">
                                                <dt className="text-text-muted">Waktu Laporan</dt>
                                                <dd className="text-right text-text">
                                                    {selectedReport.waktu_lengkap}
                                                </dd>
                                            </div>
                                            <div className="flex justify-between gap-4 py-2.5">
                                                <dt className="text-text-muted">Koordinat</dt>
                                                <dd className="font-mono text-xs text-text">
                                                    {selectedReport.lat}, {selectedReport.lng}
                                                </dd>
                                            </div>
                                            <div className="flex flex-col gap-1 py-2.5">
                                                <dt className="text-text-muted">Deskripsi</dt>
                                                <dd className="text-sm leading-relaxed text-text">
                                                    {selectedReport.deskripsi}
                                                </dd>
                                            </div>
                                        </dl>
                                    </div>

                                    {/* Penilaian Admin */}
                                    <div className="flex flex-col gap-4">
                                        <h3 className="text-sm font-bold text-text">
                                            Penilaian Admin
                                        </h3>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <FieldForm
                                                id="verifikasi-tinggi"
                                                label="Tinggi Genangan (cm)"
                                                type="number"
                                                min={0}
                                                max={500}
                                                value={data.tinggi_cm}
                                                onChange={(e) =>
                                                    setData('tinggi_cm', e.target.value)
                                                }
                                                placeholder="Contoh: 45"
                                                error={errors.tinggi_cm}
                                            />

                                            <FieldForm
                                                id="verifikasi-kategori"
                                                label="Kategori Genangan"
                                                value={kategoriOtomatis}
                                                locked
                                                lockedNote="Otomatis"
                                            />
                                        </div>

                                        <FieldForm
                                            id="verifikasi-prioritas"
                                            label="Prioritas"
                                            type="select"
                                            value={data.prioritas}
                                            onChange={(e) => setData('prioritas', e.target.value)}
                                            options={[
                                                { value: '', label: 'Pilih Prioritas' },
                                                { value: 'tinggi', label: 'Tinggi' },
                                                { value: 'sedang', label: 'Sedang' },
                                                { value: 'rendah', label: 'Rendah' },
                                            ]}
                                            error={errors.prioritas}
                                        />

                                        <FieldForm
                                            id="verifikasi-catatan"
                                            label="Catatan Admin (Opsional)"
                                            type="textarea"
                                            maxLength={200}
                                            value={data.catatan_admin}
                                            onChange={(e) =>
                                                setData('catatan_admin', e.target.value)
                                            }
                                            placeholder="Tambahkan catatan verifikasi..."
                                            error={errors.catatan_admin}
                                        />
                                    </div>
                                </div>
                            </PanelDetail>
                        ) : selectedReportState ? (
                            <div
                                role="status"
                                className="flex flex-col items-center justify-center rounded-card-lg border border-border bg-surface px-8 py-14 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                            >
                                <div className="flex size-12 items-center justify-center rounded-control border border-border bg-surface-soft text-primary">
                                    <ClipboardCheck className="size-6" />
                                </div>
                                <h2 className="mt-5 text-xl font-bold text-text">
                                    {selectedReportState.status === 'tidak_ditemukan'
                                        ? 'Laporan tidak ditemukan'
                                        : 'Laporan sudah diproses'}
                                </h2>
                                <p className="mt-2 max-w-sm text-sm text-text-muted">
                                    {selectedReportState.status === 'tidak_ditemukan'
                                        ? 'Laporan yang diminta tidak tersedia. Periksa kembali daftar laporan menunggu verifikasi.'
                                        : `Status laporan saat ini: ${selectedReportState.statusLabel}. Laporan ini tidak lagi berada dalam antrean verifikasi.`}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => visitFilters({ laporan: '' })}
                                    className="mt-5 text-sm font-semibold text-primary hover:underline"
                                >
                                    Kembali ke daftar verifikasi
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center rounded-card-lg border border-border bg-surface px-8 py-14 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                                <div className="flex size-12 items-center justify-center rounded-control border border-border bg-surface-soft text-primary">
                                    <ClipboardCheck className="size-6" />
                                </div>

                                <h2 className="mt-5 text-xl font-bold text-text">
                                    Belum ada laporan dipilih
                                </h2>
                                <p className="mt-2 max-w-sm text-sm text-text-muted">
                                    Pilih salah satu laporan dari daftar di sebelah kiri untuk
                                    melihat detail dan memverifikasinya.
                                </p>

                                <div className="mt-8 w-full max-w-md divide-y divide-border rounded-card border border-border bg-bg-page px-5 text-left">
                                    {EMPTY_STEPS.map((step) => (
                                        <div
                                            key={step.num}
                                            className="flex items-center gap-3.5 py-3.5"
                                        >
                                            <span className="font-mono text-xs font-bold text-primary">
                                                {step.num}
                                            </span>
                                            <span className="text-sm font-medium text-text">
                                                {step.text}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <DialogKonfirmasi
                open={deleteDialogOpen && Boolean(selectedReport)}
                title="Hapus Laporan?"
                message="Laporan berikut akan dihapus permanen beserta fotonya dan tidak dapat dikembalikan."
                summary={
                    selectedReport
                        ? {
                              title: selectedReport.nama_lokasi,
                              subtitle: `${selectedReport.kode} · ${selectedReport.pelapor}`,
                          }
                        : null
                }
                loading={deleting}
                onCancel={() => setDeleteDialogOpen(false)}
                onConfirm={handleConfirmDelete}
            />
        </AdminLayout>
    );
}
