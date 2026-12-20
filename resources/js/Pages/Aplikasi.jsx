import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import Button from '@/Components/UI/Button';

const POIN_FITUR = [
    {
        nomor: '01',
        teks: 'Pantau hotspot genangan terdekat',
    },
    {
        nomor: '02',
        teks: 'Dapatkan rute aman yang menghindari genangan',
    },
    {
        nomor: '03',
        teks: 'Lapor dengan foto dan GPS dalam tiga langkah',
    },
];

export default function Aplikasi() {
    // TODO: Ganti tautan unduh iOS dan Android saat aplikasi mobile sudah rilis.
    const iosDownloadUrl = '#todo-ios';
    const androidDownloadUrl = '#todo-android';

    return (
        <PublicLayout activeNav="aplikasi">
            <Head title="Aplikasi Mobile" />

            <section className="bg-surface-soft">
                <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-4 py-12 sm:px-8 lg:grid-cols-12 lg:px-16 lg:py-20">
                    {/* Kolom kiri: Teks & tombol unduh */}
                    <div className="flex flex-col items-start gap-5 lg:col-span-6">
                        <p className="font-mono text-xs font-medium tracking-[0.08em] text-primary">
                            APLIKASI MOBILE
                        </p>

                        <h1 className="max-w-[520px] text-3xl font-bold leading-tight tracking-[-0.02em] text-text-public sm:text-[40px] sm:leading-[48px]">
                            Pantau genangan dan temukan rute aman, dari ponsel.
                        </h1>

                        <p className="max-w-[500px] text-[17px] leading-[28px] text-text-muted">
                            Aplikasi GenangMap untuk iOS dan Android menampilkan titik genangan
                            terdekat, menyarankan rute yang aman dilalui, dan memudahkan Anda
                            mengirim laporan lengkap dengan foto dan lokasi GPS.
                        </p>

                        <div className="w-full max-w-[500px] border-t border-border">
                            {POIN_FITUR.map((item) => (
                                <div
                                    key={item.nomor}
                                    className="flex items-center gap-3.5 border-b border-border py-3"
                                >
                                    <span className="font-mono text-xs font-medium text-primary">
                                        {item.nomor}
                                    </span>
                                    <span className="text-[15px] font-medium text-text-public">
                                        {item.teks}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Button
                                href={iosDownloadUrl}
                                variant="primary"
                                onClick={(e) => e.preventDefault()}
                                title="TODO: tautan unduh iOS belum tersedia"
                            >
                                Unduh untuk iOS
                            </Button>
                            <Button
                                href={androidDownloadUrl}
                                variant="primary"
                                onClick={(e) => e.preventDefault()}
                                title="TODO: tautan unduh Android belum tersedia"
                            >
                                Unduh untuk Android
                            </Button>
                        </div>
                    </div>

                    {/* Kolom kanan: Gambar mockup ponsel dari public/images */}
                    <div className="flex flex-col items-center justify-center gap-4 sm:flex-row lg:col-span-6 lg:justify-end">
                        <img
                            src="/images/Peta%20Genangan.png"
                            alt="Tampilan aplikasi mobile GenangMap: Peta Genangan"
                            className="h-auto w-[260px] object-contain sm:w-[270px] lg:w-[290px]"
                        />
                        <img
                            src="/images/Rute%20Aman.png"
                            alt="Tampilan aplikasi mobile GenangMap: Rute Aman"
                            className="h-auto w-[260px] object-contain sm:w-[270px] lg:w-[290px]"
                        />
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
