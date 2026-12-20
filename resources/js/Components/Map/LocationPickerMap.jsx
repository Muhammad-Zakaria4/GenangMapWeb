import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const DEFAULT_CENTER = [-3.3195, 114.5903];

function createPickerIcon() {
    return L.divIcon({
        className: 'gm-div-icon-wrapper',
        html: '<div class="gm-marker bg-primary shadow-[0_0_17px_4px_rgba(36,87,230,0.45)]"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });
}

function PickerEvents({ onPick }) {
    useMapEvents({
        click(e) {
            onPick(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
}

function SyncView({ position }) {
    const map = useMap();
    const prevRef = useRef(null);

    useEffect(() => {
        if (!position) return;
        const key = `${position[0]},${position[1]}`;
        if (prevRef.current === key) return;
        prevRef.current = key;
        map.panTo(position, { animate: true });
    }, [map, position]);

    return null;
}

export default function LocationPickerMap({
    lat,
    lng,
    onChange,
    heightClass = 'h-[190px]',
    className = '',
}) {
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    const hasCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng) && lat !== '' && lng !== '';
    const markerPos = hasCoords ? [parsedLat, parsedLng] : DEFAULT_CENTER;
    const icon = useMemo(() => createPickerIcon(), []);

    const handlePick = (newLat, newLng) => {
        onChange(newLat.toFixed(6), newLng.toFixed(6));
    };

    return (
        <div className={`overflow-hidden rounded-control border border-border ${className}`}>
            <div className={`relative w-full ${heightClass}`}>
                <MapContainer
                    center={markerPos}
                    zoom={13}
                    className="z-0 h-full w-full"
                >
                    <TileLayer
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    />
                    <PickerEvents onPick={handlePick} />
                    <SyncView position={hasCoords ? markerPos : null} />
                    <Marker
                        position={markerPos}
                        icon={icon}
                        draggable
                        eventHandlers={{
                            dragend(e) {
                                const pos = e.target.getLatLng();
                                handlePick(pos.lat, pos.lng);
                            },
                        }}
                    />
                </MapContainer>
            </div>
            <p className="border-t border-border bg-surface-soft px-3 py-1.5 text-xs text-text-muted">
                Klik pada peta atau seret penanda untuk menentukan koordinat lokasi.
            </p>
        </div>
    );
}

