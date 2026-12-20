import { useEffect, useMemo, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import FieldForm from '@/Components/Admin/FieldForm';
import DropzoneFoto from '@/Components/Admin/DropzoneFoto';
import Button from '@/Components/UI/Button';

function computeKategori(tinggiCm) {
    if (tinggiCm === '' || tinggiCm === null || tinggiCm === undefined) {
        return '';
    }
    const val = Number(tinggiCm);
    if (!Number.isFinite(val)) return '';
    if (val < 30) return 'Ringan (< 30 cm)';
    if (val <= 70) return 'Sedang (30 - 70 cm)';
    return 'Berat (> 70 cm)';
}

export default function FormLaporan({ kecamatanList = [], laporan = null }) {
    const isEdit = Boolean(laporan);

    const [photoItems, setPhotoItems] = useState(
        (laporan?.fotos ?? []).map((f) => ({
            id: f.id,
            path: f.path,
            url: f.url,
            name: f.name,
            file: null,
        }))
    );

    const { data, setData, post, processing, errors } = useForm({
        _method: isEdit ? 'PUT' : 'POST',
        nama_pelapor: laporan?.nama_pelapor ?? '',
        kontak_pelapor: laporan?.kontak_pelapor ?? '',
        nama_lokasi: laporan?.nama_lokasi ?? '',
        kecamatan_id:
            laporan?.kecamatan_id ??
            (kecamatanList[0]?.id ? String(kecamatanList[0].id) : ''),
        koordinat: laporan?.koordinat ?? '',
        waktu_laporan: laporan?.waktu_laporan ?? new Date().toISOString().slice(0, 16),
        tinggi_cm: laporan?.tinggi_cm ?? '',
        prioritas: laporan?.prioritas ?? '',
        foto: [],
        existing_fotos: (laporan?.fotos ?? []).map((f) => f.path),
        deskripsi: laporan?.deskripsi ?? '',
    });

    const kategoriOtomatis = useMemo(
        () => computeKategori(data.tinggi_cm),
        [data.tinggi_cm]
    );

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
        const url = isEdit ? `/admin/laporan/${laporan.id}` : '/admin/laporan';
        post(url, { forceFormData: true });
    };

    const fotoError =
        errors.foto ||
        Object.entries(errors).find(([key]) => key.startsWith('foto.'))?.[1] ||
        null;

    return (
        <AdminLayout activeMenu="verifikasi">
            <Head title={isEdit ? 'Ubah Laporan' : 'Input Laporan Manual'} />

            <div className="mx-auto flex max-w-[980px] flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <Link
                        href="/admin/verifikasi"
                        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-text-muted hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        <span>Kembali ke Daftar</span>
                    </Link>

                    <h1 className="text-[32px] font-bold tracking-tight text-text">
                        {isEdit ? 'Ubah Laporan' : 'Input Laporan Manual'}
                    </h1>
                    <p className="text-base text-text-muted">
                        {isEdit
                            ? `Perbarui data laporan ${laporan.kode}.`
                            : 'Catat laporan genangan yang diterima di luar aplikasi, misalnya lewat telepon atau petugas lapangan.'}
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-6 rounded-card-lg border border-border bg-surface p-6 shadow-card sm:p-8"
                >
                    <h2 className="border-b border-border pb-3 text-base font-bold text-text">
                        Data Laporan
                    </h2>

                    {/* Dua kolom utama */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <FieldForm
                            id="nama_pelapor"
                            label="Nama Pelapor"
                            value={data.nama_pelapor}
                            onChange={(e) => setData('nama_pelapor', e.target.value)}
                            placeholder="Nama pelapor atau petugas"
                            error={errors.nama_pelapor}
                        />

                        <FieldForm
                            id="kontak_pelapor"
                            label="Kontak Pelapor (Opsional)"
                            value={data.kontak_pelapor}
                            onChange={(e) => setData('kontak_pelapor', e.target.value)}
                            placeholder="Nomor telepon / WhatsApp"
                            error={errors.kontak_pelapor}
                        />

                        <FieldForm
                            id="nama_lokasi"
                            label="Lokasi / Jalan"
                            value={data.nama_lokasi}
                            onChange={(e) => setData('nama_lokasi', e.target.value)}
                            placeholder="Nama jalan atau patokan lokasi"
                            error={errors.nama_lokasi}
                        />

                        <FieldForm
                            id="kecamatan_id"
                            label="Kecamatan"
                            type="select"
                            value={data.kecamatan_id}
                            onChange={(e) => setData('kecamatan_id', e.target.value)}
                            options={kecamatanList.map((kec) => ({
                                value: String(kec.id),
                                label: kec.nama,
                            }))}
                            error={errors.kecamatan_id}
                        />

                        <FieldForm
                            id="koordinat"
                            label="Koordinat"
                            value={data.koordinat}
                            onChange={(e) => setData('koordinat', e.target.value)}
                            placeholder="-3.3195, 114.5903"
                            error={errors.koordinat}
                        />

                        <FieldForm
                            id="waktu_laporan"
                            label="Waktu Laporan"
                            type="datetime-local"
                            value={data.waktu_laporan}
                            onChange={(e) => setData('waktu_laporan', e.target.value)}
                            error={errors.waktu_laporan}
                        />
                    </div>

                    {/* Tiga kolom: Tinggi, Kategori (terkunci otomatis), Prioritas */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                        <FieldForm
                            id="tinggi_cm"
                            label="Tinggi Genangan (cm)"
                            type="number"
                            min={0}
                            max={500}
                            value={data.tinggi_cm}
                            onChange={(e) => setData('tinggi_cm', e.target.value)}
                            placeholder="Contoh: 45"
                            error={errors.tinggi_cm}
                        />

                        <FieldForm
                            id="kategori_otomatis"
                            label="Kategori Genangan"
                            value={kategoriOtomatis}
                            placeholder="Pilih kategori"
                            locked
                            lockedNote="Otomatis"
                        />

                        <FieldForm
                            id="prioritas"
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

                    {/* Deskripsi */}
                    <FieldForm
                        id="deskripsi"
                        label="Deskripsi"
                        type="textarea"
                        maxLength={300}
                        value={data.deskripsi}
                        onChange={(e) => setData('deskripsi', e.target.value)}
                        placeholder="Tuliskan deskripsi kondisi genangan di lokasi..."
                        error={errors.deskripsi}
                    />

                    <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
                        <Button href="/admin/verifikasi" variant="outline" size="sm">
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
                                  : 'Simpan Laporan'}
                        </Button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}

