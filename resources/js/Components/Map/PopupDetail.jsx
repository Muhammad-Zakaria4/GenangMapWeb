import { MapPin, Navigation, X } from 'lucide-react';
import Button from '@/Components/UI/Button';
import SeverityBadge from '@/Components/UI/SeverityBadge';

const HEIGHT_TEXT_CLASSES = {
    berat: 'text-berat-text',
    sedang: 'text-sedang-text',
    ringan: 'text-ringan-text',
};

export default function PopupDetail({
    item = null,
    onClose = undefined,
    className = '',
}) {
    if (!item) {
        return null;
    }

    const key = String(item.tingkat || '').toLowerCase();
    const heightColor = HEIGHT_TEXT_CLASSES[key] ?? 'text-text-public';
    const lat = Number(item.lat ?? -3.3195);
    const lng = Number(item.lng ?? 114.5903);
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

    return (
        <div
            className={`gm-popup-enter w-[320px] max-w-[calc(100vw-2rem)] rounded-card-lg border border-border/80 bg-surface/95 p-5 shadow-popup backdrop-blur-md ${className}`}
        >
            <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                    <SeverityBadge tingkat={key} />
                    {item.is_polygon && (
                        <span className="inline-flex rounded-full bg-primary-tint px-2 py-0.5 text-[10px] font-semibold text-primary">
                            Area Polygon
                        </span>
                    )}
                </div>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-text-muted transition-colors hover:bg-surface-soft hover:text-text-public"
                        aria-label="Tutup detail"
                    >
                        <X className="size-4" />
                    </button>
                )}
            </div>

            <div className="mt-3 flex flex-col gap-1">
                {item.adalah_demonstrasi && (
                    <p className="rounded-control border border-sedang/40 bg-sedang-tint px-2.5 py-1 text-[10px] font-semibold text-sedang-text">
                        DATA DEMONSTRASI - bukan kejadian nyata
                    </p>
                )}
                <h3 className="text-lg font-bold leading-snug text-text-public">
                    {item.nama_lokasi}
                </h3>
                <div className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                    <MapPin className="size-3.5 shrink-0 text-primary" />
                    <span>{item.kecamatan}</span>
                </div>
            </div>

            <dl className="mt-3.5 divide-y divide-border border-y border-border text-xs">
                <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-text-muted">Ketinggian air</dt>
                    <dd className={`font-bold tabular-nums ${heightColor}`}>
                        {item.tinggi_cm !== null && item.tinggi_cm !== undefined
                            ? `${item.tinggi_cm} cm`
                            : '-'}
                    </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-text-muted">Diperbarui</dt>
                    <dd className="font-medium text-text-public">
                        {item.waktu_relatif || item.diperbarui_wita || '-'}
                    </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-text-muted">{item.is_polygon ? 'Keterangan' : 'Penyebab'}</dt>
                    <dd className="max-w-[175px] truncate text-right font-medium text-text-public" title={item.is_polygon ? (item.keterangan || '') : (item.penyebab || '')}>
                        {(item.is_polygon ? item.keterangan : item.penyebab) || '-'}
                    </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-text-muted">Koordinat</dt>
                    <dd className="font-mono text-[11px] font-medium text-text-muted tabular-nums">
                        {lat.toFixed(4)}, {lng.toFixed(4)}
                    </dd>
                </div>
            </dl>

            <div className="mt-4 flex items-center gap-2">
                {!item.is_polygon && (
                    <Button
                        href={`/daftar-genangan?lokasi=${encodeURIComponent(item.nama_lokasi)}`}
                        variant="primary"
                        size="sm"
                        className="flex-1"
                    >
                        Lihat Detail
                    </Button>
                )}
                <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-control border-[1.5px] border-primary bg-surface px-3.5 text-sm font-semibold text-primary transition-[transform,background-color] duration-150 ease-out hover:bg-primary-tint active:scale-[0.97] ${item.is_polygon ? 'flex-1' : ''}`}
                >
                    <Navigation className="size-4 shrink-0" />
                    <span>Arah</span>
                </a>
            </div>
        </div>
    );
}

