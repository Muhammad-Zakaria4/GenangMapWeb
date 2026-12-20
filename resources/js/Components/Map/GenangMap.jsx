import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, ZoomControl, useMap, useMapEvents } from 'react-leaflet';
import { LocateFixed } from 'lucide-react';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import KartuKeterangan from '@/Components/Map/KartuKeterangan';
import PopupDetail from '@/Components/Map/PopupDetail';
import StatusBar from '@/Components/Map/StatusBar';

// Pastikan ikon bawaan Leaflet tidak rusak saat dibundel Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

const WAVES_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
    <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
    <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
</svg>
`;

function createGenanganIcon(tingkat, isSelected) {
    const levelClass = ['berat', 'sedang', 'ringan'].includes(tingkat)
        ? `gm-marker-${tingkat}`
        : 'gm-marker-menunggu';
    const selectedClass = isSelected ? 'gm-marker-selected' : '';

    return L.divIcon({
        className: 'gm-div-icon-wrapper',
        html: `<div class="gm-marker ${levelClass} ${selectedClass}">${WAVES_SVG}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });
}

const DISTRICT_LABELS = [
    { name: 'Banjarmasin Utara', lat: -3.2895, lng: 114.5915 },
    { name: 'Banjarmasin Barat', lat: -3.3145, lng: 114.5695 },
    { name: 'Banjarmasin Tengah', lat: -3.3188, lng: 114.5915 },
    { name: 'Banjarmasin Timur', lat: -3.3245, lng: 114.6165 },
    { name: 'Banjarmasin Selatan', lat: -3.3465, lng: 114.5925 },
];

function createDistrictLabelIcon(name) {
    return L.divIcon({
        className: 'gm-div-icon-wrapper',
        html: `<div class="gm-kecamatan-label">${name}</div>`,
        iconSize: [140, 20],
        iconAnchor: [70, 10],
    });
}

function MapFocusController({ target }) {
    const map = useMap();
    const lastTargetRef = useRef(null);

    useEffect(() => {
        if (!target) {
            return;
        }
        const key = `${target.lat},${target.lng},${target.zoom ?? 15}`;
        if (lastTargetRef.current === key) {
            return;
        }
        lastTargetRef.current = key;
        map.flyTo([target.lat, target.lng], target.zoom ?? 15, { duration: 0.6 });
    }, [map, target]);

    return null;
}

function LocateControlButton() {
    const map = useMap();

    const handleLocate = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    map.flyTo([pos.coords.latitude, pos.coords.longitude], 15, {
                        duration: 0.6,
                    });
                },
                () => {
                    map.flyTo([-3.3195, 114.5903], 13, { duration: 0.6 });
                }
            );
        } else {
            map.flyTo([-3.3195, 114.5903], 13, { duration: 0.6 });
        }
    };

    return (
        <div className="pointer-events-none absolute right-2.5 top-[78px] z-[1000]">
            <button
                type="button"
                onClick={handleLocate}
                title="Lokasi saya"
                aria-label="Lokasi saya"
                className="pointer-events-auto flex size-[34px] cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-text shadow-card hover:bg-surface-soft"
            >
                <LocateFixed className="size-4" />
            </button>
        </div>
    );
}

function MapEventsTracker({ onMove, onZoom, onViewportChange }) {
    useMapEvents({
        mousemove(e) {
            onMove({ lat: e.latlng.lat, lng: e.latlng.lng });
        },
        move() {
            onViewportChange?.();
        },
        zoomend(e) {
            onZoom(e.target.getZoom());
            onViewportChange?.();
        },
        resize() {
            onViewportChange?.();
        },
    });
    return null;
}

function SelectedMarkerAnchor({ item, safeInsets, onPositionChange }) {
    const map = useMap();

    useEffect(() => {
        if (!item) {
            onPositionChange(null);
            return;
        }

        const updatePosition = () => {
            const lat = Number(item.lat);
            const lng = Number(item.lng);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
                onPositionChange(null);
                return;
            }

            const size = map.getSize();
            const pt = map.latLngToContainerPoint([lat, lng]);
            const isMobile = size.x < 640;

            if (isMobile) {
                onPositionChange({ mode: 'mobile' });
                return;
            }

            const popupWidth = 320;
            const popupHeight = 290;
            const gap = 24;
            const edge = 16;

            const topBound = Math.max(edge, safeInsets?.top ?? edge);
            const bottomBound = size.y - Math.max(edge, safeInsets?.bottom ?? edge);
            const rightZoneWidth = safeInsets?.rightAvoidWidth ?? 0;
            const rightZoneHeight = safeInsets?.rightAvoidHeight ?? 0;

            // Default: try placing to the right of the marker
            let left = pt.x + gap;
            let top = pt.y - popupHeight / 2;

            // Clamp vertically first so we can check collision accurately
            top = Math.max(topBound, Math.min(top, bottomBound - popupHeight));

            const collidesTopRight =
                rightZoneWidth > 0 &&
                left + popupWidth > size.x - rightZoneWidth - edge &&
                top < rightZoneHeight + edge;

            // Flip to left side if overflowing right edge or colliding with search/filter toolbar
            if (left + popupWidth > size.x - edge || collidesTopRight) {
                const candidateLeft = pt.x - popupWidth - gap;
                if (candidateLeft >= edge) {
                    left = candidateLeft;
                } else {
                    left = Math.max(edge, Math.min(left, size.x - popupWidth - edge));
                    if (collidesTopRight) {
                        top = Math.min(
                            bottomBound - popupHeight,
                            Math.max(topBound, rightZoneHeight + edge)
                        );
                    }
                }
            }

            // Avoid colliding with bottom-left Kondisi Saat Ini panel
            const blAvoidWidth = safeInsets?.bottomLeftAvoidWidth ?? 0;
            const blAvoidHeight = safeInsets?.bottomLeftAvoidHeight ?? 0;
            const collidesBottomLeft =
                blAvoidWidth > 0 &&
                left < blAvoidWidth + edge &&
                top + popupHeight > size.y - blAvoidHeight - edge;

            if (collidesBottomLeft) {
                const shiftedRight = Math.max(left, blAvoidWidth + edge * 1.5);
                if (shiftedRight + popupWidth <= size.x - edge) {
                    left = shiftedRight;
                } else {
                    top = Math.max(topBound, size.y - blAvoidHeight - popupHeight - edge * 1.5);
                }
            }

            // Final boundary clamp
            left = Math.max(edge, Math.min(left, size.x - popupWidth - edge));
            top = Math.max(topBound, Math.min(top, Math.max(topBound, bottomBound - popupHeight)));

            onPositionChange({ mode: 'anchor', left: Math.round(left), top: Math.round(top) });
        };

        updatePosition();
        map.on('move zoom resize', updatePosition);
        return () => {
            map.off('move zoom resize', updatePosition);
        };
    }, [map, item, safeInsets, onPositionChange]);

    return null;
}

export default function GenangMap({
    items: initialItems = null,
    fetchUrl = '/api/genangan',
    center = [-3.3195, 114.5903],
    zoom = 12,
    heightClass = 'h-[520px]',
    showLegend = true,
    legendPosition = 'bottom-left',
    showStatusBar = true,
    showZoomControl = true,
    zoomPosition = 'topleft',
    showLocateControl = false,
    showPopup = true,
    showDistrictLabels = false,
    initialSelectedId = null,
    selectedId: controlledSelectedId = undefined,
    onSelect = undefined,
    focusOnInitialSelected = false,
    dynamicPopup = false,
    popupSafeInsets = null,
    popupPositionClass = 'right-3 top-3',
    onMapStateChange = undefined,
    children = null,
    className = '',
}) {
    const [items, setItems] = useState(initialItems ?? []);
    const [internalSelectedId, setInternalSelectedId] = useState(initialSelectedId);
    const [popupPos, setPopupPos] = useState(null);
    const selectedId =
        controlledSelectedId !== undefined ? controlledSelectedId : internalSelectedId;
    const setSelectedId = (id) => {
        if (onSelect) {
            onSelect(id);
        }
        if (controlledSelectedId === undefined) {
            setInternalSelectedId(id);
        }
    };
    const [coords, setCoords] = useState({ lat: center[0], lng: center[1] });
    const [currentZoom, setCurrentZoom] = useState(zoom);

    const activeFocusId = focusOnInitialSelected ? selectedId : null;

    const focusTarget = useMemo(() => {
        if (!activeFocusId) {
            return null;
        }
        const found = items.find((item) => item.id === activeFocusId);
        if (!found) {
            return null;
        }
        return { lat: Number(found.lat), lng: Number(found.lng), zoom: 15 };
    }, [activeFocusId, items]);

    useEffect(() => {
        if (onMapStateChange) {
            onMapStateChange({
                lat: coords.lat,
                lng: coords.lng,
                zoom: currentZoom,
                totalTitik: items.length,
            });
        }
    }, [coords.lat, coords.lng, currentZoom, items.length, onMapStateChange]);

    useEffect(() => {
        if (initialItems !== null) {
            setItems(initialItems);
            return;
        }

        let cancelled = false;
        fetch(fetchUrl)
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (cancelled || !data?.features) {
                    return;
                }
                const mapped = data.features.map((feature) => ({
                    ...feature.properties,
                    lng: feature.geometry.coordinates[0],
                    lat: feature.geometry.coordinates[1],
                }));
                setItems(mapped);
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, [initialItems, fetchUrl]);

    const selectedItem = useMemo(
        () => items.find((item) => item.id === selectedId) ?? null,
        [items, selectedId]
    );

    return (
        <div
            className={`flex flex-col overflow-hidden rounded-card-lg border border-border bg-surface shadow-card ${className}`}
        >
            <div className={`relative w-full ${heightClass}`}>
                <MapContainer
                    center={center}
                    zoom={zoom}
                    zoomControl={false}
                    className="z-0 h-full w-full"
                >
                    <TileLayer
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    {showZoomControl && <ZoomControl position={zoomPosition} />}
                    {showLocateControl && <LocateControlButton />}
                    <MapFocusController target={focusTarget} />
                    <MapEventsTracker onMove={setCoords} onZoom={setCurrentZoom} />
                    {dynamicPopup && (
                        <SelectedMarkerAnchor
                            item={selectedItem}
                            safeInsets={popupSafeInsets}
                            onPositionChange={setPopupPos}
                        />
                    )}

                    {showDistrictLabels &&
                        DISTRICT_LABELS.map((district) => (
                            <Marker
                                key={district.name}
                                position={[district.lat, district.lng]}
                                icon={createDistrictLabelIcon(district.name)}
                                interactive={false}
                            />
                        ))}

                    {items.map((item) => (
                        <Marker
                            key={item.id}
                            position={[Number(item.lat), Number(item.lng)]}
                            icon={createGenanganIcon(item.tingkat, item.id === selectedId)}
                            eventHandlers={{
                                click: () => setSelectedId(item.id),
                            }}
                        />
                    ))}
                </MapContainer>

                {children}

                {showPopup && selectedItem && (
                    dynamicPopup && popupPos ? (
                        popupPos.mode === 'mobile' ? (
                            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[1000] flex justify-center px-3">
                                <div className="pointer-events-auto">
                                    <PopupDetail
                                        item={selectedItem}
                                        onClose={() => setSelectedId(null)}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div
                                className="pointer-events-none absolute z-[1000]"
                                style={{ left: `${popupPos.left}px`, top: `${popupPos.top}px` }}
                            >
                                <div className="pointer-events-auto">
                                    <PopupDetail
                                        item={selectedItem}
                                        onClose={() => setSelectedId(null)}
                                    />
                                </div>
                            </div>
                        )
                    ) : !dynamicPopup ? (
                        <div className={`pointer-events-none absolute z-[1000] ${popupPositionClass}`}>
                            <div className="pointer-events-auto">
                                <PopupDetail
                                    item={selectedItem}
                                    onClose={() => setSelectedId(null)}
                                />
                            </div>
                        </div>
                    ) : null
                )}

                {showLegend && (
                    <div
                        className={`pointer-events-none absolute z-[1000] ${
                            legendPosition === 'bottom-right'
                                ? 'bottom-6 right-3'
                                : 'bottom-4 left-3'
                        }`}
                    >
                        <div className="pointer-events-auto">
                            <KartuKeterangan />
                        </div>
                    </div>
                )}
            </div>

            {showStatusBar && (
                <StatusBar
                    lat={coords.lat}
                    lng={coords.lng}
                    zoom={currentZoom}
                    totalTitik={items.length}
                />
            )}
        </div>
    );
}

