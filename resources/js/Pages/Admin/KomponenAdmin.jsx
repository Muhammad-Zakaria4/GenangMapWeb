import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { CheckCircle2, ClipboardList, Clock, ShieldAlert } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import Button from '@/Components/UI/Button';
import SeverityBadge from '@/Components/UI/SeverityBadge';
import KartuStatistikAdmin from '@/Components/Admin/KartuStatistikAdmin';
import BadgePrioritas from '@/Components/Admin/BadgePrioritas';
import BadgeStatus from '@/Components/Admin/BadgeStatus';
import BilahFilter from '@/Components/Admin/BilahFilter';
import TabelData from '@/Components/Admin/TabelData';
import FieldForm from '@/Components/Admin/FieldForm';
import DropzoneFoto from '@/Components/Admin/DropzoneFoto';
import DialogKonfirmasi from '@/Components/Admin/DialogKonfirmasi';
import PanelDetail from '@/Components/Admin/PanelDetail';
import GaleriFoto from '@/Components/Admin/GaleriFoto';
import LinimasaRiwayat from '@/Components/Admin/LinimasaRiwayat';
import PemilihTanggal from '@/Components/Admin/PemilihTanggal';

const SAMPLE_ROWS = [
    {
        id: 1,
        kode: 'GM-261220-001',
        lokasi: 'Jl. Veteran Simpang Kuripan',
        kecamatan: 'Banjarmasin Timur',
        prioritas: 'tinggi',
        status: 'dalam-tindak-lanjut',
        tingkat: 'berat',
        thumbnail: null,
    },
    {
        id: 2,
        kode: 'GM-261220-002',
        lokasi: 'Jl. Brigjen H. Hasan Basri',
        kecamatan: 'Banjarmasin Utara',
        prioritas: 'sedang',
        status: 'monitoring',
        tingkat: 'sedang',
        thumbnail: null,
    },
    {
        id: 3,
        kode: 'GM-261220-003',
        lokasi: 'Jl. Jenderal Sudirman',
        kecamatan: 'Banjarmasin Tengah',
        prioritas: 'rendah',
        status: 'selesai',
        tingkat: 'ringan',
        thumbnail: null,
    },
];

const SAMPLE_TIMELINE = [
    {
        id: 1,
        title: 'Laporan Diterima',
        time: '20 Des 2026, 08.15 WITA',
        actor: 'Warga',
        note: 'Foto dan titik koordinat dikirim melalui formulir publik.',
        active: false,
    },
    {
        id: 2,
        title: 'Diverifikasi Petugas',
        time: '20 Des 2026, 08.30 WITA',
        actor: 'Admin Dinas PUPR',
        note: 'Ketinggian air tercatat 85 cm (Genangan Berat).',
        active: false,
    },
    {
        id: 3,
        title: 'Dalam Tindak Lanjut',
        time: '20 Des 2026, 09.00 WITA',
        actor: 'Tim 01 PUPR',
        note: 'Pompa penyedot portabel dikerahkan ke lokasi.',
        active: true,
    },
];

export default function KomponenAdmin() {
    const [filterKec, setFilterKec] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [singleDate, setSingleDate] = useState('2026-06-01');
    const [range, setRange] = useState({ startDate: '2026-06-01', endDate: '2026-06-27' });
    const [perPage, setPerPage] = useState(5);
    const [page, setPage] = useState(1);
    const [textValue, setTextValue] = useState('');
    const [descValue, setDescValue] = useState('');
    const [photos, setPhotos] = useState([]);
    const [dialogOpen, setDialogOpen] = useState(false);

    return (
        <AdminLayout activeMenu="dashboard">
            <Head title="Pratinjau Komponen Admin" />

            <div className="flex flex-col gap-10">
                <div className="border-b border-border pb-5">
                    <p className="font-mono text-xs font-medium tracking-widest text-primary">
                        PRATINJAU KOMPONEN ADMIN
                    </p>
                    <h1 className="mt-1 text-[32px] font-bold tracking-tight text-text">
                        Komponen UI Admin GenangMap
                    </h1>
                    <p className="text-sm text-text-muted">
                        Halaman sementara (khusus admin login) untuk memverifikasi seluruh varian
                        komponen admin.
                    </p>
                </div>

                {/* 1. KartuStatistikAdmin (4 varian warna) */}
                <section className="flex flex-col gap-3">
                    <h2 className="text-lg font-semibold text-text">1. KartuStatistikAdmin</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <KartuStatistikAdmin
                            title="Total Laporan"
                            subtitle="Dibanding bulan lalu"
                            value="51"
                            percentage="+12%"
                            variant="blue"
                            icon={ClipboardList}
                        />
                        <KartuStatistikAdmin
                            title="Menunggu Verifikasi"
                            subtitle="Perlu ditinjau"
                            value="3"
                            percentage="6%"
                            variant="yellow"
                            icon={Clock}
                        />
                        <KartuStatistikAdmin
                            title="Dalam Tindak Lanjut"
                            subtitle="Sedang ditangani"
                            value="14"
                            percentage="27%"
                            variant="blue"
                            icon={ShieldAlert}
                        />
                        <KartuStatistikAdmin
                            title="Selesai Ditangani"
                            subtitle="Surut & normal"
                            value="34"
                            percentage="+18%"
                            variant="green"
                            icon={CheckCircle2}
                        />
                    </div>
                </section>

                {/* 2. BadgePrioritas & BadgeStatus */}
                <section className="flex flex-col gap-3">
                    <h2 className="text-lg font-semibold text-text">
                        2. BadgePrioritas & BadgeStatus
                    </h2>
                    <div className="flex flex-col gap-4 rounded-card-lg border border-border bg-surface p-6 shadow-card">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="mr-2 text-xs font-semibold text-text-muted">
                                Prioritas:
                            </span>
                            <BadgePrioritas prioritas="tinggi" />
                            <BadgePrioritas prioritas="sedang" />
                            <BadgePrioritas prioritas="rendah" />
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="mr-2 text-xs font-semibold text-text-muted">
                                Status Tindak Lanjut:
                            </span>
                            <BadgeStatus status="dalam-tindak-lanjut" />
                            <BadgeStatus status="monitoring" />
                            <BadgeStatus status="masuk-prioritas" />
                            <BadgeStatus status="selesai" />
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="mr-2 text-xs font-semibold text-text-muted">
                                Aktivitas Terbaru:
                            </span>
                            <BadgeStatus status="baru" />
                            <BadgeStatus status="diverifikasi" />
                            <BadgeStatus status="proses" />
                        </div>
                    </div>
                </section>

                {/* 3. BilahFilter & PemilihTanggal */}
                <section className="flex flex-col gap-3">
                    <h2 className="text-lg font-semibold text-text">
                        3. BilahFilter & PemilihTanggal
                    </h2>
                    <BilahFilter
                        filters={[
                            {
                                key: 'kecamatan',
                                label: 'Kecamatan',
                                value: filterKec,
                                onChange: setFilterKec,
                                options: [
                                    { value: '', label: 'Semua Kecamatan' },
                                    { value: 'timur', label: 'Banjarmasin Timur' },
                                    { value: 'utara', label: 'Banjarmasin Utara' },
                                ],
                            },
                            {
                                key: 'status',
                                label: 'Status',
                                value: filterStatus,
                                onChange: setFilterStatus,
                                options: [
                                    { value: '', label: 'Semua Status' },
                                    { value: 'dalam-tindak-lanjut', label: 'Dalam Tindak Lanjut' },
                                    { value: 'selesai', label: 'Selesai' },
                                ],
                            },
                        ]}
                        extra={
                            <>
                                <PemilihTanggal
                                    mode="single"
                                    label="Tanggal"
                                    value={singleDate}
                                    onChange={setSingleDate}
                                    className="min-w-[190px]"
                                />
                                <PemilihTanggal
                                    mode="range"
                                    label="Rentang Tanggal"
                                    startDate={range.startDate}
                                    endDate={range.endDate}
                                    onRangeChange={setRange}
                                    className="min-w-[260px]"
                                />
                            </>
                        }
                        onReset={() => {
                            setFilterKec('');
                            setFilterStatus('');
                        }}
                    />
                </section>

                {/* 4. TabelData & FooterTabel */}
                <section className="flex flex-col gap-3">
                    <h2 className="text-lg font-semibold text-text">
                        4. TabelData & FooterTabel
                    </h2>
                    <TabelData
                        columns={[
                            {
                                key: 'lokasi',
                                subKey: 'kode',
                                label: 'Lokasi',
                                type: 'thumbnail-title',
                            },
                            { key: 'kecamatan', label: 'Kecamatan' },
                            {
                                key: 'tingkat',
                                label: 'Tingkat',
                                render: (row) => <SeverityBadge tingkat={row.tingkat} />,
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
                        ]}
                        rows={SAMPLE_ROWS}
                        onEdit={() => {}}
                        onDelete={() => setDialogOpen(true)}
                        pagination={{
                            from: 1,
                            to: 3,
                            total: 12,
                            current_page: page,
                            last_page: 3,
                            onPageChange: setPage,
                        }}
                        perPage={perPage}
                        onPerPageChange={setPerPage}
                    />
                </section>

                {/* 5. FieldForm & DropzoneFoto */}
                <section className="flex flex-col gap-3">
                    <h2 className="text-lg font-semibold text-text">
                        5. FieldForm & DropzoneFoto
                    </h2>
                    <div className="grid grid-cols-1 gap-5 rounded-card-lg border border-border bg-surface p-6 shadow-card md:grid-cols-2">
                        <FieldForm
                            label="Nama Lokasi"
                            value={textValue}
                            onChange={(e) => setTextValue(e.target.value)}
                            placeholder="Masukkan nama jalan atau patokan"
                        />
                        <FieldForm
                            label="Kecamatan"
                            type="select"
                            value="timur"
                            onChange={() => {}}
                            options={[
                                { value: 'timur', label: 'Banjarmasin Timur' },
                                { value: 'tengah', label: 'Banjarmasin Tengah' },
                            ]}
                        />
                        <FieldForm
                            label="Kode Laporan"
                            value="GM-261220-001"
                            locked
                        />
                        <FieldForm
                            label="Ketinggian Air (cm)"
                            value="85 cm (Genangan Berat)"
                            locked
                        />
                        <FieldForm
                            label="Catatan Penanganan"
                            type="textarea"
                            value={descValue}
                            onChange={(e) => setDescValue(e.target.value)}
                            placeholder="Tulis catatan tindak lanjut..."
                            className="md:col-span-2"
                        />
                        <DropzoneFoto
                            photos={photos}
                            onAdd={(files) => {
                                const mapped = files.map((file, idx) => ({
                                    id: `${Date.now()}-${idx}`,
                                    name: file.name,
                                    url: URL.createObjectURL(file),
                                }));
                                setPhotos((prev) => [...prev, ...mapped]);
                            }}
                            onRemove={(idx) =>
                                setPhotos((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="md:col-span-2"
                        />
                    </div>
                </section>

                {/* 6. PanelDetail, GaleriFoto, LinimasaRiwayat, DialogKonfirmasi */}
                <section className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-text">
                            6. PanelDetail, GaleriFoto, LinimasaRiwayat & DialogKonfirmasi
                        </h2>
                        <Button variant="danger" size="sm" onClick={() => setDialogOpen(true)}>
                            Buka DialogKonfirmasi
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <PanelDetail
                            title="Jl. Veteran Simpang Kuripan"
                            subtitle="GM-261220-001"
                            onEdit={() => {}}
                            onDelete={() => setDialogOpen(true)}
                            onClose={() => {}}
                            footer={
                                <div className="flex justify-end gap-2">
                                    <Button variant="outline" size="sm">
                                        Tutup
                                    </Button>
                                    <Button variant="primary" size="sm">
                                        Simpan
                                    </Button>
                                </div>
                            }
                        >
                            <div className="flex flex-col gap-5">
                                <GaleriFoto photos={photos} />
                                <LinimasaRiwayat items={SAMPLE_TIMELINE} />
                            </div>
                        </PanelDetail>
                    </div>
                </section>
            </div>

            <DialogKonfirmasi
                open={dialogOpen}
                title="Hapus Laporan Genangan?"
                message="Data yang dihapus tidak dapat dikembalikan lagi."
                summary={{
                    title: 'Jl. Veteran Simpang Kuripan',
                    subtitle: 'GM-261220-001 · Banjarmasin Timur',
                }}
                onCancel={() => setDialogOpen(false)}
                onConfirm={() => setDialogOpen(false)}
            />
        </AdminLayout>
    );
}

