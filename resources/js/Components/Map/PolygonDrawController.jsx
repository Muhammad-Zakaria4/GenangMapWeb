import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-draw';
import 'leaflet-draw/dist/leaflet.draw.css';

// leaflet-draw 1.0.4 uses an undeclared `type` global in GeometryUtil.readableArea,
// which throws in ESM strict mode when showArea is enabled. Replace it with a strict-safe version.
if (L.GeometryUtil) {
    L.GeometryUtil.readableArea = function (area, isMetric, precision) {
        const p = L.Util.extend({ km: 2, ha: 2, m: 0, ac: 2, mi: 2, yd: 0 }, precision);
        if (isMetric) {
            const units = typeof isMetric === 'string' ? [isMetric] : Array.isArray(isMetric) ? isMetric : ['ha', 'm'];
            if (area >= 1000000 && units.includes('km')) {
                return L.GeometryUtil.formattedNumber(area * 0.000001, p.km) + ' km²';
            }
            if (area >= 10000 && units.includes('ha')) {
                return L.GeometryUtil.formattedNumber(area * 0.0001, p.ha) + ' ha';
            }
            return L.GeometryUtil.formattedNumber(area, p.m) + ' m²';
        }
        const yards = area / 0.836127;
        if (yards >= 3097600) return L.GeometryUtil.formattedNumber(yards / 3097600, p.mi) + ' mi²';
        if (yards >= 4840) return L.GeometryUtil.formattedNumber(yards / 4840, p.ac) + ' acres';
        return L.GeometryUtil.formattedNumber(yards, p.yd) + ' yd²';
    };
}

const LEVEL_STYLES = {
    berat: { color: '#E11D48', fillColor: '#E11D48', fillOpacity: 0.22, weight: 2 },
    sedang: { color: '#CA8A04', fillColor: '#EAB308', fillOpacity: 0.22, weight: 2 },
    ringan: { color: '#059669', fillColor: '#10B981', fillOpacity: 0.2, weight: 2 },
};

function styleFor(tingkat, selected = false) {
    const base = LEVEL_STYLES[String(tingkat || '').toLowerCase()] ?? {
        color: '#64748B',
        fillColor: '#94A3B8',
        fillOpacity: 0.18,
        weight: 2,
    };
    return {
        ...base,
        weight: selected ? 3 : base.weight,
        fillOpacity: selected ? Math.min(base.fillOpacity + 0.12, 0.42) : base.fillOpacity,
        opacity: 1,
    };
}

function toGeoJsonGeometry(layer) {
    const geo = layer.toGeoJSON();
    return geo?.geometry ?? null;
}

export default function PolygonDrawController({
    polygons = [],
    draftGeometry = null,
    selectedId = null,
    activeTool = null, // 'draw' | 'edit' | 'delete' | null
    editCommitVersion = 0,
    visible = true,
    onDrawCreated = () => {},
    onEdited = () => {},
    onDeleted = () => {},
    onSelect = () => {},
    onToolDone = () => {},
}) {
    const map = useMap();
    const groupRef = useRef(null);
    const draftGroupRef = useRef(null);
    const drawHandlerRef = useRef(null);
    const editHandlerRef = useRef(null);
    const layerByIdRef = useRef(new Map());
    const polygonsRef = useRef(polygons);
    const activeToolRef = useRef(activeTool);
    const visibleRef = useRef(visible);
    const onDrawCreatedRef = useRef(onDrawCreated);
    const onEditedRef = useRef(onEdited);
    const onDeletedRef = useRef(onDeleted);
    const onSelectRef = useRef(onSelect);
    const onToolDoneRef = useRef(onToolDone);

    polygonsRef.current = polygons;
    activeToolRef.current = activeTool;
    visibleRef.current = visible;
    onDrawCreatedRef.current = onDrawCreated;
    onEditedRef.current = onEdited;
    onDeletedRef.current = onDeleted;
    onSelectRef.current = onSelect;
    onToolDoneRef.current = onToolDone;

    useEffect(() => {
        const group = L.featureGroup().addTo(map);
        const draftGroup = L.featureGroup().addTo(map);
        groupRef.current = group;
        draftGroupRef.current = draftGroup;
        return () => {
            if (drawHandlerRef.current) {
                try { drawHandlerRef.current.disable(); } catch {}
            }
            if (editHandlerRef.current) {
                try { editHandlerRef.current.disable(); } catch {}
            }
            group.clearLayers();
            draftGroup.clearLayers();
            map.removeLayer(group);
            map.removeLayer(draftGroup);
            groupRef.current = null;
            draftGroupRef.current = null;
        };
    }, [map]);

    useEffect(() => {
        const group = draftGroupRef.current;
        if (!group) return;
        group.clearLayers();
        if (!draftGeometry) return;

        L.geoJSON(
            { type: 'Feature', geometry: draftGeometry, properties: {} },
            {
                style: {
                    color: '#0046FF',
                    fillColor: '#0046FF',
                    fillOpacity: 0.18,
                    weight: 2,
                    dashArray: '6 5',
                },
                interactive: false,
            }
        ).addTo(group);
    }, [draftGeometry]);

    // Sync polygon layers from props
    useEffect(() => {
        const group = groupRef.current;
        if (!group) return;

        group.clearLayers();
        layerByIdRef.current.clear();

        for (const feature of polygons) {
            const geometry = feature?.geometry;
            if (!geometry || (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon')) {
                continue;
            }
            const props = feature.properties ?? {};
            const id = props.id ?? feature.id;
            const tingkat = props.tingkat;

            const gj = L.geoJSON({ type: 'Feature', geometry, properties: props }, {
                style: () => styleFor(tingkat, String(id) === String(selectedId)),
            });

            gj.eachLayer((layer) => {
                layer.__areaId = id;
                layer.__tingkat = tingkat;
                layer.on('click', () => {
                    if (activeToolRef.current === 'delete') {
                        onDeletedRef.current([id]);
                    } else {
                        onSelectRef.current(id);
                    }
                });
                group.addLayer(layer);
                layerByIdRef.current.set(String(id), layer);
            });
        }

        if (visibleRef.current && !map.hasLayer(group)) {
            group.addTo(map);
        } else if (!visibleRef.current && map.hasLayer(group)) {
            map.removeLayer(group);
        }
    }, [polygons, selectedId, map]);

    // Show / hide polygon group without losing data
    useEffect(() => {
        const group = groupRef.current;
        if (!group) return;
        if (visible && !map.hasLayer(group)) {
            group.addTo(map);
        } else if (!visible && map.hasLayer(group)) {
            try { editHandlerRef.current?.disable(); } catch {}
            editHandlerRef.current = null;
            map.removeLayer(group);
        }
    }, [visible, map]);

    // Draw created
    useEffect(() => {
        const handler = (e) => {
            const layer = e.layer;
            const geometry = toGeoJsonGeometry(layer);
            if (!geometry) return;
            // The parent renders the in-progress geometry as a separate draft layer.
            if (groupRef.current?.hasLayer(layer)) {
                groupRef.current.removeLayer(layer);
            }
            onDrawCreatedRef.current(geometry);
            onToolDoneRef.current('draw');
        };
        map.on(L.Draw.Event.CREATED, handler);
        return () => {
            map.off(L.Draw.Event.CREATED, handler);
        };
    }, [map]);

    // Edited
    useEffect(() => {
        const handler = (e) => {
            const updates = [];
            const perId = new Map();

            e.layers.eachLayer((layer) => {
                const id = layer.__areaId;
                const geometry = toGeoJsonGeometry(layer);
                if (id != null && geometry) {
                    const key = String(id);
                    if (!perId.has(key)) {
                        perId.set(key, { id, geometries: [] });
                    }
                    perId.get(key).geometries.push(geometry);
                }
            });

            perId.forEach(({ id, geometries }) => {
                const original = (polygonsRef.current || []).find(
                    (f) => String(f?.properties?.id) === String(id)
                );
                const isMulti =
                    original?.geometry?.type === 'MultiPolygon' || geometries.length > 1;

                let geometry;
                if (isMulti) {
                    geometry = {
                        type: 'MultiPolygon',
                        coordinates: geometries.map((g) =>
                            g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates]
                        ).flat(),
                    };
                } else {
                    geometry = geometries[0];
                }

                updates.push({ id, geometry });
            });

            if (updates.length > 0) {
                onEditedRef.current(updates);
            }
            onToolDoneRef.current('edit');
        };
        map.on(L.Draw.Event.EDITED, handler);
        return () => {
            map.off(L.Draw.Event.EDITED, handler);
        };
    }, [map]);

    // Tool activation (delete uses explicit click + parent confirmation, never auto-deletes)
    useEffect(() => {
        const group = groupRef.current;
        const container = map.getContainer();
        if (container) {
            container.style.cursor = activeTool === 'draw' ? 'crosshair' : activeTool === 'delete' ? 'pointer' : '';
        }

        if (!group || !visible) return;

        // disable existing handlers
        if (drawHandlerRef.current) {
            try { drawHandlerRef.current.disable(); } catch {}
            drawHandlerRef.current = null;
        }
        if (editHandlerRef.current) {
            try { editHandlerRef.current.disable(); } catch {}
            editHandlerRef.current = null;
        }

        if (activeTool === 'draw') {
            const handler = new L.Draw.Polygon(map, {
                featureGroup: group,
                allowIntersection: false,
                showArea: true,
                shapeOptions: {
                    color: '#0046FF',
                    fillColor: '#0046FF',
                    fillOpacity: 0.18,
                    weight: 2,
                },
            });
            drawHandlerRef.current = handler;
            handler.enable();
        } else if (activeTool === 'edit') {
            const selectedLayer = layerByIdRef.current.get(String(selectedId));
            if (!selectedLayer) {
                onToolDoneRef.current('edit');
                return;
            }
            const handler = new L.EditToolbar.Edit(map, {
                featureGroup: L.featureGroup([selectedLayer]),
            });
            editHandlerRef.current = handler;
            handler.enable();
        }

        return () => {
            if (activeTool === 'draw' && drawHandlerRef.current) {
                try { drawHandlerRef.current.disable(); } catch {}
            }
        };
    }, [activeTool, map, polygons, selectedId, visible]);

    // Disable handlers when tool cancelled externally
    useEffect(() => {
        if (activeTool !== 'draw' && drawHandlerRef.current) {
            try { drawHandlerRef.current.disable(); } catch {}
            drawHandlerRef.current = null;
        }
        if (activeTool !== 'edit' && editHandlerRef.current) {
            try { editHandlerRef.current.disable(); } catch {}
            editHandlerRef.current = null;
        }
    }, [activeTool]);

    useEffect(() => {
        if (editCommitVersion > 0) {
            editHandlerRef.current?.save();
        }
    }, [editCommitVersion]);

    // Update selected style
    useEffect(() => {
        layerByIdRef.current.forEach((layer, id) => {
            if (typeof layer.setStyle === 'function') {
                layer.setStyle(styleFor(layer.__tingkat, String(id) === String(selectedId)));
            }
        });
    }, [selectedId]);

    return null;
}
