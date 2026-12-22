import { Link } from '@inertiajs/react';
import { Info, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="border-t border-[#477AFF] bg-footer">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 pb-8 pt-14 sm:px-8 lg:px-16">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                            <span className="text-xl font-bold tracking-tight text-white">GenangMap</span>
                            <span className="text-[11.5px] font-medium text-white">Banua Monitoring</span>
                        </div>
                        <p className="max-w-[310px] text-sm leading-[22px] text-white">
                            Sistem informasi geografis untuk memantau genangan banjir di Kota
                            Banjarmasin berdasarkan laporan warga yang telah diverifikasi.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3.5">
                        <h3 className="text-[15px] font-bold text-white">Navigasi</h3>
                        <ul className="flex flex-col gap-3 text-sm text-white">
                            <li><Link href="/" className="transition-colors duration-200 hover:text-[#C5D7FF]">Beranda</Link></li>
                            <li><Link href="/peta" className="transition-colors duration-200 hover:text-[#C5D7FF]">Peta Genangan</Link></li>
                            <li><Link href="/daftar-genangan" className="transition-colors duration-200 hover:text-[#C5D7FF]">Daftar Genangan</Link></li>
                            <li><Link href="/laporkan" className="transition-colors duration-200 hover:text-[#C5D7FF]">Laporkan Banjir</Link></li>
                            <li><Link href="/edukasi" className="transition-colors duration-200 hover:text-[#C5D7FF]">Edukasi</Link></li>
                            <li><Link href="/aplikasi" className="transition-colors duration-200 hover:text-[#C5D7FF]">Aplikasi Mobile</Link></li>
                        </ul>
                    </div>

                    <div className="flex flex-col gap-3.5">
                        <h3 className="text-[15px] font-bold text-white">Informasi Aplikasi</h3>
                        <ul className="flex flex-col gap-3 text-sm text-white">
                            <li><Link href="/" className="transition-colors duration-200 hover:text-[#C5D7FF]">Tentang GenangMap</Link></li>
                            <li><Link href="/peta" className="transition-colors duration-200 hover:text-[#C5D7FF]">Cara kerja peta</Link></li>
                            <li><a href="#" className="transition-colors duration-200 hover:text-[#C5D7FF]">Kebijakan privasi</a></li>
                            <li><a href="#" className="transition-colors duration-200 hover:text-[#C5D7FF]">Syarat penggunaan</a></li>
                            <li><Link href="/login" className="transition-colors duration-200 hover:text-[#C5D7FF]">Login admin</Link></li>
                        </ul>
                    </div>

                    <div className="flex flex-col gap-3.5">
                        <h3 className="text-[15px] font-bold text-white">Kontak Pengelola</h3>
                        <ul className="flex flex-col gap-3 text-sm text-white">
                            <li className="flex items-start gap-2.5">
                                <Info className="mt-0.5 size-4 shrink-0 text-white" />
                                <span>Pemerintah Kota Banjarmasin</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Mail className="mt-0.5 size-4 shrink-0 text-white" />
                                <span>kontak@genangmap.id</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Phone className="mt-0.5 size-4 shrink-0 text-white" />
                                <span>(0511) 123 4567</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 size-4 shrink-0 text-white" />
                                <span>Banjarmasin, Kalimantan Selatan</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="h-px w-full bg-[#477AFF]" />

                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <p className="text-[13px] text-white">
                        © 2026 GenangMap · Banua Monitoring. Seluruh hak dilindungi.
                    </p>
                    <div className="flex flex-wrap items-center gap-6 font-mono text-[11.5px]">
                        <div className="flex items-center gap-1.5">
                            <span className="font-bold tracking-wider text-white">LAT</span>
                            <span className="font-medium text-white">3.3195° S</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="font-bold tracking-wider text-white">LON</span>
                            <span className="font-medium text-white">114.5903° E</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="font-bold tracking-wider text-white">KOTA</span>
                            <span className="font-medium text-white">BANJARMASIN</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

