import { useMemo } from 'react';
import { Link } from '@inertiajs/react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { ArrowRight, Clock, MapPin, Waves } from 'lucide-react';
import SeverityBadge from '@/Components/UI/SeverityBadge';

const HEIGHT_TEXT_CLASSES = {
    berat: 'text-berat-text',
    sedang: 'text-sedang-text',
    ringan: 'text-ringan-text',
};

const PIN_STYLES = {
    berat: 'bg-pin-berat shadow-[0_2px_6px_rgba(15,23,42,0.22)]',
    sedang: 'bg-pin-sedang shadow-[0_2px_6px_rgba(15,23,42,0.22)]',
    ringan: 'bg-pin-ringan shadow-[0_2px_6px_rgba(15,23,42,0.22)]',
};

const WAVES_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
    <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
    <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
</svg>
`;

function createMiniPinIcon(tingkat) {
    const levelClass = ['berat', 'sedang', 'ringan'].includes(tingkat)
        ? `gm-marker-${tingkat}`
        : 'gm-marker-menunggu';

    return L.divIcon({
        className: 'gm-div-icon-wrapper',
        html: `<div class="gm-marker ${levelClass}">${WAVES_SVG}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });
}

export default function LocationCard({
    lokasi = '',
    kecamatan = '',
    lat = null,
    lng = null,
    tingkat = 'ringan',
    tinggiCm = null,
    deskripsi = '',
    waktuRelatif = '',
    href = '#',
    className = '',
}) {
    const key = String(tingkat || '').toLowerCase();
    const heightClass = HEIGHT_TEXT_CLASSES[key] ?? 'text-text-public';
    const pinClass =
        PIN_STYLES[key] ?? 'bg-primary shadow-[0_0_17px_4px_rgba(36,87,230,0.35)]';

    const numLat = Number(lat);
    const numLng = Number(lng);
    const hasCoords =
        lat !== null &&
        lng !== null &&
        lat !== '' &&
        lng !== '' &&
        Number.isFinite(numLat) &&
        Number.isFinite(numLng);

    const markerIcon = useMemo(() => createMiniPinIcon(key), [key]);

    return (
        <article
            className={`gm-card-hover flex flex-col overflow-hidden rounded-card-lg border border-border bg-surface shadow-card ${className}`}
        >
            <div className="relative h-[184px] w-full overflow-hidden bg-surface-soft">
                {hasCoords ? (
                    <MapContainer
                        center={[numLat, numLng]}
                        zoom={15}
                        zoomControl={false}
                        dragging={false}
                        scrollWheelZoom={false}
                        doubleClickZoom={false}
                        touchZoom={false}
                        boxZoom={false}
                        keyboard={false}
                        attributionControl={false}
                        className="z-0 h-full w-full pointer-events-none"
                    >
                        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker
                            position={[numLat, numLng]}
                            icon={markerIcon}
                            interactive={false}
                        />
                    </MapContainer>
                ) : (
                    <div className="flex h-full w-full items-center justify-center">
                        <div className="bg-map-grid pointer-events-none absolute inset-0 opacity-40" />
                        <div
                            className={`relative flex size-10 items-center justify-center rounded-full border-2 border-white text-white ${pinClass}`}
                        >
                            <Waves className="size-5" />
                        </div>
                    </div>
                )}

                <div className="absolute left-3.5 top-3.5 z-[400] inline-flex items-center gap-1.5 rounded-pill border border-border/80 bg-surface/92 px-3 py-1.5 text-xs font-semibold text-text-public shadow-card backdrop-blur-xs">
                    <MapPin className="size-3.5 shrink-0 text-primary" />
                    <span>{kecamatan || 'Banjarmasin'}</span>
                </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 px-[22px] py-5">
                <div className="flex items-center justify-between gap-2">
                    <SeverityBadge tingkat={key} />

                    {tinggiCm !== null && (
                        <div className={`flex items-center gap-1.5 ${heightClass}`}>
                            <Waves className="size-4 shrink-0" />
                            <span className="text-xl font-bold leading-none tabular-nums">
                                {tinggiCm} cm
                            </span>
                        </div>
                    )}
                </div>

                <h3 className="text-xl font-bold leading-snug tracking-tight text-text-public">
                    {lokasi}
                </h3>

                <p className="line-clamp-2 flex-1 text-sm leading-[22px] text-text-muted">
                    {deskripsi}
                </p>

                <div className="mt-1 flex items-center justify-between border-t border-border pt-3">
                    <div className="flex items-center gap-1.5 text-[13px] text-text-muted">
                        <Clock className="size-3.5 shrink-0" />
                        <span>{waktuRelatif}</span>
                    </div>

                    <Link
                        href={href}
                        className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                    >
                        <span>Lihat Lokasi</span>
                        <ArrowRight className="gm-arrow-nudge size-4 shrink-0" />
                    </Link>
                </div>
            </div>
        </article>
    );
}
