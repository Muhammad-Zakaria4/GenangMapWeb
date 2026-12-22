import { Head } from '@inertiajs/react';
import { ArrowRight, Phone } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

const TAHAP_EDUKASI = [
    {
        nomor: '01',
        judul: 'Sebelum banjir',
        daftar: [
            'Pantau peta dan peringatan GenangMap secara berkala.',
            'Siapkan tas siaga: dokumen, obat, senter, makanan.',
            'Kenali jalur dan titik evakuasi terdekat.',
            'Pindahkan barang berharga ke tempat tinggi.',
        ],
    },
    {
        nomor: '02',
        judul: 'Saat banjir',
        daftar: [
            'Matikan listrik dan gas sebelum air masuk rumah.',
            'Jangan berjalan atau berkendara melewati genangan.',
            'Menuju tempat yang lebih tinggi dan aman.',
            'Laporkan lokasi genangan melalui GenangMap.',
        ],
    },
    {
        nomor: '03',
        judul: 'Setelah banjir',
        daftar: [
            'Pastikan kondisi aman sebelum kembali ke rumah.',
            'Periksa instalasi listrik sebelum menyalakannya.',
            'Bersihkan rumah dan jaga kebersihan air minum.',
            'Perbarui laporan jika air sudah surut.',
        ],
    },
];

export default function Edukasi() {
    return (
        <PublicLayout activeNav="edukasi">
            <Head title="Edukasi" />

            <section className="bg-surface">
                <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 py-12 sm:px-8 lg:px-16 lg:py-20">
                    {/* Header */}
                    <div className="flex flex-col gap-3">
                        <p className="text-[13px] font-bold tracking-[0.1em] text-primary">
                            EDUKASI
                        </p>
                        <h1 className="max-w-[960px] text-3xl font-bold leading-tight tracking-[-0.02em] text-text-public sm:text-[40px] sm:leading-[46px]">
                            Siap siaga sebelum, saat, dan setelah banjir
                        </h1>
                        <p className="max-w-[640px] text-base text-text-muted">
                            Langkah sederhana untuk menjaga keselamatan diri dan keluarga.
                        </p>
                    </div>

                    {/* Tiga kolom bernomor */}
                    <div className="grid grid-cols-1 gap-10 md:grid-cols-3 lg:gap-12">
                        {TAHAP_EDUKASI.map((tahap) => (
                            <div
                                key={tahap.nomor}
                                className="flex flex-col gap-[18px] border-t-2 border-text-public pt-5"
                            >
                                <div className="flex items-center gap-3 font-bold">
                                    <span className="text-sm tracking-wider text-primary">
                                        {tahap.nomor}
                                    </span>
                                    <h2 className="text-2xl tracking-tight text-text-public">
                                        {tahap.judul}
                                    </h2>
                                </div>

                                <ul className="flex flex-col gap-3.5">
                                    {tahap.daftar.map((item) => (
                                        <li key={item} className="flex items-start gap-3">
                                            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                                            <span className="text-[15px] leading-[23px] text-text-public">
                                                {item}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    {/* Kotak darurat */}
                    <div className="flex flex-col items-start justify-between gap-5 rounded-card-lg border border-primary/10 bg-soft-blue px-6 py-[22px] sm:flex-row sm:items-center sm:px-7">
                        <div className="flex items-start gap-5 sm:items-center">
                            <div className="flex size-[52px] shrink-0 items-center justify-center rounded-[14px] bg-surface text-primary">
                                <Phone className="size-6" />
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <h2 className="text-lg font-bold text-text-public">
                                    Dalam keadaan darurat, hubungi 112
                                </h2>
                                <p className="max-w-[640px] text-sm text-text-muted">
                                    Layanan darurat nasional tersedia 24 jam. Sebutkan lokasi,
                                    kondisi air, dan jumlah orang yang membutuhkan bantuan.
                                </p>
                            </div>
                        </div>

                        <a
                            href="#panduan-lengkap"
                            onClick={(e) => e.preventDefault()}
                            title="TODO: tautan panduan lengkap"
                            className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-semibold text-primary hover:underline"
                        >
                            <span>Panduan lengkap</span>
                            <ArrowRight className="size-[18px] shrink-0" />
                        </a>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}

