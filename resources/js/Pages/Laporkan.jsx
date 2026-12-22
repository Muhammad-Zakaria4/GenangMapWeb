import { useEffect, useRef, useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    LocateFixed,
    MapPin,
    Send,
    ShieldCheck,
    Upload,
    X,
} from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import Button from '@/Components/UI/Button';
import LocationPickerMap from '@/Components/Map/LocationPickerMap';

const STEPS = [
    {
        num: '01',
        title: 'Tandai lokasi',
        desc: 'Pilih titik di peta atau gunakan lokasi Anda saat ini.',
    },
    {
        num: '02',
        title: 'Unggah foto',
        desc: 'Sertakan foto agar kondisi lapangan mudah dinilai.',
    },
    {
        num: '03',
        title: 'Kirim dan pantau',
        desc: 'Laporan diverifikasi admin sebelum tampil di peta.',
    },
];

export default function Laporkan() {
    const { flash } = usePage().props;
    const lokasiInputRef = useRef(null);
    const fileInputRef = useRef(null);

    const [previewUrl, setPreviewUrl] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [geoMessage, setGeoMessage] = useState('');
    const [locating, setLocating] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        nama_lokasi: '',
        lat: '',
        lng: '',
        foto: null,
        deskripsi: '',
        website: '',
    });

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleFileSelect = (file) => {
        if (!file) return;
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setData('foto', file);
        clearErrors('foto');
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleRemoveFile = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(null);
        setData('foto', null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleLocateMe = () => {
        if (!navigator.geolocation) {
            setGeoMessage('Browser Anda tidak mendukung geolokasi.');
            return;
        }

        setLocating(true);
        setGeoMessage('');

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLocating(false);
                setData((prev) => ({
                    ...prev,
                    lat: pos.coords.latitude.toFixed(6),
                    lng: pos.coords.longitude.toFixed(6),
                }));
                clearErrors('lat', 'lng');
            },
            () => {
                setLocating(false);
                setGeoMessage('Tidak dapat mengambil lokasi. Pastikan izin lokasi diaktifkan.');
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/laporkan', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                handleRemoveFile();
            },
        });
    };

    return (
        <PublicLayout activeNav="laporkan">
            <Head title="Laporkan Banjir" />

            <section className="bg-surface-soft">
                <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-start gap-12 px-4 py-12 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-16 lg:py-20">
                    {/* Kolom kiri: Ajakan & 3 langkah */}
                    <div className="flex flex-col items-start gap-6 lg:col-span-5">
                        <p className="text-[13px] font-bold tracking-[0.1em] text-primary">
                            LAPORKAN BANJIR
                        </p>

                        <h1 className="text-3xl font-bold leading-tight tracking-[-0.02em] text-text-public sm:text-[40px] sm:leading-[46px]">
                            Melihat genangan? Laporkan dalam hitungan menit.
                        </h1>

                        <p className="max-w-[480px] text-base leading-[25px] text-text-muted">
                            Laporan Anda membantu petugas menilai kondisi dan memberi peringatan
                            lebih cepat kepada warga sekitar.
                        </p>

                        <div className="w-full border-b border-border">
                            {STEPS.map((step) => (
                                <div
                                    key={step.num}
                                    className="flex items-start gap-5 border-t border-border py-[18px]"
                                >
                                    <span className="w-7 shrink-0 text-sm font-bold tracking-wider text-primary">
                                        {step.num}
                                    </span>
                                    <div className="flex flex-col gap-1">
                                        <h2 className="text-[17px] font-semibold text-text-public">
                                            {step.title}
                                        </h2>
                                        <p className="text-[14.5px] text-text-muted">{step.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Button
                            variant="primary"
                            icon={AlertTriangle}
                            onClick={() => lokasiInputRef.current?.focus()}
                            className="h-[54px]"
                        >
                            Laporkan Banjir
                        </Button>
                    </div>

                    {/* Kolom kanan: Kartu Formulir */}
                    <div className="rounded-[24px] border border-border bg-surface p-6 shadow-popup sm:p-8 lg:col-span-7">
                        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                            <div className="flex flex-col gap-1">
                                <h2 className="text-[22px] font-bold tracking-tight text-text-public">
                                    Formulir Laporan Genangan
                                </h2>
                                <p className="text-sm text-text-muted">
                                    Isi data singkat berikut. Kolom bertanda * wajib diisi.
                                </p>
                            </div>

                            {flash?.success && (
                                <div
                                    role="status"
                                    className="flex items-start gap-3 rounded-card border border-ringan/30 bg-ringan-tint p-4 text-ringan-text"
                                >
                                    <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
                                    <div className="flex flex-col gap-0.5 text-sm">
                                        <p className="font-semibold">{flash.success}</p>
                                        {flash.kode && (
                                            <p className="font-mono text-xs">
                                                Kode laporan: {flash.kode}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Honeypot anti-spam */}
                            <div className="sr-only" aria-hidden="true">
                                <label htmlFor="website">Kosongkan kolom ini</label>
                                <input
                                    id="website"
                                    name="website"
                                    type="text"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={data.website}
                                    onChange={(e) => setData('website', e.target.value)}
                                />
                            </div>

                            {/* Lokasi * */}
                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor="nama_lokasi"
                                    className="text-sm font-semibold text-text-public"
                                >
                                    Lokasi *
                                </label>
                                <div className="relative flex h-12 items-center rounded-control border-[1.5px] border-border bg-surface px-3.5 focus-within:border-primary">
                                    <MapPin className="mr-2.5 size-[18px] shrink-0 text-text-muted" />
                                    <input
                                        ref={lokasiInputRef}
                                        id="nama_lokasi"
                                        type="text"
                                        value={data.nama_lokasi}
                                        onChange={(e) => setData('nama_lokasi', e.target.value)}
                                        placeholder="Nama jalan atau patokan lokasi"
                                        className="w-full bg-transparent text-sm text-text-public placeholder:text-text-placeholder focus:outline-none"
                                    />
                                </div>
                                {errors.nama_lokasi && (
                                    <p className="text-xs font-medium text-berat-text">
                                        {errors.nama_lokasi}
                                    </p>
                                )}
                            </div>

                            {/* Koordinat * */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-text-public">
                                    Koordinat *
                                </label>
                                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center lg:flex-col lg:items-stretch 2xl:flex-row 2xl:items-center">
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={data.lat}
                                        onChange={(e) => setData('lat', e.target.value)}
                                        placeholder="Lat: -3.3195"
                                        aria-label="Latitude"
                                        className="h-12 min-w-0 flex-1 rounded-control border-[1.5px] border-border bg-surface px-3.5 text-sm text-text-public placeholder:text-text-placeholder focus:border-primary focus:outline-none"
                                    />
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={data.lng}
                                        onChange={(e) => setData('lng', e.target.value)}
                                        placeholder="Lon: 114.5903"
                                        aria-label="Longitude"
                                        className="h-12 min-w-0 flex-1 rounded-control border-[1.5px] border-border bg-surface px-3.5 text-sm text-text-public placeholder:text-text-placeholder focus:border-primary focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleLocateMe}
                                        disabled={locating}
                                        className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control border-[1.5px] border-border bg-surface px-5 text-[15px] font-semibold text-text-public transition-colors hover:bg-surface-soft disabled:opacity-60"
                                    >
                                        <LocateFixed className="size-[19px] shrink-0" />
                                        <span>{locating ? 'Mencari...' : 'Lokasi Saya'}</span>
                                    </button>
                                </div>

                                {(errors.lat || errors.lng || geoMessage) && (
                                    <div className="flex flex-col gap-0.5 text-xs font-medium text-berat-text">
                                        {errors.lat && <p>{errors.lat}</p>}
                                        {errors.lng && <p>{errors.lng}</p>}
                                        {geoMessage && <p>{geoMessage}</p>}
                                    </div>
                                )}

                                <LocationPickerMap
                                    lat={data.lat}
                                    lng={data.lng}
                                    onChange={(newLat, newLng) => {
                                        setData((prev) => ({
                                            ...prev,
                                            lat: newLat,
                                            lng: newLng,
                                        }));
                                        clearErrors('lat', 'lng');
                                    }}
                                />
                            </div>

                            {/* Foto genangan * */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-text-public">
                                    Foto genangan *
                                </label>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    className="hidden"
                                    onChange={(e) => handleFileSelect(e.target.files?.[0])}
                                />

                                {previewUrl ? (
                                    <div className="relative overflow-hidden rounded-[14px] border border-border bg-surface-soft">
                                        <img
                                            src={previewUrl}
                                            alt="Pratinjau foto genangan"
                                            className="h-48 w-full object-cover"
                                        />
                                        <div className="flex items-center justify-between border-t border-border bg-surface px-4 py-2.5 text-xs">
                                            <span className="truncate font-medium text-text-public">
                                                {data.foto?.name}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={handleRemoveFile}
                                                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-berat-text hover:underline"
                                            >
                                                <X className="size-3.5" />
                                                <span>Hapus</span>
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => fileInputRef.current?.click()}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                fileInputRef.current?.click();
                                            }
                                        }}
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setIsDragging(true);
                                        }}
                                        onDragLeave={() => setIsDragging(false)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setIsDragging(false);
                                            handleFileSelect(e.dataTransfer.files?.[0]);
                                        }}
                                        className={`flex h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-dashed px-4 text-center transition-colors ${
                                            isDragging
                                                ? 'border-primary bg-primary-tint'
                                                : 'border-primary bg-surface-soft hover:bg-primary-tint/50'
                                        }`}
                                    >
                                        <div className="flex size-10 items-center justify-center rounded-full bg-primary-tint text-primary">
                                            <Upload className="size-5" />
                                        </div>
                                        <p className="text-sm font-medium text-text-public">
                                            Tarik foto ke sini atau klik untuk memilih
                                        </p>
                                        <p className="text-xs text-text-muted">
                                            JPG atau PNG, maksimal 5 MB
                                        </p>
                                    </div>
                                )}

                                {errors.foto && (
                                    <p className="text-xs font-medium text-berat-text">
                                        {errors.foto}
                                    </p>
                                )}
                            </div>

                            {/* Deskripsi kejadian * */}
                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor="deskripsi"
                                    className="text-sm font-semibold text-text-public"
                                >
                                    Deskripsi kejadian *
                                </label>
                                <div className="flex flex-col rounded-control border-[1.5px] border-border bg-surface px-3.5 py-3 focus-within:border-primary">
                                    <textarea
                                        id="deskripsi"
                                        rows={3}
                                        maxLength={300}
                                        value={data.deskripsi}
                                        onChange={(e) => setData('deskripsi', e.target.value)}
                                        placeholder="Ceritakan kondisi: ketinggian air, penyebab, dan arus…"
                                        className="w-full resize-none bg-transparent text-sm text-text-public placeholder:text-text-placeholder focus:outline-none"
                                    />
                                    <div className="mt-1 flex justify-end">
                                        <span className="text-xs text-text-placeholder">
                                            {data.deskripsi.length}/300
                                        </span>
                                    </div>
                                </div>
                                {errors.deskripsi && (
                                    <p className="text-xs font-medium text-berat-text">
                                        {errors.deskripsi}
                                    </p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                icon={Send}
                                disabled={processing}
                                className="h-[52px] w-full"
                            >
                                {processing ? 'Mengirim Laporan...' : 'Kirim Laporan'}
                            </Button>

                            <div className="flex items-center justify-center gap-2 text-[13px] text-text-muted">
                                <ShieldCheck className="size-4 shrink-0" />
                                <span>Laporan diverifikasi petugas sebelum ditampilkan di peta.</span>
                            </div>
                        </form>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
