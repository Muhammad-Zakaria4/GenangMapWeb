import { useEffect, useMemo, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    BookOpen,
    Droplets,
    List,
    Map,
    MapPin,
    Phone,
    Plus,
    Smartphone,
    Waves,
} from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import Button from '@/Components/UI/Button';
import FilterChip from '@/Components/UI/FilterChip';
import LocationCard from '@/Components/UI/LocationCard';
import StatCard from '@/Components/UI/StatCard';
import FeatureCard from '@/Components/UI/FeatureCard';

const LANGKAH_LAPOR = [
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

const HERO_SLIDES = [
    {
        src: '/images/slides/slide-pengembang-v2.png',
        alt: 'Ilustrasi pengembang sistem pemantauan geospasial GenangMap',
    },
    {
        src: '/images/slides/slide-peta-v2.png',
        alt: 'Ilustrasi peta geografis pemantauan titik genangan Kota Banjarmasin',
    },
    {
        src: '/images/slides/slide-banjir-v2.png',
        alt: 'Ilustrasi cat air pemantauan genangan banjir perkotaan di Kota Banjarmasin',
    },
];

export default function Beranda({
    stats = { aktif: 0, berat: 0, sedang: 0, ringan: 0 },
    latestUpdateWita = null,
    latestReport = null,
    mapItems = [],
    featuredLocations = [],
}) {
    const calloutItems = useMemo(() => {
        const prioritized = [
            ...mapItems.filter((item) => item.tingkat === 'berat'),
            ...mapItems.filter((item) => item.tingkat === 'sedang'),
            ...mapItems.filter((item) => item.tingkat === 'ringan'),
        ];
        return prioritized.slice(0, 5);
    }, [mapItems]);

    const [activeCalloutIdx, setActiveCalloutIdx] = useState(0);
    const activeCallout = calloutItems[activeCalloutIdx] ?? calloutItems[0] ?? null;

    const calloutDotColor =
        activeCallout?.tingkat === 'berat'
            ? 'bg-pin-berat'
            : activeCallout?.tingkat === 'sedang'
              ? 'bg-pin-sedang'
              : 'bg-pin-ringan';

    const calloutTingkatLabel =
        activeCallout?.tingkat === 'berat'
            ? 'Genangan Berat'
            : activeCallout?.tingkat === 'sedang'
              ? 'Genangan Sedang'
              : 'Genangan Ringan';

    const calloutTingkatText =
        activeCallout?.tingkat === 'berat'
            ? 'text-berat-text'
            : activeCallout?.tingkat === 'sedang'
              ? 'text-sedang-text'
              : 'text-ringan-text';

    const [activeSlideIdx, setActiveSlideIdx] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
        }, 5500);

        return () => clearInterval(timer);
    }, [activeSlideIdx]);

    const [selectedTingkat, setSelectedTingkat] = useState('semua');

    const visibleLocations = useMemo(() => {
        if (selectedTingkat === 'semua') {
            return featuredLocations;
        }
        return mapItems
            .filter((item) => item.tingkat === selectedTingkat)
            .slice(0, 6);
    }, [featuredLocations, mapItems, selectedTingkat]);

    return (
        <PublicLayout activeNav="beranda">
            <Head title="Beranda" />

            {/* 1. Hero bergaya editorial GIS modern (inspirasi Felt.com) */}
            <section className="relative overflow-hidden bg-surface">
                <div className="relative mx-auto max-w-[1440px] lg:min-h-[620px]">
                    {/* Slideshow ilustrasi cat air di sisi kanan, transparan menyatu ke latar putih */}
                    <div className="pointer-events-none relative h-[320px] w-full overflow-hidden sm:h-[400px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[58%]">
                        {HERO_SLIDES.map((slide, idx) => {
                            const isActive = idx === activeSlideIdx;
                            return (
                                <img
                                    key={slide.src}
                                    src={slide.src}
                                    alt={slide.alt}
                                    className={`gm-hero-slide absolute inset-0 h-full w-full object-contain object-right lg:pt-8 lg:pr-4 ${
                                        idx === 0 ? 'gm-hero-slide-brand' : ''
                                    } ${isActive ? 'gm-hero-slide-active z-[1]' : 'z-0'}`}
                                />
                            );
                        })}
                        {/* Gradasi pudar sisi kiri (desktop) & bawah (mobile) */}
                        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-surface via-transparent to-transparent lg:bg-gradient-to-r lg:from-surface lg:via-surface/20 lg:to-transparent" />

                        {/* Indikator navigasi manual slideshow */}
                        <div className="pointer-events-auto absolute bottom-4 right-4 z-[3] flex items-center gap-1.5 rounded-pill border border-border/80 bg-surface/90 px-2.5 py-1.5 shadow-card backdrop-blur-sm sm:bottom-6 sm:right-8">
                            {HERO_SLIDES.map((slide, idx) => {
                                const isActive = idx === activeSlideIdx;
                                return (
                                    <button
                                        key={slide.src}
                                        type="button"
                                        onClick={() => setActiveSlideIdx(idx)}
                                        aria-label={`Slide ${idx + 1}`}
                                        className={`h-1.5 cursor-pointer rounded-full transition-[width,background-color] duration-200 ease-out ${
                                            isActive
                                                ? 'w-5 bg-primary'
                                                : 'w-1.5 bg-border hover:bg-text-placeholder'
                                        }`}
                                    />
                                );
                            })}
                        </div>
                    </div>

                    {/* Floating GIS callout card di sudut kiri bawah area ilustrasi (tidak menutupi subjek utama) */}
                    {activeCallout && activeSlideIdx !== 0 && (
                        <div className="pointer-events-auto relative z-20 mx-4 -mt-8 sm:mx-8 lg:absolute lg:bottom-10 lg:left-[48%] lg:mx-0 lg:mt-0">
                            <Link
                                href={`/peta?id=${activeCallout.id}`}
                                className="gm-popup-enter block w-full max-w-[260px] rounded-[12px] border border-border/90 bg-surface/95 p-3.5 shadow-popup backdrop-blur-md transition-[transform,border-color] duration-150 ease-out hover:border-primary/40 active:scale-[0.98]"
                            >
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`size-2 shrink-0 rounded-full ${calloutDotColor}`}
                                    />
                                    <p className="truncate text-[13px] font-semibold text-text-public">
                                        {activeCallout.nama_lokasi}
                                    </p>
                                </div>
                                <dl className="mt-2 space-y-1 text-xs">
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-text-muted">Kecamatan</dt>
                                        <dd className="truncate font-medium text-text-public">
                                            {activeCallout.kecamatan || '—'}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-text-muted">Ketinggian</dt>
                                        <dd className={`font-semibold tabular-nums ${calloutTingkatText}`}>
                                            {activeCallout.tinggi_cm !== null &&
                                            activeCallout.tinggi_cm !== undefined
                                                ? `${activeCallout.tinggi_cm} cm`
                                                : '—'}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-text-muted">Tingkat</dt>
                                        <dd className="font-medium text-text-public">
                                            {calloutTingkatLabel}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-text-muted">Diperbarui</dt>
                                        <dd className="font-normal text-text-muted">
                                            {activeCallout.waktu_relatif || '—'}
                                        </dd>
                                    </div>
                                </dl>
                            </Link>
                        </div>
                    )}

                    {/* Konten teks kiri dengan whitespace luas dan tipografi lebih ringan */}
                    <div className="relative z-10 flex flex-col justify-center gap-6 px-4 pb-12 pt-8 sm:px-8 lg:w-[46%] lg:min-h-[620px] lg:py-20 lg:pl-16 lg:pr-8">
                        <div className="flex flex-col gap-6">
                            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-primary">
                                PEMANTAUAN GENANGAN · BANJARMASIN
                            </p>

                            <h1 className="text-[34px] font-medium leading-[1.1] tracking-[-0.02em] text-text-public sm:text-[46px] lg:text-[52px]">
                                Tahu mana yang tergenang,{' '}
                                <span className="text-primary">sebelum Anda berangkat.</span>
                            </h1>

                            <p className="max-w-[460px] text-[15.5px] font-normal leading-[1.65] text-text-muted">
                                GenangMap menampilkan lokasi, ketinggian, dan tingkat genangan di
                                lima kecamatan Banjarmasin berdasarkan laporan warga yang sudah
                                diverifikasi petugas.
                            </p>

                            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                                <Button href="/peta" variant="primary" icon={Map}>
                                    Lihat Peta Genangan
                                </Button>
                                <Button href="/laporkan" variant="outline" icon={Plus}>
                                    Laporkan Genangan
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Strip 4 statistik ringkas di bawah hero */}
                <div className="border-t border-border bg-surface-soft">
                    <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-3 px-4 py-6 sm:grid-cols-4 sm:px-8 lg:px-16">
                        <StatCard value={stats.aktif} label="Titik aktif" icon={MapPin} />
                        <StatCard
                            value={stats.berat}
                            label="Genangan berat"
                            dot="berat"
                            icon={AlertTriangle}
                        />
                        <StatCard
                            value={stats.sedang}
                            label="Genangan sedang"
                            dot="sedang"
                            icon={Waves}
                        />
                        <StatCard
                            value={stats.ringan}
                            label="Genangan ringan"
                            dot="ringan"
                            icon={Droplets}
                        />
                    </div>
                </div>
            </section>

            {/* 2. Jelajahi GenangMap */}
            <section className="border-t border-border bg-surface">
                <div className="mx-auto flex max-w-[1440px] flex-col gap-7 px-4 pb-16 pt-14 sm:px-8 lg:px-16">
                    <div className="flex flex-col gap-2">
                        <p className="text-xs font-semibold tracking-[0.1em] text-primary">
                            JELAJAHI GENANGMAP
                        </p>
                        <h2 className="text-2xl font-bold leading-[38px] tracking-[-0.02em] text-text sm:text-[30px]">
                            Semua fitur publik, satu pintu masuk
                        </h2>
                        <p className="text-[15px] leading-[22px] text-text-muted">
                            Pilih halaman yang Anda butuhkan: pantau peta, cek daftar lokasi, kirim
                            laporan, atau pelajari langkah siaga.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <FeatureCard
                            href="/peta"
                            icon={Map}
                            title="Peta Genangan"
                            description="Pantau titik dan tingkat genangan langsung di peta."
                        />
                        <FeatureCard
                            href="/daftar-genangan"
                            icon={List}
                            title="Daftar Genangan"
                            description="Lihat lokasi, ketinggian air, dan waktu pembaruan."
                        />
                        <FeatureCard
                            href="/laporkan"
                            icon={AlertTriangle}
                            title="Laporkan Banjir"
                            description="Kirim laporan lengkap dengan foto dan lokasi."
                        />
                        <FeatureCard
                            href="/edukasi"
                            icon={BookOpen}
                            title="Edukasi"
                            description="Panduan siaga sebelum, saat, dan sesudah banjir."
                        />
                        <FeatureCard
                            href="/aplikasi"
                            icon={Smartphone}
                            title="Aplikasi Mobile"
                            description="Akses informasi genangan lebih cepat dari ponsel."
                        />
                    </div>
                </div>
            </section>

            {/* 3. Daftar Lokasi Genangan (ringkasan 6 kartu sesuai Frame B) */}
            <section className="border-t border-border bg-surface-soft">
                <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 py-16 sm:px-8 lg:px-16">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="flex flex-col gap-3">
                            <p className="text-[13px] font-bold tracking-[0.1em] text-primary">
                                DAFTAR GENANGAN
                            </p>
                            <h2 className="text-3xl font-bold leading-tight tracking-[-0.02em] text-text-public lg:text-[32px]">
                                Lokasi genangan terkini di seluruh kota
                            </h2>
                            <p className="max-w-[560px] text-base text-text-muted">
                                Setiap lokasi menampilkan tingkat genangan, ketinggian air, dan
                                waktu pembaruan terakhir.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <FilterChip
                                active={selectedTingkat === 'semua'}
                                onClick={() => setSelectedTingkat('semua')}
                            >
                                Semua
                            </FilterChip>
                            <FilterChip
                                dot="berat"
                                active={selectedTingkat === 'berat'}
                                onClick={() => setSelectedTingkat('berat')}
                            >
                                Berat
                            </FilterChip>
                            <FilterChip
                                dot="sedang"
                                active={selectedTingkat === 'sedang'}
                                onClick={() => setSelectedTingkat('sedang')}
                            >
                                Sedang
                            </FilterChip>
                            <FilterChip
                                dot="ringan"
                                active={selectedTingkat === 'ringan'}
                                onClick={() => setSelectedTingkat('ringan')}
                            >
                                Ringan
                            </FilterChip>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {visibleLocations.map((item) => (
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

                    <div className="flex justify-center">
                        <Button href="/daftar-genangan?semua=1" variant="outline" icon={ArrowRight}>
                            Lihat Semua Daftar Genangan
                        </Button>
                    </div>
                </div>
            </section>

            {/* 4. Ajakan Pelaporan Masyarakat */}
            <section className="border-t border-border bg-surface">
                <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-4 py-16 sm:px-8 lg:grid-cols-12 lg:px-16">
                    <div className="flex flex-col items-start gap-5 lg:col-span-6">
                        <p className="text-[13px] font-bold tracking-[0.1em] text-primary">
                            LAPORKAN BANJIR
                        </p>
                        <h2 className="text-3xl font-bold leading-tight tracking-[-0.02em] text-text-public sm:text-[36px]">
                            Melihat genangan? Laporkan dalam hitungan menit.
                        </h2>
                        <p className="max-w-[500px] text-base leading-[25px] text-text-muted">
                            Laporan Anda membantu petugas menilai kondisi dan memberi peringatan
                            lebih cepat kepada warga sekitar.
                        </p>
                        <Button href="/laporkan" variant="primary" icon={AlertTriangle}>
                            Buka Formulir Laporan
                        </Button>
                    </div>

                    <div className="rounded-card-lg border border-border bg-surface p-6 shadow-card lg:col-span-6">
                        <div className="divide-y divide-border">
                            {LANGKAH_LAPOR.map((step) => (
                                <div key={step.num} className="flex items-start gap-5 py-4 first:pt-0 last:pb-0">
                                    <span className="w-7 shrink-0 text-sm font-bold tracking-wider text-primary">
                                        {step.num}
                                    </span>
                                    <div className="flex flex-col gap-1">
                                        <h3 className="text-base font-semibold text-text-public">
                                            {step.title}
                                        </h3>
                                        <p className="text-sm text-text-muted">{step.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 5. Edukasi Kesiapsiagaan */}
            <section className="border-t border-border bg-surface-soft">
                <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 py-16 sm:px-8 lg:px-16">
                    <div className="flex flex-col gap-3">
                        <p className="text-[13px] font-bold tracking-[0.1em] text-primary">
                            EDUKASI
                        </p>
                        <h2 className="text-3xl font-bold leading-tight tracking-[-0.02em] text-text-public sm:text-[36px]">
                            Siap siaga sebelum, saat, dan setelah banjir
                        </h2>
                        <p className="max-w-[640px] text-base text-text-muted">
                            Langkah sederhana untuk menjaga keselamatan diri dan keluarga.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-10 md:grid-cols-3 lg:gap-12">
                        {TAHAP_EDUKASI.map((tahap) => (
                            <div
                                key={tahap.nomor}
                                className="flex flex-col gap-4 border-t-2 border-text-public pt-5"
                            >
                                <div className="flex items-center gap-3 font-bold">
                                    <span className="text-sm tracking-wider text-primary">
                                        {tahap.nomor}
                                    </span>
                                    <h3 className="text-xl tracking-tight text-text-public">
                                        {tahap.judul}
                                    </h3>
                                </div>
                                <ul className="flex flex-col gap-3">
                                    {tahap.daftar.map((item) => (
                                        <li key={item} className="flex items-start gap-3">
                                            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                                            <span className="text-sm leading-[22px] text-text-public">
                                                {item}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col items-start justify-between gap-5 rounded-card-lg border border-primary/10 bg-soft-blue px-6 py-5 sm:flex-row sm:items-center sm:px-7">
                        <div className="flex items-start gap-4 sm:items-center">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-surface text-primary">
                                <Phone className="size-5" />
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <h3 className="text-base font-bold text-text-public sm:text-lg">
                                    Dalam keadaan darurat, hubungi 112
                                </h3>
                                <p className="text-sm text-text-muted">
                                    Layanan darurat nasional tersedia 24 jam. Sebutkan lokasi,
                                    kondisi air, dan jumlah orang yang membutuhkan bantuan.
                                </p>
                            </div>
                        </div>
                        <Button href="/edukasi" variant="outline" size="sm" icon={ArrowRight}>
                            Panduan lengkap
                        </Button>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
