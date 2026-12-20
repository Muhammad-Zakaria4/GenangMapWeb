import { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ChevronDown, Search } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import DropzoneFoto from '@/Components/Admin/DropzoneFoto';
import FieldForm from '@/Components/Admin/FieldForm';
import Button from '@/Components/UI/Button';

const STATUS_OPTIONS = [
    { value: 'masuk-prioritas', label: 'Masuk Prioritas' },
    { value: 'dalam-tindak-lanjut', label: 'Dalam Tindak Lanjut' },
    { value: 'monitoring', label: 'Monitoring' },
    { value: 'selesai', label: 'Selesai' },
];

const PRIORITAS_OPTIONS = [
    { value: 'tinggi', label: 'Tinggi' },
    { value: 'sedang', label: 'Sedang' },
    { value: 'rendah', label: 'Rendah' },
];

export default function FormTindakLanjut({
    tindakLanjut = null,
    availableReports = [],
    masterOptions = { penyebab: [], jenis: [], instansi: [], penanggungJawab: [] },
}) {
    const isEdit = Boolean(tindakLanjut);

    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [reportQuery, setReportQuery] = useState('');
    const dropdownRef = useRef(null);

    const [photoItems, setPhotoItems] = useState(
        (tindakLanjut?.fotos ?? []).map((f) => ({
            id: f.id,
            path: f.path,
            url: f.url,
            name: f.name,
            file: null,
        }))
    );

    const { data, setData, post, processing, errors } = useForm({
        _method: isEdit ? 'PUT' : 'POST',
        genangan_id: tindakLanjut?.genangan_id ? String(tindakLanjut.genangan_id) : '',
        penyebab_dugaan: tindakLanjut?.penyebab_dugaan ?? (masterOptions.penyebab[0] ?? ''),
        jenis_tindak_lanjut: tindakLanjut?.jenis_tindak_lanjut ?? (masterOptions.jenis[0] ?? ''),
        prioritas: tindakLanjut?.prioritas ?? 'sedang',
        penanggung_jawab:
            tindakLanjut?.penanggung_jawab ?? (masterOptions.penanggungJawab[0] ?? ''),
        instansi: tindakLanjut?.instansi ?? (masterOptions.instansi[0] ?? ''),
        status: tindakLanjut?.status ?? 'dalam-tindak-lanjut',
        catatan_admin: tindakLanjut?.catatan_admin ?? '',
        foto: [],
        existing_fotos: (tindakLanjut?.fotos ?? []).map((f) => f.path),
    });

    const selectedReport = useMemo(() => {
        if (isEdit) return null;
        return availableReports.find((r) => String(r.id) === String(data.genangan_id)) ?? null;
    }, [isEdit, availableReports, data.genangan_id]);

    const filteredReports = useMemo(() => {
        const q = reportQuery.trim().toLowerCase();
        if (!q) return availableReports;
        return availableReports.filter(
            (r) =>
                r.label.toLowerCase().includes(q) ||
                r.kecamatan.toLowerCase().includes(q)
        );
    }, [availableReports, reportQuery]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        return () => {
            photoItems.forEach((p) => {
                if (p.url?.startsWith('blob:')) {
                    URL.revokeObjectURL(p.url);
                }
            });
        };
    }, []);

    const syncFormPhotos = (nextItems) => {
        setPhotoItems(nextItems);
        setData((prev) => ({
            ...prev,
            existing_fotos: nextItems.filter((p) => p.path).map((p) => p.path),
            foto: nextItems.filter((p) => p.file).map((p) => p.file),
        }));
    };

    const handleAddPhotos = (files) => {
        const added = files.map((file, idx) => ({
            id: `new-${Date.now()}-${idx}`,
            path: null,
            url: URL.createObjectURL(file),
            name: file.name,
            file,
        }));
        syncFormPhotos([...photoItems, ...added].slice(0, 5));
    };

    const handleRemovePhoto = (index) => {
        const target = photoItems[index];
        if (target?.url?.startsWith('blob:')) {
            URL.revokeObjectURL(target.url);
        }
        syncFormPhotos(photoItems.filter((_, i) => i !== index));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? `/admin/tindak-lanjut/${tindakLanjut.id}`
            : '/admin/tindak-lanjut';
        post(url, { forceFormData: true });
    };

    const fotoError =
        errors.foto ||
        Object.entries(errors).find(([key]) => key.startsWith('foto.'))?.[1] ||
        null;

    return (
        <AdminLayout activeMenu="tindak-lanjut">
            <Head title={isEdit ? 'Ubah Tindak Lanjut' : 'Tambah Tindak Lanjut'} />

            <div className="mx-auto flex max-w-[980px] flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <Link
                        href="/admin/tindak-lanjut"
                        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-text-muted hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        <span>Kembali ke Daftar</span>
                    </Link>

                    <h1 className="text-[32px] font-bold tracking-tight text-text">
                        {isEdit ? 'Ubah Tindak Lanjut' : 'Tambah Tindak Lanjut'}
                    </h1>
                    <p className="text-base text-text-muted">
                        {isEdit
                            ? `Perbarui data penanganan untuk laporan ${tindakLanjut.kode}.`
                            : 'Isi data penanganan untuk laporan genangan yang telah diverifikasi.'}
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-6 rounded-card-lg border border-border bg-surface p-6 shadow-card sm:p-8"
                >
                    <h2 className="border-b border-border pb-3 text-base font-bold text-text">
                        Informasi Tindak Lanjut
                    </h2>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {/* Laporan Terverifikasi */}
                        {isEdit ? (
                            <FieldForm
                                id="laporan_terverifikasi"
                                label="Laporan Terverifikasi"
                                value={tindakLanjut.laporan_label}
                                locked
                                lockedNote=""
                            />
                        ) : (
                            <div ref={dropdownRef} className="relative flex flex-col gap-1.5">
                                <label
                                    htmlFor="laporan_terverifikasi_btn"
                                    className="text-sm font-semibold text-text"
                                >
                                    Laporan Terverifikasi
                                </label>
                                <button
                                    id="laporan_terverifikasi_btn"
                                    type="button"
                                    onClick={() => setDropdownOpen((prev) => !prev)}
                                    className={`flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-control border border-border bg-surface px-3.5 text-left text-sm focus:border-primary focus:outline-none ${
                                        selectedReport ? 'text-text' : 'text-text-placeholder'
                                    }`}
                                >
                                    <span className="truncate">
                                        {selectedReport
                                            ? selectedReport.label
                                            : 'Pilih laporan yang telah diverifikasi'}
                                    </span>
                                    <ChevronDown className="size-4 shrink-0 text-text-muted" />
                                </button>

                                {dropdownOpen && (
                                    <div className="absolute left-0 right-0 top-[74px] z-30 overflow-hidden rounded-card border border-border bg-surface shadow-popup">
                                        <div className="flex items-center border-b border-border px-3 py-2">
                                            <Search className="mr-2 size-4 shrink-0 text-text-muted" />
                                            <input
                                                type="search"
                                                value={reportQuery}
                                                onChange={(e) => setReportQuery(e.target.value)}
                                                placeholder="Cari kode atau nama jalan..."
                                                className="w-full bg-transparent text-xs text-text placeholder:text-text-placeholder focus:outline-none"
                                            />
                                        </div>

                                        <div className="max-h-56 overflow-y-auto py-1">
                                            {filteredReports.map((r) => (
                                                <button
                                                    key={r.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setData('genangan_id', String(r.id));
                                                        setDropdownOpen(false);
                                                        setReportQuery('');
                                                    }}
                                                    className={`flex w-full cursor-pointer flex-col px-3.5 py-2 text-left text-xs transition-colors hover:bg-surface-soft ${
                                                        String(r.id) === String(data.genangan_id)
                                                            ? 'bg-primary-tint/50'
                                                            : ''
                                                    }`}
                                                >
                                                    <span className="font-semibold text-text">
                                                        {r.label}
                                                    </span>
                                                    <span className="text-[11px] text-text-muted">
                                                        {r.kecamatan}
                                                    </span>
                                                </button>
                                            ))}

                                            {filteredReports.length === 0 && (
                                                <p className="px-3.5 py-4 text-center text-xs text-text-muted">
                                                    Tidak ada laporan tersedia.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {errors.genangan_id && (
                                    <p className="text-xs font-medium text-berat-text">
                                        {errors.genangan_id}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Kecamatan terkunci */}
                        <FieldForm
                            id="kecamatan"
                            label="Kecamatan"
                            value={isEdit ? tindakLanjut.kecamatan : (selectedReport?.kecamatan ?? '')}
                            placeholder="Terisi otomatis dari laporan"
                            locked
                            lockedNote="Terisi otomatis dari laporan"
                        />

                        {/* Penyebab Dugaan & Jenis Tindak Lanjut */}
                        <FieldForm
                            id="penyebab_dugaan"
                            label="Penyebab Dugaan"
                            type="select"
                            value={data.penyebab_dugaan}
                            onChange={(e) => setData('penyebab_dugaan', e.target.value)}
                            options={masterOptions.penyebab.map((opt) => ({
                                value: opt,
                                label: opt,
                            }))}
                            error={errors.penyebab_dugaan}
                        />

                        <FieldForm
                            id="jenis_tindak_lanjut"
                            label="Jenis Tindak Lanjut"
                            type="select"
                            value={data.jenis_tindak_lanjut}
                            onChange={(e) => setData('jenis_tindak_lanjut', e.target.value)}
                            options={masterOptions.jenis.map((opt) => ({
                                value: opt,
                                label: opt,
                            }))}
                            error={errors.jenis_tindak_lanjut}
                        />

                        {/* Prioritas & Penanggung Jawab */}
                        <FieldForm
                            id="prioritas"
                            label="Prioritas"
                            type="select"
                            value={data.prioritas}
                            onChange={(e) => setData('prioritas', e.target.value)}
                            options={PRIORITAS_OPTIONS}
                            error={errors.prioritas}
                        />

                        <FieldForm
                            id="penanggung_jawab"
                            label="Penanggung Jawab"
                            type="select"
                            value={data.penanggung_jawab}
                            onChange={(e) => setData('penanggung_jawab', e.target.value)}
                            options={masterOptions.penanggungJawab.map((opt) => ({
                                value: opt,
                                label: opt,
                            }))}
                            error={errors.penanggung_jawab}
                        />

                        {/* Instansi & Status */}
                        <FieldForm
                            id="instansi"
                            label="Instansi"
                            type="select"
                            value={data.instansi}
                            onChange={(e) => setData('instansi', e.target.value)}
                            options={masterOptions.instansi.map((opt) => ({
                                value: opt,
                                label: opt,
                            }))}
                            error={errors.instansi}
                        />

                        <FieldForm
                            id="status"
                            label="Status"
                            type="select"
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            options={STATUS_OPTIONS}
                            error={errors.status}
                        />
                    </div>

                    {/* Foto Lokasi */}
                    <DropzoneFoto
                        label="Foto Lokasi"
                        photos={photoItems}
                        onAdd={handleAddPhotos}
                        onRemove={handleRemovePhoto}
                        maxPhotos={5}
                        error={fotoError}
                    />

                    {/* Catatan */}
                    <FieldForm
                        id="catatan_admin"
                        label="Catatan"
                        type="textarea"
                        maxLength={300}
                        value={data.catatan_admin}
                        onChange={(e) => setData('catatan_admin', e.target.value)}
                        placeholder="Tulis catatan penanganan..."
                        error={errors.catatan_admin}
                    />

                    <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
                        <Button href="/admin/tindak-lanjut" variant="outline" size="sm">
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            size="sm"
                            disabled={processing}
                        >
                            {processing
                                ? 'Menyimpan...'
                                : isEdit
                                  ? 'Simpan Perubahan'
                                  : 'Simpan'}
                        </Button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}

