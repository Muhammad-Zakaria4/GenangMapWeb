import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

export default function KartuLaporanTerbaru({ report = null, className = '' }) {
    return (
        <div
            className={`w-[332px] max-w-[calc(100vw-2rem)] rounded-card border border-border/80 bg-surface/95 p-4 shadow-popup backdrop-blur-md ${className}`}
        >
            <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold tracking-wide text-text-public uppercase">
                    Laporan terbaru
                </p>
                <span className="size-2 shrink-0 rounded-full bg-ringan" />
            </div>

            {report ? (
                <div className="mt-3 flex flex-col gap-3">
                    <div className="flex items-start gap-2.5">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-berat-tint text-[11px] font-bold text-berat-text ring-1 ring-inset ring-berat/20">
                            W
                        </div>
                        <div className="flex min-w-0 flex-col gap-0.5">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-text-public">
                                    Warga
                                </span>
                                <span className="text-[11px] text-text-placeholder">
                                    {report.waktu_relatif}
                                </span>
                            </div>
                            <p className="line-clamp-2 text-xs leading-[17px] text-text-muted">
                                {report.deskripsi}
                            </p>
                        </div>
                    </div>

                    {report.catatan_admin && (
                        <div className="flex items-start gap-2.5 border-t border-border/70 pt-3">
                            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-tint text-[11px] font-bold text-primary ring-1 ring-inset ring-primary/15">
                                PU
                            </div>
                            <div className="flex min-w-0 flex-col gap-0.5">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-text-public">
                                        Petugas PUPR
                                    </span>
                                    <span className="rounded-pill bg-ringan-tint px-1.5 py-0.5 text-[10px] font-semibold text-ringan-text">
                                        Terverifikasi
                                    </span>
                                </div>
                                <p className="line-clamp-2 text-xs leading-[17px] text-text-muted">
                                    {report.catatan_admin}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <p className="mt-3 text-xs text-text-muted">
                    Belum ada laporan terverifikasi.
                </p>
            )}

            <Link
                href="/daftar-genangan"
                className="group mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors duration-150 hover:underline"
            >
                <span>Lihat semua laporan</span>
                <ArrowRight className="gm-arrow-nudge size-3.5" />
            </Link>
        </div>
    );
}
