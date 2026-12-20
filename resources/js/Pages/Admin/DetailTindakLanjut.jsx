import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    MapPin,
    Pencil,
} from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import BadgeStatus from '@/Components/Admin/BadgeStatus';
import FieldForm from '@/Components/Admin/FieldForm';
import GaleriFoto from '@/Components/Admin/GaleriFoto';
import LinimasaRiwayat from '@/Components/Admin/LinimasaRiwayat';
import Button from '@/Components/UI/Button';

export default function DetailTindakLanjut({
    tindakLanjut,
    laporan,
    riwayat = [],
}) {
    const { flash } = usePage().props;
    const isSelesai = tindakLanjut.status === 'selesai';

    const handleMarkComplete = () => {
        router.post(
            `/admin/tindak-lanjut/${tindakLanjut.id}/selesai`,
            {},
            { preserveScroll: true }
        );
    };

    return (
        <AdminLayout activeMenu="tindak-lanjut">
            <Head title="Detail Tindak Lanjut" />

            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <Link
                        href="/admin/tindak-lanjut"
                        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-text-muted hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        <span>Kembali ke Daftar</span>
                    </Link>

                    <h1 className="text-[32px] font-bold tracking-tight text-text">
                        Detail Tindak Lanjut
                    </h1>
                    <p className="text-base text-text-muted">
                        Kelola proses penanganan laporan genangan yang telah diverifikasi.
                    </p>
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

                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
                    {/* Kolom kiri: Informasi Laporan & Foto */}
                    <section className="flex flex-col gap-5 rounded-card-lg border border-border bg-surface p-6 shadow-card xl:col-span-6">
                        <h2 className="text-base font-bold text-text">
                            Informasi Laporan &amp; Foto
                        </h2>

                        <GaleriFoto photos={laporan.photos ?? []} showCounter />

                        <div className="flex flex-col gap-2 border-b border-border pb-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-xl font-bold text-text">
                                    {laporan.nama_lokasi}
                                </h3>
                                <BadgeStatus status={tindakLanjut.status} />
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                                <span className="inline-flex items-center gap-1">
                                    <Calendar className="size-3.5 text-primary" />
                                    {laporan.waktu_laporan}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <MapPin className="size-3.5 text-primary" />
                                    {laporan.kecamatan}
                                </span>
                            </div>
                        </div>

                        {/* Blok Informasi Lokasi */}
                        <div className="flex flex-col gap-2.5">
                            <h3 className="text-sm font-bold text-text">Informasi Lokasi</h3>
                            <dl className="divide-y divide-border rounded-control border border-border px-4 text-sm">
                                <div className="flex justify-between gap-4 py-2.5">
                                    <dt className="text-text-muted">Lokasi</dt>
                                    <dd className="text-right font-medium text-text">
                                        {laporan.nama_lokasi}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4 py-2.5">
                                    <dt className="text-text-muted">Kecamatan</dt>
                                    <dd className="font-medium text-text">{laporan.kecamatan}</dd>
                                </div>
                                <div className="flex justify-between gap-4 py-2.5">
                                    <dt className="text-text-muted">Tinggi Genangan</dt>
                                    <dd className="font-semibold text-text">
                                        {laporan.tinggi_cm !== null &&
                                        laporan.tinggi_cm !== undefined
                                            ? `${laporan.tinggi_cm} cm`
                                            : '—'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4 py-2.5">
                                    <dt className="text-text-muted">Waktu Laporan</dt>
                                    <dd className="text-right text-text">
                                        {laporan.waktu_laporan}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4 py-2.5">
                                    <dt className="text-text-muted">ID Laporan</dt>
                                    <dd className="font-mono text-xs font-semibold text-primary">
                                        {laporan.kode}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {/* Blok Informasi Pelapor */}
                        <div className="flex flex-col gap-2.5">
                            <h3 className="text-sm font-bold text-text">Informasi Pelapor</h3>
                            <dl className="divide-y divide-border rounded-control border border-border px-4 text-sm">
                                <div className="flex justify-between gap-4 py-2.5">
                                    <dt className="text-text-muted">Nama</dt>
                                    <dd className="font-medium text-text">
                                        {laporan.nama_pelapor}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4 py-2.5">
                                    <dt className="text-text-muted">Kontak</dt>
                                    <dd className="text-text">{laporan.kontak_pelapor}</dd>
                                </div>
                                {laporan.aplikasi && (
                                    <div className="flex justify-between gap-4 py-2.5">
                                        <dt className="text-text-muted">Aplikasi</dt>
                                        <dd className="text-text">{laporan.aplikasi}</dd>
                                    </div>
                                )}
                                <div className="flex justify-between gap-4 py-2.5">
                                    <dt className="text-text-muted">Metode Laporan</dt>
                                    <dd className="font-medium text-text">
                                        {laporan.metode_laporan}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </section>

                    {/* Kolom kanan: Panel Informasi Tindak Lanjut */}
                    <section className="flex flex-col gap-5 rounded-card-lg border border-border bg-surface p-6 shadow-card xl:col-span-6">
                        <h2 className="text-base font-bold text-text">
                            Informasi Tindak Lanjut
                        </h2>

                        <div className="flex flex-col gap-4">
                            <FieldForm
                                id="tl-penyebab"
                                label="Penyebab Dugaan"
                                type="select"
                                value={tindakLanjut.penyebab_dugaan}
                                options={[
                                    {
                                        value: tindakLanjut.penyebab_dugaan,
                                        label: tindakLanjut.penyebab_dugaan,
                                    },
                                ]}
                                locked
                                lockedNote=""
                            />
                            <FieldForm
                                id="tl-jenis"
                                label="Jenis Tindak Lanjut"
                                type="select"
                                value={tindakLanjut.jenis_tindak_lanjut}
                                options={[
                                    {
                                        value: tindakLanjut.jenis_tindak_lanjut,
                                        label: tindakLanjut.jenis_tindak_lanjut,
                                    },
                                ]}
                                locked
                                lockedNote=""
                            />
                            <FieldForm
                                id="tl-prioritas"
                                label="Prioritas"
                                type="select"
                                value={tindakLanjut.prioritas}
                                options={[
                                    {
                                        value: tindakLanjut.prioritas,
                                        label:
                                            tindakLanjut.prioritas.charAt(0).toUpperCase() +
                                            tindakLanjut.prioritas.slice(1),
                                    },
                                ]}
                                locked
                                lockedNote=""
                            />
                            <FieldForm
                                id="tl-pj"
                                label="Penanggung Jawab"
                                type="select"
                                value={tindakLanjut.penanggung_jawab}
                                options={[
                                    {
                                        value: tindakLanjut.penanggung_jawab,
                                        label: tindakLanjut.penanggung_jawab,
                                    },
                                ]}
                                locked
                                lockedNote=""
                            />
                            <FieldForm
                                id="tl-instansi"
                                label="Instansi"
                                type="select"
                                value={tindakLanjut.instansi}
                                options={[
                                    {
                                        value: tindakLanjut.instansi,
                                        label: tindakLanjut.instansi,
                                    },
                                ]}
                                locked
                                lockedNote=""
                            />
                            <FieldForm
                                id="tl-catatan"
                                label="Catatan Admin"
                                type="textarea"
                                maxLength={300}
                                value={tindakLanjut.catatan_admin}
                                locked
                                lockedNote=""
                            />
                        </div>

                        <div className="border-t border-border pt-5">
                            <h3 className="mb-4 text-sm font-bold text-text">Riwayat Status</h3>
                            <LinimasaRiwayat items={riwayat} />
                        </div>

                        <div className="flex items-center gap-3 border-t border-border pt-5">
                            <Button
                                href={`/admin/tindak-lanjut/${tindakLanjut.id}/ubah`}
                                variant="outline"
                                size="sm"
                                icon={Pencil}
                                className="flex-1"
                            >
                                Ubah Data
                            </Button>
                            <Button
                                variant="primary"
                                size="sm"
                                icon={CheckCircle2}
                                disabled={isSelesai}
                                onClick={handleMarkComplete}
                                className="flex-1 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSelesai ? 'Sudah Selesai' : 'Tandai Selesai'}
                            </Button>
                        </div>
                    </section>
                </div>
            </div>
        </AdminLayout>
    );
}

