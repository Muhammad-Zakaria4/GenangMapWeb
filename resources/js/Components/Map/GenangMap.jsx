import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, Polygon, TileLayer, ZoomControl, useMap, useMapEvents } from 'react-leaflet';
import { LocateFixed } from 'lucide-react';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import KartuKeterangan from '@/Components/Map/KartuKeterangan';
import KontrolLayer from '@/Components/Map/KontrolLayer';
import PopupDetail from '@/Components/Map/PopupDetail';
import StatusBar from '@/Components/Map/StatusBar';
import { createImpactAreaGeometry } from '@/Components/Map/impactAreaGeometry';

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

const POLYGON_STYLES = {
    berat: { color: '#E11D48', fillColor: '#E11D48', fillOpacity: 0.2, weight: 2 },
    sedang: { color: '#EAB308', fillColor: '#EAB308', fillOpacity: 0.2, weight: 2 },
    ringan: { color: '#10B981', fillColor: '#10B981', fillOpacity: 0.19, weight: 2 },
};

function getPolygonStyle(tingkat, isSelected) {
    const key = String(tingkat || '').toLowerCase();
    const base = POLYGON_STYLES[key] ?? {
        color: '#64748B',
        fillColor: '#94A3B8',
        fillOpacity: 0.18,
        weight: 2,
    };

    return {
        ...base,
        weight: isSelected ? 3 : base.weight,
        fillOpacity: isSelected ? Math.min(base.fillOpacity + 0.12, 0.4) : base.fillOpacity,
        opacity: isSelected ? 1 : 0.9,
    };
}

function toLatLngRing(coords) {
    if (!Array.isArray(coords)) return null;
    const ring = coords
        .map((pt) => {
            if (!Array.isArray(pt) || pt.length < 2) return null;
            const lng = Number(pt[0]);
            const lat = Number(pt[1]);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
            if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
            return [lat, lng];
        })
        .filter(Boolean);
    return ring.length >= 3 ? ring : null;
}

function extractPolygonPositions(geometry) {
    if (!geometry || typeof geometry !== 'object') return null;
    const { type, coordinates } = geometry;
    if (!Array.isArray(coordinates)) return null;

    if (type === 'Polygon') {
        // coordinates: [outerRing, ...holes]
        const rings = coordinates.map(toLatLngRing).filter(Boolean);
        return rings.length > 0 ? rings : null;
    }

    if (type === 'MultiPolygon') {
        // coordinates: [ [ [outerRing,...holes] ], ... ]
        const polygons = coordinates
            .map((poly) => (Array.isArray(poly) ? poly.map(toLatLngRing).filter(Boolean) : null))
            .filter((poly) => Array.isArray(poly) && poly.length > 0);
        return polygons.length > 0 ? polygons : null;
    }

    return null;
}

function centroidOfPositions(positions) {
    if (!Array.isArray(positions) || !Array.isArray(positions[0])) return null;

    // Polygon -> [ring, ...]; MultiPolygon -> [[ring, ...], ...]
    const ring =
        typeof positions[0][0]?.[0] === 'number' ? positions[0] : positions[0]?.[0];
    if (!Array.isArray(ring) || ring.length < 3) return null;

    const points = ring.slice(0, -1);
    const sum = points.reduce(
        (acc, pt) => ({ lat: acc.lat + Number(pt[0]), lng: acc.lng + Number(pt[1]) }),
        { lat: 0, lng: 0 }
    );
    const count = Math.max(1, points.length);
    return { lat: sum.lat / count, lng: sum.lng / count };
}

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

            // Avoid colliding with bottom-right layer/legend stack
            const brAvoidWidth = safeInsets?.bottomRightAvoidWidth ?? 0;
            const brAvoidHeight = safeInsets?.bottomRightAvoidHeight ?? 0;
            const collidesBottomRight =
                brAvoidWidth > 0 &&
                left + popupWidth > size.x - brAvoidWidth - edge &&
                top + popupHeight > size.y - brAvoidHeight - edge;

            if (collidesBottomRight) {
                const shiftedLeft = size.x - brAvoidWidth - popupWidth - edge * 1.5;
                if (shiftedLeft >= blAvoidWidth + edge) {
                    left = shiftedLeft;
                } else {
                    top = Math.max(topBound, size.y - brAvoidHeight - popupHeight - edge * 1.5);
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
    polygonFetchUrl = null,
    polygonFeatures = [],
    center = [-3.3195, 114.5903],
    zoom = 12,
    heightClass = 'h-[520px]',
    showLegend = true,
    showLayerControl = false,
    polygonCount = null,
    legendPosition = 'bottom-right',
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
    markerLayerVisible = undefined,
    polygonLayerVisible = undefined,
    polygonInteractive = true,
    onMarkerLayerVisibleChange = undefined,
    onPolygonLayerVisibleChange = undefined,
    mapChildren = null,
    children = null,
    className = '',
}) {
    const [items, setItems] = useState(initialItems ?? []);
    const [fetchedPolygonItems, setFetchedPolygonItems] = useState([]);
    const [internalSelectedId, setInternalSelectedId] = useState(initialSelectedId);
    const [selectedPolygonKey, setSelectedPolygonKey] = useState(null);
    const [popupPos, setPopupPos] = useState(null);
    const [internalShowMarkerLayer, setInternalShowMarkerLayer] = useState(true);
    const [internalShowPolygonLayer, setInternalShowPolygonLayer] = useState(true);
    const showMarkerLayer = markerLayerVisible ?? internalShowMarkerLayer;
    const showPolygonLayer = polygonLayerVisible ?? internalShowPolygonLayer;
    const clearSelection = () => {
        setSelectedPolygonKey(null);
        setInternalSelectedId(null);
        onSelect?.(null);
    };
    const setShowMarkerLayer = (value) => {
        onMarkerLayerVisibleChange?.(value);
        if (markerLayerVisible === undefined) setInternalShowMarkerLayer(value);
        if (!value) clearSelection();
    };
    const setShowPolygonLayer = (value) => {
        onPolygonLayerVisibleChange?.(value);
        if (polygonLayerVisible === undefined) setInternalShowPolygonLayer(value);
        if (!value) clearSelection();
    };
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
                const mapped = data.features.map((feature) => {
                    const geometry = feature?.geometry ?? null;
                    const pointCoords = geometry?.type === 'Point' ? geometry.coordinates : null;
                    const lng = Array.isArray(pointCoords)
                        ? pointCoords[0]
                        : feature?.properties?.lng;
                    const lat = Array.isArray(pointCoords)
                        ? pointCoords[1]
                        : feature?.properties?.lat;
                    const areaGeometry = extractPolygonPositions(geometry)
                        ? geometry
                        : feature?.properties?.area ?? feature?.properties?.polygon ?? null;

                    return {
                        ...feature.properties,
                        lng,
                        lat,
                        areaGeometry,
                    };
                });
                setItems(mapped);
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, [initialItems, fetchUrl]);

    useEffect(() => {
        if (!polygonFetchUrl) {
            setFetchedPolygonItems([]);
            return;
        }

        let cancelled = false;
        fetch(polygonFetchUrl)
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (cancelled || !data?.features) {
                    return;
                }
                const mapped = data.features
                    .map((feature) => {
                        const geometry = feature?.geometry ?? null;
                        const positions = extractPolygonPositions(geometry);
                        if (!positions) return null;
                        const centroid = centroidOfPositions(positions);
                        return {
                            ...(feature.properties ?? {}),
                            id: feature.properties?.id ?? feature.id,
                            areaGeometry: geometry,
                            lat: feature.properties?.lat ?? centroid?.lat,
                            lng: feature.properties?.lng ?? centroid?.lng,
                            is_polygon: true,
                        };
                    })
                    .filter(Boolean);
                setFetchedPolygonItems(mapped);
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, [polygonFetchUrl]);

    const polygonItems = useMemo(() => {
        const normalizedProps = (polygonFeatures ?? []).map((feature) => {
            const geometry = feature?.geometry ?? feature?.areaGeometry ?? null;
            const positions = extractPolygonPositions(geometry);
            if (!positions) return null;
            const centroid = centroidOfPositions(positions);
            const props = feature?.properties ?? feature ?? {};
            return {
                ...props,
                id: props.id ?? feature?.id,
                renderKey: `stored-${props.id ?? feature?.id ?? `${props.nama_area ?? ''}-${positions.length}`}`,
                selectionId: props.genangan_id ?? props.genanganId ?? props.id ?? feature?.id,
                areaGeometry: geometry,
                lat: props.lat ?? centroid?.lat,
                lng: props.lng ?? centroid?.lng,
                is_polygon: true,
            };
        }).filter(Boolean);

        const normalizedFetched = fetchedPolygonItems.map((item) => ({
            ...item,
            renderKey: `stored-${item.id}`,
            selectionId: item.genangan_id ?? item.genanganId ?? item.id,
        }));
        const storedPolygons = [...normalizedProps, ...normalizedFetched];
        const storedByGenanganId = new Map();
        for (const polygon of storedPolygons) {
            const genanganId = polygon.genangan_id ?? polygon.genanganId;
            if (genanganId != null && !storedByGenanganId.has(String(genanganId))) {
                storedByGenanganId.set(String(genanganId), polygon);
            }
        }

        const impactAreas = items.flatMap((marker) => {
            if (marker?.id == null) return [];
            const linkedPolygon = storedByGenanganId.get(String(marker.id));
            const geometry =
                extractPolygonPositions(marker.areaGeometry) ? marker.areaGeometry
                    : linkedPolygon?.areaGeometry ?? createImpactAreaGeometry(marker);
            if (!extractPolygonPositions(geometry)) return [];

            const properties = linkedPolygon ?? {};
            const isDemonstration = !linkedPolygon || Boolean(properties.adalah_demonstrasi);
            return [{
                ...marker,
                ...properties,
                id: `impact-area-${marker.id}`,
                renderKey: `impact-${marker.id}`,
                selectionId: marker.id,
                nama_lokasi: marker.nama_lokasi,
                nama_area: marker.nama_lokasi,
                kecamatan: marker.kecamatan,
                tingkat: marker.tingkat,
                tinggi_cm: marker.tinggi_cm,
                penyebab: marker.penyebab,
                deskripsi: marker.deskripsi,
                waktu_relatif: marker.waktu_relatif,
                diperbarui_wita: marker.diperbarui_wita,
                keterangan: properties.keterangan || marker.penyebab || marker.deskripsi,
                adalah_demonstrasi: isDemonstration,
                is_polygon: true,
                areaGeometry: geometry,
                lat: marker.lat,
                lng: marker.lng,
            }];
        });

        const linkedGenanganIds = new Set(
            [...storedByGenanganId.keys()]
        );
        const standalonePolygons = storedPolygons.filter((polygon) => {
            const genanganId = polygon.genangan_id ?? polygon.genanganId;
            return genanganId == null || !linkedGenanganIds.has(String(genanganId));
        });
        const combined = [...impactAreas, ...standalonePolygons];
        const seen = new Set();

        return combined
            .map((item) => {
                const positions = extractPolygonPositions(item?.areaGeometry);
                if (!positions) return null;
                const key = String(item?.renderKey ?? item?.id ?? `${item?.nama_area ?? ''}-${positions.length}`);
                if (seen.has(key)) return null;
                seen.add(key);
                const centroid = centroidOfPositions(positions);
                return {
                    key,
                    item: {
                        ...item,
                        lat: item?.lat ?? centroid?.lat,
                        lng: item?.lng ?? centroid?.lng,
                        is_polygon: true,
                    },
                    positions,
                };
            })
            .filter(Boolean);
    }, [items, polygonFeatures, fetchedPolygonItems]);

    const selectedItem = useMemo(() => {
        if (selectedPolygonKey !== null) {
            return polygonItems.find(({ key }) => key === selectedPolygonKey)?.item ?? null;
        }
        return items.find((item) => String(item.id) === String(selectedId)) ??
            polygonItems.find(({ item }) => String(item.selectionId) === String(selectedId))?.item ??
            null;
    }, [items, polygonItems, selectedId, selectedPolygonKey]);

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

                    {showPolygonLayer &&
                        polygonItems.map(({ item, positions, key }) => (
                            <Polygon
                                key={`polygon-${key}`}
                                positions={positions}
                                pathOptions={getPolygonStyle(item.tingkat, key === selectedPolygonKey)}
                                interactive={polygonInteractive}
                                eventHandlers={
                                    polygonInteractive
                                        ? {
                                            click: () => {
                                                setSelectedPolygonKey(key);
                                                setSelectedId(item.selectionId ?? item.id);
                                            },
                                        }
                                        : undefined
                                }
                            />
                        ))}

                    {showMarkerLayer &&
                        items.map((item) => {
                            const lat = Number(item.lat);
                            const lng = Number(item.lng);
                            if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
                                return null;
                            }

                            return (
                                <Marker
                                    key={item.id}
                                    position={[lat, lng]}
                                    icon={createGenanganIcon(item.tingkat, item.id === selectedId)}
                                    eventHandlers={{
                                        click: () => {
                                            setSelectedPolygonKey(null);
                                            setSelectedId(item.id);
                                        },
                                    }}
                                />
                            );
                        })}
                    {mapChildren}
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

                {(showLayerControl || showLegend) && (
                    <div
                        className={`pointer-events-none absolute z-[1000] flex max-h-[calc(100%-6rem)] flex-col gap-2 overflow-y-auto rounded-card ${
                            legendPosition === 'bottom-left'
                                ? 'bottom-3 left-3 w-[178px] sm:bottom-5 sm:left-4 sm:w-[212px]'
                                : 'bottom-3 right-3 w-[178px] sm:bottom-5 sm:right-4 sm:w-[212px]'
                        }`}
                    >
                        {showLayerControl && (
                            <div className="pointer-events-auto">
                                <KontrolLayer
                                    showMarkerLayer={showMarkerLayer}
                                    showPolygonLayer={showPolygonLayer}
                                    onToggleMarker={setShowMarkerLayer}
                                    onTogglePolygon={setShowPolygonLayer}
                                    markerCount={items.length}
                                    polygonCount={polygonCount ?? polygonItems.length}
                                />
                            </div>
                        )}
                        {showLegend && (
                            <div className="pointer-events-auto">
                                <KartuKeterangan />
                            </div>
                        )}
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
