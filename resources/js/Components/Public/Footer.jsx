import { Link } from '@inertiajs/react';
import { Info, Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from '@/Components/Public/BrandLogo';

export default function Footer() {
    return (
        <footer className="border-t border-border bg-bg-page">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 pb-8 pt-14 sm:px-8 lg:px-16">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
                    <div className="flex flex-col gap-4">
                        <BrandLogo size="md" />
                        <p className="max-w-[310px] text-sm leading-[22px] text-text-muted">
                            Sistem informasi geografis untuk memantau genangan banjir di Kota
                            Banjarmasin berdasarkan laporan warga yang telah diverifikasi.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3.5">
                        <h3 className="text-[15px] font-bold text-text-public">Navigasi</h3>
                        <ul className="flex flex-col gap-3 text-sm text-text-muted">
                            <li><Link href="/" className="hover:text-primary">Beranda</Link></li>
                            <li><Link href="/peta" className="hover:text-primary">Peta Genangan</Link></li>
                            <li><Link href="/daftar-genangan" className="hover:text-primary">Daftar Genangan</Link></li>
                            <li><Link href="/laporkan" className="hover:text-primary">Laporkan Banjir</Link></li>
                            <li><Link href="/edukasi" className="hover:text-primary">Edukasi</Link></li>
                            <li><Link href="/aplikasi" className="hover:text-primary">Aplikasi Mobile</Link></li>
                        </ul>
                    </div>

                    <div className="flex flex-col gap-3.5">
                        <h3 className="text-[15px] font-bold text-text-public">Informasi Aplikasi</h3>
                        <ul className="flex flex-col gap-3 text-sm text-text-muted">
                            <li><Link href="/" className="hover:text-primary">Tentang GenangMap</Link></li>
                            <li><Link href="/peta" className="hover:text-primary">Cara kerja peta</Link></li>
                            <li><a href="#" className="hover:text-primary">Kebijakan privasi</a></li>
                            <li><a href="#" className="hover:text-primary">Syarat penggunaan</a></li>
                            <li><Link href="/login" className="hover:text-primary">Login admin</Link></li>
                        </ul>
                    </div>

                    <div className="flex flex-col gap-3.5">
                        <h3 className="text-[15px] font-bold text-text-public">Kontak Pengelola</h3>
                        <ul className="flex flex-col gap-3 text-sm text-text-muted">
                            <li className="flex items-start gap-2.5">
                                <Info className="mt-0.5 size-4 shrink-0 text-primary/80" />
                                <span>Pemerintah Kota Banjarmasin</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Mail className="mt-0.5 size-4 shrink-0 text-primary/80" />
                                <span>kontak@genangmap.id</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Phone className="mt-0.5 size-4 shrink-0 text-primary/80" />
                                <span>(0511) 123 4567</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 size-4 shrink-0 text-primary/80" />
                                <span>Banjarmasin, Kalimantan Selatan</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="h-px w-full bg-border" />

                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <p className="text-[13px] text-text-muted">
                        © 2026 GenangMap · Banua Monitoring. Seluruh hak dilindungi.
                    </p>
                    <div className="flex flex-wrap items-center gap-6 font-mono text-[11.5px]">
                        <div className="flex items-center gap-1.5">
                            <span className="font-bold tracking-wider text-text-placeholder">LAT</span>
                            <span className="font-medium text-text-muted">3.3195° S</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="font-bold tracking-wider text-text-placeholder">LON</span>
                            <span className="font-medium text-text-muted">114.5903° E</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="font-bold tracking-wider text-text-placeholder">KOTA</span>
                            <span className="font-medium text-text-muted">BANJARMASIN</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

