import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { AlertTriangle, BookOpen, List, Lock, Map, Plus, Smartphone, Trash2 } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import Button from '@/Components/UI/Button';
import SeverityBadge from '@/Components/UI/SeverityBadge';
import FilterChip from '@/Components/UI/FilterChip';
import SearchInput from '@/Components/UI/SearchInput';
import StatCard from '@/Components/UI/StatCard';
import LocationCard from '@/Components/UI/LocationCard';
import FeatureCard from '@/Components/UI/FeatureCard';
import GenangMap from '@/Components/Map/GenangMap';

const SAMPLE_MAP_ITEMS = [
    {
        id: 1,
        nama_lokasi: 'Jl. Veteran Simpang Kuripan',
        kecamatan: 'Banjarmasin Timur',
        lat: -3.3218,
        lng: 114.6024,
        tinggi_cm: 85,
        tingkat: 'berat',
        penyebab: 'Luapan Sungai Martapura & pasang air',
        waktu_relatif: '12 menit yang lalu',
    },
    {
        id: 2,
        nama_lokasi: 'Jl. Brigjen H. Hasan Basri',
        kecamatan: 'Banjarmasin Utara',
        lat: -3.2985,
        lng: 114.5867,
        tinggi_cm: 45,
        tingkat: 'sedang',
        penyebab: 'Hujan lokal intensitas sedang',
        waktu_relatif: '25 menit yang lalu',
    },
    {
        id: 3,
        nama_lokasi: 'Jl. Jenderal Sudirman',
        kecamatan: 'Banjarmasin Tengah',
        lat: -3.3182,
        lng: 114.5914,
        tinggi_cm: 15,
        tingkat: 'ringan',
        penyebab: 'Hujan ringan-sedang',
        waktu_relatif: '5 menit yang lalu',
    },
];

export default function Komponen() {
    const [activeFilter, setActiveFilter] = useState('semua');
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <PublicLayout activeNav="beranda">
            <Head title="Pratinjau Komponen" />

            <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 py-12 sm:px-8 lg:px-16">
                <div className="flex flex-col gap-2 border-b border-border pb-6">
                    <p className="font-mono text-xs font-medium tracking-widest text-primary">
                        PRATINJAU KOMPONEN · REACT + INERTIA
                    </p>
                    <h1 className="text-3xl font-bold tracking-tight text-text-public">
                        Komponen UI Publik GenangMap
                    </h1>
                    <p className="text-sm text-text-muted">
                        Halaman sementara untuk memverifikasi seluruh varian komponen React sesuai
                        DESIGN.md dan Figma.
                    </p>
                </div>

                {/* 1. Tombol */}
                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold text-text-public">1. Tombol</h2>
                    <div className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-surface p-6">
                        <Button variant="primary" icon={Map}>
                            Lihat Peta Genangan
                        </Button>
                        <Button variant="outline" icon={Plus}>
                            Laporkan
                        </Button>
                        <Button variant="primary" size="sm" pill icon={Plus}>
                            Tambah
                        </Button>
                        <Button variant="outline" size="sm" icon={Lock}>
                            Login
                        </Button>
                        <Button variant="ghost" size="sm">
                            Batal
                        </Button>
                        <Button variant="danger" size="sm" icon={Trash2}>
                            Hapus
                        </Button>
                    </div>
                </section>

                {/* 2. Badge Tingkat Genangan */}
                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold text-text-public">
                        2. Badge Tingkat Genangan
                    </h2>
                    <div className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-surface p-6">
                        <SeverityBadge tingkat="ringan" />
                        <SeverityBadge tingkat="sedang" />
                        <SeverityBadge tingkat="berat" />
                    </div>
                </section>

                {/* 3. Chip Filter & Kolom Cari */}
                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold text-text-public">
                        3. Chip Filter & Kolom Cari
                    </h2>
                    <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                            <FilterChip
                                active={activeFilter === 'semua'}
                                onClick={() => setActiveFilter('semua')}
                            >
                                Semua
                            </FilterChip>
                            <FilterChip
                                dot="berat"
                                active={activeFilter === 'berat'}
                                onClick={() => setActiveFilter('berat')}
                            >
                                Berat
                            </FilterChip>
                            <FilterChip
                                dot="sedang"
                                active={activeFilter === 'sedang'}
                                onClick={() => setActiveFilter('sedang')}
                            >
                                Sedang
                            </FilterChip>
                            <FilterChip
                                dot="ringan"
                                active={activeFilter === 'ringan'}
                                onClick={() => setActiveFilter('ringan')}
                            >
                                Ringan
                            </FilterChip>
                        </div>
                        <div className="w-full md:max-w-sm">
                            <SearchInput
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </section>

                {/* 4. Kartu Statistik */}
                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold text-text-public">4. Kartu Statistik</h2>
                    <div className="grid grid-cols-2 gap-6 rounded-card border border-border bg-surface p-6 sm:grid-cols-4">
                        <StatCard value="48" label="Titik aktif" />
                        <StatCard value="12" label="Genangan berat" dot="berat" />
                        <StatCard value="21" label="Genangan sedang" dot="sedang" />
                        <StatCard value="15" label="Genangan ringan" dot="ringan" />
                    </div>
                </section>

                {/* 5. Kartu Lokasi Genangan */}
                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold text-text-public">
                        5. Kartu Lokasi Genangan
                    </h2>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        <LocationCard
                            lokasi="Jl. Veteran Simpang Kuripan"
                            kecamatan="Banjarmasin Timur"
                            tingkat="berat"
                            tinggiCm={85}
                            deskripsi="Genangan setinggi pinggang orang dewasa menghambat arus kendaraan roda dua."
                            waktuRelatif="12 menit yang lalu"
                        />
                        <LocationCard
                            lokasi="Jl. Brigjen H. Hasan Basri"
                            kecamatan="Banjarmasin Utara"
                            tingkat="sedang"
                            tinggiCm={45}
                            deskripsi="Genangan di depan area kampus dan jalur putar balik akibat hujan lokal."
                            waktuRelatif="25 menit yang lalu"
                        />
                        <LocationCard
                            lokasi="Jl. Jenderal Sudirman"
                            kecamatan="Banjarmasin Tengah"
                            tingkat="ringan"
                            tinggiCm={15}
                            deskripsi="Genangan tipis di bahu jalan depan Siring, lalu lintas masih lancar."
                            waktuRelatif="5 menit yang lalu"
                        />
                    </div>
                </section>

                {/* 6. Kartu Tautan Fitur */}
                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold text-text-public">
                        6. Kartu Tautan Fitur
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <FeatureCard
                            icon={Map}
                            title="Peta Genangan"
                            description="Pantau titik dan tingkat genangan langsung di peta."
                        />
                        <FeatureCard
                            icon={List}
                            title="Daftar Genangan"
                            description="Lihat lokasi, ketinggian air, dan waktu pembaruan."
                        />
                        <FeatureCard
                            icon={AlertTriangle}
                            title="Laporkan Banjir"
                            description="Kirim laporan lengkap dengan foto dan lokasi."
                        />
                        <FeatureCard
                            icon={BookOpen}
                            title="Edukasi"
                            description="Panduan siaga sebelum, saat, dan sesudah banjir."
                        />
                        <FeatureCard
                            icon={Smartphone}
                            title="Aplikasi Mobile"
                            description="Akses informasi genangan lebih cepat dari ponsel."
                        />
                    </div>
                </section>

                {/* 7. Peta Genangan (react-leaflet + CARTO Voyager) */}
                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold text-text-public">
                        7. Peta Genangan (react-leaflet)
                    </h2>
                    <GenangMap
                        items={SAMPLE_MAP_ITEMS}
                        initialSelectedId={1}
                        heightClass="h-[520px]"
                    />
                </section>
            </div>
        </PublicLayout>
    );
}

