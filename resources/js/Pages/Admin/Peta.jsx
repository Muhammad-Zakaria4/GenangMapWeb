import { useEffect, useMemo, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import { ArrowRight, Pencil, Plus, Save, Search, Trash2, Upload, Waves } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import BilahFilter from '@/Components/Admin/BilahFilter';
import PemilihTanggal from '@/Components/Admin/PemilihTanggal';
import BadgeStatus from '@/Components/Admin/BadgeStatus';
import SeverityBadge from '@/Components/UI/SeverityBadge';
import GenangMap from '@/Components/Map/GenangMap';
import PolygonDrawController from '@/Components/Map/PolygonDrawController';

const INITIAL_LIST_LIMIT = 8;

const DEFAULT_FORM = {
    nama_area: '',
    kecamatan_id: '',
    tingkat: 'ringan',
    tinggi_cm: '',
    status: 'aktif',
    keterangan: '',
};

const DEMO_PREFIX = '[DATA DEMONSTRASI - bukan kejadian nyata]';
const EARTH_RADIUS_M = 6371000;

function ringAreaMeters(ring) {
    if (!Array.isArray(ring) || ring.length < 4) return 0;
    const cosLat = Math.cos((ring[0][1] * Math.PI) / 180);
    const mPerDegLat = (Math.PI / 180) * EARTH_RADIUS_M;
    const mPerDegLng = mPerDegLat * cosLat;
    let sum = 0;
    for (let i = 0; i < ring.length - 1; i += 1) {
        const [x1, y1] = ring[i];
        const [x2, y2] = ring[i + 1];
        sum += x1 * mPerDegLng * (y2 * mPerDegLat) - x2 * mPerDegLng * (y1 * mPerDegLat);
    }
    return Math.abs(sum) / 2;
}

function describeGeometry(geometry) {
    if (!geometry) return null;
    const polygons =
        geometry.type === 'Polygon'
            ? [geometry.coordinates]
            : geometry.type === 'MultiPolygon'
              ? geometry.coordinates
              : [];
    const rings = polygons.flat();
    const points = rings.reduce((total, ring) => total + Math.max((ring?.length ?? 1) - 1, 0), 0);
    const areaM2 = polygons.reduce((total, polygonRings) => {
        const outer = ringAreaMeters(polygonRings[0]);
        const holes = polygonRings.slice(1).reduce((sum, ring) => sum + ringAreaMeters(ring), 0);
        return total + Math.max(outer - holes, 0);
    }, 0);
    const areaLabel =
        areaM2 >= 10000
            ? `${(areaM2 / 10000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} ha`
            : `${Math.round(areaM2).toLocaleString('id-ID')} m²`;

    return {
        type: geometry.type === 'MultiPolygon' ? 'MultiPolygon' : 'Polygon',
        points,
        areaLabel,
    };
}

function csrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
}

async function refreshCsrfToken() {
    const res = await fetch('/admin/api/csrf-token', {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin',
        cache: 'no-store',
    });

    if (!res.ok || res.redirected) {
        throw new Error(
            res.redirected
                ? 'Sesi admin berakhir. Silakan masuk kembali.'
                : 'Token keamanan gagal diperbarui. Muat ulang halaman.'
        );
    }

    const data = await res.json().catch(() => ({}));
    if (typeof data.token !== 'string' || data.token === '') {
        throw new Error('Token keamanan tidak tersedia. Muat ulang halaman.');
    }

    document.querySelector('meta[name="csrf-token"]')?.setAttribute('content', data.token);
    return data.token;
}

async function apiJson(url, options = {}) {
    const send = async (token) => {
        const res = await fetch(url, {
            ...options,
            headers: {
                ...(options.headers || {}),
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': token,
                'X-Requested-With': 'XMLHttpRequest',
            },
            credentials: 'same-origin',
        });

        return { res, data: await res.json().catch(() => ({})) };
    };

    let { res, data } = await send(csrfToken());
    if (res.status === 419) {
        ({ res, data } = await send(await refreshCsrfToken()));
    }

    if (!res.ok) {
        const message =
            data?.message ||
            (data?.errors ? Object.values(data.errors).flat().join(' ') : 'Permintaan gagal.');
        const error = new Error(message);
        error.data = data;
        throw error;
    }
    return data;
}

export default function AdminPeta({ kecamatanList = [] }) {
    const [allItems, setAllItems] = useState([]);
    const [kecamatanId, setKecamatanId] = useState('');
    const [status, setStatus] = useState('');
    const [tingkat, setTingkat] = useState('');
    const [tanggal, setTanggal] = useState('');
    const [mapSearch, setMapSearch] = useState('');
    const [listSearch, setListSearch] = useState('');
    const [selectedId, setSelectedId] = useState(null);
    const [showAllList, setShowAllList] = useState(false);
    const [panelTab, setPanelTab] = useState('polygons');

    // Polygon management
    const [polygonFeatures, setPolygonFeatures] = useState([]);
    const [activeTool, setActiveTool] = useState(null); // draw | edit | delete | null
    const [editCommitVersion, setEditCommitVersion] = useState(0);
    const [selectedPolygonId, setSelectedPolygonId] = useState(null);
    const [formMode, setFormMode] = useState(null); // 'create' | 'edit' | null
    const [formData, setFormData] = useState(DEFAULT_FORM);
    const [draftGeometry, setDraftGeometry] = useState(null);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState(null);
    const [error, setError] = useState(null);
    const [importing, setImporting] = useState(false);
    const [confirmDeleteIds, setConfirmDeleteIds] = useState(null);
    const [pendingEdits, setPendingEdits] = useState([]);
    const [showMarkerLayer, setShowMarkerLayer] = useState(true);
    const [showPolygonLayer, setShowPolygonLayer] = useState(true);
    const fileInputRef = useRef(null);
    const mapSectionRef = useRef(null);

    const scrollToMap = () => {
        mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    useEffect(() => {
        let cancelled = false;

        fetch('/admin/api/genangan')
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (cancelled || !data?.features) return;
                const mapped = data.features.map((feature) => ({
                    ...feature.properties,
                    lng: feature.geometry.coordinates[0],
                    lat: feature.geometry.coordinates[1],
                }));
                setAllItems(mapped);
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, []);

    const loadPolygons = async () => {
        try {
            const data = await fetch('/admin/api/area-genangan', {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            }).then((r) => (r.ok ? r.json() : null));
            if (data?.features) {
                setPolygonFeatures(data.features);
            }
        } catch {
            // silent; list can remain empty
        }
    };

    useEffect(() => {
        loadPolygons();
    }, []);

    const filteredItems = useMemo(() => {
        const q = (mapSearch || listSearch).trim().toLowerCase();

        return allItems.filter((item) => {
            if (item.status === 'menunggu') return false;
            if (kecamatanId && String(item.kecamatan_id) !== String(kecamatanId)) return false;
            if (status && item.status !== status) return false;
            if (tingkat && item.tingkat !== tingkat) return false;
            if (tanggal && item.tanggal_iso !== tanggal) return false;
            if (q) {
                const lokasi = String(item.nama_lokasi || '').toLowerCase();
                const kec = String(item.kecamatan || '').toLowerCase();
                const kode = String(item.kode || '').toLowerCase();
                if (!lokasi.includes(q) && !kec.includes(q) && !kode.includes(q)) return false;
            }
            return true;
        });
    }, [allItems, kecamatanId, status, tingkat, tanggal, mapSearch, listSearch]);

    const filteredPolygons = useMemo(() => {
        const q = (mapSearch || listSearch).trim().toLowerCase();

        return polygonFeatures.filter((feature) => {
            const p = feature.properties ?? {};
            if (kecamatanId && String(p.kecamatan_id) !== String(kecamatanId)) return false;
            if (tingkat && p.tingkat !== tingkat) return false;
            if (q) {
                const hay = [p.nama_area, p.kecamatan, p.keterangan]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [polygonFeatures, kecamatanId, tingkat, mapSearch, listSearch]);

    const visibleListItems = useMemo(
        () => (showAllList ? filteredItems : filteredItems.slice(0, INITIAL_LIST_LIMIT)),
        [filteredItems, showAllList]
    );

    const selectedPolygon = useMemo(
        () => polygonFeatures.find((f) => String(f.properties?.id) === String(selectedPolygonId)) ?? null,
        [polygonFeatures, selectedPolygonId]
    );

    const geometryInfo = useMemo(() => describeGeometry(draftGeometry), [draftGeometry]);
    const selectedGeometryInfo = useMemo(
        () => describeGeometry(selectedPolygon?.geometry),
        [selectedPolygon]
    );

    const resetPolygonForm = () => {
        setFormMode(null);
        setFormData(DEFAULT_FORM);
        setDraftGeometry(null);
    };

    const handleReset = () => {
        setKecamatanId('');
        setStatus('');
        setTingkat('');
        setTanggal('');
        setMapSearch('');
        setListSearch('');
        setSelectedId(null);
        setShowAllList(false);
    };

    const startDraw = () => {
        setError(null);
        setNotice(null);
        setPanelTab('polygons');
        setShowPolygonLayer(true);
        setSelectedPolygonId(null);
        resetPolygonForm();
        setActiveTool('draw');
        scrollToMap();
    };

    const handleDrawCreated = (geometry) => {
        setDraftGeometry(geometry);
        setFormData(DEFAULT_FORM);
        setFormMode('create');
        setActiveTool(null);
    };

    const handleToolDone = (tool) => {
        if (tool !== 'draw') {
            setActiveTool(null);
        }
    };

    const openEditForm = (feature) => {
        const p = feature?.properties ?? {};
        setSelectedPolygonId(p.id);
        setFormMode('edit');
        setDraftGeometry(feature.geometry ?? null);
        setFormData({
            nama_area: p.nama_area ?? '',
            kecamatan_id: p.kecamatan_id != null ? String(p.kecamatan_id) : '',
            tingkat: p.tingkat ?? 'ringan',
            tinggi_cm: p.tinggi_cm ?? '',
            status: p.status ?? 'aktif',
            keterangan: p.keterangan ?? '',
        });
        setError(null);
        setNotice(null);
    };

    const handleSelectPolygon = (id) => {
        setSelectedPolygonId(id);
        setPanelTab('polygons');
        setError(null);
        setNotice(null);
    };

    const buildKeterangan = (value, status) => {
        const text = (value ?? '').trim();
        if (status !== 'demonstrasi') return text || null;
        if (text.includes(DEMO_PREFIX)) return text;
        return `${DEMO_PREFIX} ${text}`.trim();
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError(null);
        setNotice(null);

        if (!draftGeometry) {
            setError('Geometri polygon belum tersedia. Gambar polygon terlebih dahulu.');
            return;
        }
        if (!formData.nama_area.trim()) {
            setError('Nama area genangan wajib diisi.');
            return;
        }

        const payload = {
            nama_area: formData.nama_area.trim(),
            kecamatan_id: formData.kecamatan_id ? Number(formData.kecamatan_id) : null,
            tingkat: formData.tingkat,
            tinggi_cm: formData.tinggi_cm === '' ? null : Number(formData.tinggi_cm),
            status: formData.status || 'aktif',
            keterangan: buildKeterangan(formData.keterangan, formData.status),
            geometry: draftGeometry,
        };

        setSaving(true);
        try {
            if (formMode === 'edit' && selectedPolygonId) {
                await apiJson(`/admin/api/area-genangan/${selectedPolygonId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload),
                });
                setNotice('Area polygon berhasil diperbarui.');
            } else {
                await apiJson('/admin/api/area-genangan', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                });
                setNotice('Area polygon berhasil disimpan.');
            }
            setPendingEdits((prev) =>
                prev.filter((edit) => String(edit.id) !== String(selectedPolygonId))
            );
            await loadPolygons();
            resetPolygonForm();
            setSelectedPolygonId(null);
        } catch (err) {
            setError(err.message || 'Gagal menyimpan area polygon.');
        } finally {
            setSaving(false);
        }
    };

    const requestDelete = (ids) => {
        const list = (Array.isArray(ids) ? ids : [ids]).filter((id) => id != null);
        if (list.length === 0) return;
        setConfirmDeleteIds(list.map(String));
    };

    const confirmDelete = async () => {
        const ids = confirmDeleteIds;
        if (!ids || ids.length === 0) return;

        setConfirmDeleteIds(null);
        setError(null);
        setNotice(null);
        setSaving(true);
        try {
            for (const id of ids) {
                await apiJson(`/admin/api/area-genangan/${id}`, { method: 'DELETE' });
            }
            setNotice(
                ids.length > 1
                    ? `${ids.length} area polygon berhasil dihapus.`
                    : 'Area polygon berhasil dihapus.'
            );
            setPendingEdits((prev) => prev.filter((edit) => !ids.includes(String(edit.id))));
            if (ids.includes(String(selectedPolygonId))) {
                setSelectedPolygonId(null);
                resetPolygonForm();
            }
            await loadPolygons();
        } catch (err) {
            setError(err.message || 'Gagal menghapus area polygon.');
        } finally {
            setSaving(false);
            setActiveTool(null);
        }
    };

    const handleEditedGeometries = (updates) => {
        // Draft geometry edits require explicit Simpan / Batal before touching the database
        setError(null);
        setNotice('Bentuk polygon diperbarui. Simpan formulir untuk menyimpan perubahan.');

        const updateMap = new Map(updates.map((u) => [String(u.id), u.geometry]));
        setPolygonFeatures((prev) =>
            prev.map((feature) => {
                const geometry = updateMap.get(String(feature.properties?.id));
                return geometry ? { ...feature, geometry } : feature;
            })
        );
        setPendingEdits((prev) => {
            const next = new Map(prev.map((u) => [String(u.id), u.geometry]));
            updates.forEach((u) => next.set(String(u.id), u.geometry));
            return Array.from(next, ([id, geometry]) => ({ id, geometry }));
        });

        if (updates[0]) {
            const feature = polygonFeatures.find(
                (f) => String(f.properties?.id) === String(updates[0].id)
            );
            const p = feature?.properties ?? {};
            const geometry = updates[0].geometry;
            setSelectedPolygonId(updates[0].id);
            setFormMode('edit');
            setDraftGeometry(geometry);
            setFormData({
                nama_area: p.nama_area ?? '',
                kecamatan_id: p.kecamatan_id != null ? String(p.kecamatan_id) : '',
                tingkat: p.tingkat ?? 'ringan',
                tinggi_cm: p.tinggi_cm ?? '',
                status: p.status ?? 'aktif',
                keterangan: p.keterangan ?? '',
            });
        }
        setActiveTool(null);
    };

    const cancelPolygonForm = async () => {
        const selectedId = selectedPolygonId;
        const hasPendingGeometry = pendingEdits.some(
            (edit) => String(edit.id) === String(selectedId)
        );
        setActiveTool(null);
        if (formMode === 'edit') {
            setPendingEdits((prev) =>
                prev.filter((edit) => String(edit.id) !== String(selectedId))
            );
            await loadPolygons();
        } else if (hasPendingGeometry) {
            setPendingEdits((prev) =>
                prev.filter((edit) => String(edit.id) !== String(selectedId))
            );
        }
        setError(null);
        setNotice(null);
        resetPolygonForm();
        setSelectedPolygonId(null);
    };

    const handleDeletedByTool = (ids) => {
        requestDelete(ids);
        setActiveTool(null);
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleImportFile = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        setError(null);
        setNotice(null);
        setImporting(true);
        try {
            const text = await file.text();
            const parsed = JSON.parse(text);
            const result = await apiJson('/admin/api/area-genangan/import', {
                method: 'POST',
                body: JSON.stringify({ geojson: parsed }),
            });
            setNotice(result?.message || 'GeoJSON berhasil diimpor.');
            await loadPolygons();
        } catch (err) {
            setError(err.message || 'Gagal impor GeoJSON. Pastikan file berisi Polygon/MultiPolygon yang valid.');
        } finally {
            setImporting(false);
        }
    };

    return (
        <AdminLayout activeMenu="peta" showSearch={false}>
            <Head title="Peta Genangan" />

            <div className="flex flex-col gap-5">
                <div>
                    <h1 className="text-[32px] font-bold tracking-tight text-text">Peta Genangan</h1>
                    <p className="mt-1 text-base text-text-muted">
                        Pantau sebaran dan tingkat genangan di seluruh wilayah Kota Banjarmasin
                        secara real-time.
                    </p>
                </div>

                <BilahFilter
                    filters={[
                        {
                            key: 'kecamatan',
                            label: 'Kecamatan',
                            value: kecamatanId,
                            onChange: setKecamatanId,
                            options: [
                                { value: '', label: 'Semua Kecamatan' },
                                ...kecamatanList.map((kec) => ({ value: String(kec.id), label: kec.nama })),
                            ],
                        },
                        {
                            key: 'status',
                            label: 'Status Genangan',
                            value: status,
                            onChange: setStatus,
                            options: [
                                { value: '', label: 'Semua Status' },
                                { value: 'terverifikasi', label: 'Terverifikasi' },
                                { value: 'selesai', label: 'Selesai' },
                            ],
                        },
                        {
                            key: 'tingkat',
                            label: 'Tingkat Genangan',
                            value: tingkat,
                            onChange: setTingkat,
                            options: [
                                { value: '', label: 'Semua Tingkat' },
                                { value: 'berat', label: 'Berat' },
                                { value: 'sedang', label: 'Sedang' },
                                { value: 'ringan', label: 'Ringan' },
                            ],
                        },
                    ]}
                    extra={
                        <PemilihTanggal
                            mode="single"
                            label="Tanggal"
                            value={tanggal}
                            onChange={setTanggal}
                            className="min-w-[185px] flex-1"
                        />
                    }
                    onReset={handleReset}
                />

                <div ref={mapSectionRef} className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                    <div className="xl:col-span-8">
                        <GenangMap
                            items={filteredItems}
                            heightClass="h-[520px] sm:h-[640px]"
                            showLegend
                            showLayerControl
                            showStatusBar={false}
                            zoomPosition="topright"
                            showLocateControl
                            showPopup={false}
                            showDistrictLabels
                            selectedId={selectedId}
                            onSelect={setSelectedId}
                            markerLayerVisible={showMarkerLayer}
                            polygonLayerVisible={showPolygonLayer}
                            onMarkerLayerVisibleChange={setShowMarkerLayer}
                            onPolygonLayerVisibleChange={setShowPolygonLayer}
                            focusOnInitialSelected
                            className="rounded-card"
                            mapChildren={
                                <PolygonDrawController
                                    polygons={filteredPolygons}
                                    draftGeometry={formMode === 'create' ? draftGeometry : null}
                                    selectedId={selectedPolygonId}
                                    activeTool={activeTool}
                                    editCommitVersion={editCommitVersion}
                                    visible={showPolygonLayer}
                                    onDrawCreated={handleDrawCreated}
                                    onEdited={handleEditedGeometries}
                                    onDeleted={handleDeletedByTool}
                                    onSelect={handleSelectPolygon}
                                    onToolDone={handleToolDone}
                                />
                            }
                        >
                            <div className="pointer-events-none absolute left-3 top-4 z-[1000] w-[300px] max-w-[calc(100vw-6rem)]">
                                <div className="pointer-events-auto flex h-12 items-center rounded-pill border border-border bg-surface px-4 shadow-card">
                                    <Search className="mr-2.5 size-4 shrink-0 text-text-muted" />
                                    <input
                                        type="search"
                                        value={mapSearch}
                                        onChange={(e) => setMapSearch(e.target.value)}
                                        placeholder="Cari lokasi, jalan, atau alamat..."
                                        className="w-full bg-transparent text-[13px] text-text placeholder:text-text-placeholder focus:outline-none"
                                    />
                                </div>
                            </div>

                        </GenangMap>
                    </div>

                    <aside className="flex min-h-[520px] flex-col overflow-hidden rounded-card border border-border bg-surface xl:h-[640px] xl:min-h-0 xl:col-span-4">
                        {formMode ? (
                            <>
                                <div className="border-b border-border px-4 py-4">
                                    <h2 className="text-[15px] font-semibold text-text">
                                        {formMode === 'create' ? 'Area Polygon Baru' : 'Edit Area Polygon'}
                                    </h2>
                                    <p className="mt-1 text-xs leading-relaxed text-text-muted">
                                        Lengkapi informasi area. Geometri dapat disesuaikan langsung pada peta.
                                    </p>
                                </div>

                                <form
                                    onSubmit={handleSave}
                                    className="flex min-h-0 flex-1 flex-col"
                                >
                                    <div className="flex-1 space-y-4 overflow-y-auto p-4">
                                        {error && (
                                            <div className="rounded-control border border-berat/30 bg-berat-tint px-3 py-2.5 text-xs text-berat-text">
                                                {error}
                                            </div>
                                        )}
                                        {notice && (
                                            <div className="rounded-control border border-ringan/30 bg-ringan-tint px-3 py-2.5 text-xs text-ringan-text">
                                                {notice}
                                            </div>
                                        )}

                                        <div className="grid grid-cols-2 gap-3 rounded-control bg-bg-page px-3.5 py-3">
                                            <div>
                                                <p className="text-[11px] text-text-muted">Jumlah titik</p>
                                                <p className="mt-0.5 text-sm font-semibold tabular-nums text-text">
                                                    {geometryInfo?.points ?? 0}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-text-muted">Luas area</p>
                                                <p className="mt-0.5 text-sm font-semibold tabular-nums text-text">
                                                    {geometryInfo?.areaLabel ?? '-'}
                                                </p>
                                            </div>
                                        </div>

                                        {formMode === 'edit' && selectedPolygonId && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (activeTool === 'edit') {
                                                        setEditCommitVersion((version) => version + 1);
                                                    } else {
                                                        setShowPolygonLayer(true);
                                                        setActiveTool('edit');
                                                    }
                                                }}
                                                className={`inline-flex h-9 w-full items-center justify-center gap-2 rounded-control border px-3 text-xs font-semibold transition-colors ${
                                                    activeTool === 'edit'
                                                        ? 'border-primary bg-primary-tint text-primary'
                                                        : 'border-border text-text hover:border-primary/40 hover:text-primary'
                                                }`}
                                            >
                                                <Pencil className="size-3.5" />
                                                {activeTool === 'edit' ? 'Terapkan bentuk' : 'Ubah bentuk di peta'}
                                            </button>
                                        )}
                                        {activeTool === 'edit' && (
                                            <p className="text-xs leading-relaxed text-text-muted">
                                                Geser titik pada polygon di peta. Perubahan bentuk ikut disimpan bersama formulir.
                                            </p>
                                        )}

                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="area-name" className="text-xs font-medium text-text">
                                                Nama area genangan <span className="text-berat">*</span>
                                            </label>
                                            <input
                                                id="area-name"
                                                type="text"
                                                required
                                                maxLength={150}
                                                value={formData.nama_area}
                                                onChange={(e) =>
                                                    setFormData((s) => ({ ...s, nama_area: e.target.value }))
                                                }
                                                className="h-10 rounded-control border border-border bg-surface px-3 text-sm text-text placeholder:text-text-placeholder focus:border-primary focus:outline-none"
                                                placeholder="Contoh: Kawasan Jalan A. Yani"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="area-district" className="text-xs font-medium text-text">
                                                Kecamatan
                                            </label>
                                            <select
                                                id="area-district"
                                                value={formData.kecamatan_id}
                                                onChange={(e) =>
                                                    setFormData((s) => ({ ...s, kecamatan_id: e.target.value }))
                                                }
                                                className="h-10 rounded-control border border-border bg-surface px-3 text-sm text-text focus:border-primary focus:outline-none"
                                            >
                                                <option value="">Pilih kecamatan (opsional)</option>
                                                {kecamatanList.map((kec) => (
                                                    <option key={kec.id} value={String(kec.id)}>
                                                        {kec.nama}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="flex flex-col gap-1.5">
                                                <label htmlFor="area-severity" className="text-xs font-medium text-text">
                                                    Tingkat genangan <span className="text-berat">*</span>
                                                </label>
                                                <select
                                                    id="area-severity"
                                                    value={formData.tingkat}
                                                    onChange={(e) =>
                                                        setFormData((s) => ({ ...s, tingkat: e.target.value }))
                                                    }
                                                    className="h-10 rounded-control border border-border bg-surface px-3 text-sm text-text focus:border-primary focus:outline-none"
                                                >
                                                    <option value="ringan">Ringan</option>
                                                    <option value="sedang">Sedang</option>
                                                    <option value="berat">Berat</option>
                                                </select>
                                            </div>
                                            <div className="flex flex-col gap-1.5">
                                                <label htmlFor="area-height" className="text-xs font-medium text-text">
                                                    Tinggi air (cm)
                                                </label>
                                                <input
                                                    id="area-height"
                                                    type="number"
                                                    min="0"
                                                    max="500"
                                                    value={formData.tinggi_cm}
                                                    onChange={(e) =>
                                                        setFormData((s) => ({ ...s, tinggi_cm: e.target.value }))
                                                    }
                                                    className="h-10 rounded-control border border-border bg-surface px-3 text-sm text-text focus:border-primary focus:outline-none"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="area-status" className="text-xs font-medium text-text">
                                                Status <span className="text-berat">*</span>
                                            </label>
                                            <select
                                                id="area-status"
                                                value={formData.status}
                                                onChange={(e) =>
                                                    setFormData((s) => ({ ...s, status: e.target.value }))
                                                }
                                                className="h-10 rounded-control border border-border bg-surface px-3 text-sm text-text focus:border-primary focus:outline-none"
                                            >
                                                <option value="aktif">Aktif (tampil di peta publik)</option>
                                                <option value="demonstrasi">Demonstrasi (bukan kejadian nyata)</option>
                                                <option value="nonaktif">Nonaktif (disembunyikan)</option>
                                            </select>
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="area-notes" className="text-xs font-medium text-text">
                                                Keterangan
                                            </label>
                                            <textarea
                                                id="area-notes"
                                                rows={3}
                                                maxLength={1000}
                                                value={formData.keterangan}
                                                onChange={(e) =>
                                                    setFormData((s) => ({ ...s, keterangan: e.target.value }))
                                                }
                                                className="rounded-control border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-placeholder focus:border-primary focus:outline-none"
                                                placeholder="Catatan tambahan (opsional)"
                                            />
                                            {formData.status === 'demonstrasi' && (
                                                <p className="text-[11px] text-sedang-text">
                                                    Area diberi label data demonstrasi secara otomatis.
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center justify-end gap-2 border-t border-border bg-surface px-4 py-3">
                                        <button
                                            type="button"
                                            onClick={cancelPolygonForm}
                                            disabled={saving}
                                            className="inline-flex h-10 items-center justify-center rounded-control border border-border px-4 text-sm font-semibold text-text transition-colors hover:bg-surface-soft disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={saving || !draftGeometry || activeTool === 'edit'}
                                            className="inline-flex h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <Save className="size-4" />
                                            {saving ? 'Menyimpan...' : 'Simpan'}
                                        </button>
                                    </div>
                                </form>
                            </>
                        ) : activeTool === 'draw' ? (
                            <div className="flex flex-1 flex-col justify-between p-5">
                                <div>
                                    <h2 className="text-[15px] font-semibold text-text">Gambar batas area</h2>
                                    <p className="mt-2 text-sm leading-relaxed text-text-muted">
                                        Klik beberapa titik pada peta untuk membentuk batas wilayah, lalu klik titik awal untuk menutup polygon.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={cancelPolygonForm}
                                    className="mt-6 inline-flex h-10 items-center justify-center rounded-control border border-border px-4 text-sm font-semibold text-text transition-colors hover:bg-surface-soft"
                                >
                                    Batal menggambar
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="border-b border-border px-4 py-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <h2 className="text-[15px] font-semibold text-text">
                                                {panelTab === 'polygons' ? 'Area Polygon' : 'Titik Genangan'}
                                            </h2>
                                            <p className="mt-0.5 text-xs text-text-muted">
                                                {panelTab === 'polygons'
                                                    ? `${filteredPolygons.length} dari ${polygonFeatures.length} area`
                                                    : `${filteredItems.length} titik terpantau`}
                                            </p>
                                        </div>
                                        {panelTab === 'polygons' && (
                                            <div className="flex shrink-0 items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={handleImportClick}
                                                    disabled={importing}
                                                    aria-label="Impor GeoJSON"
                                                    title="Impor GeoJSON"
                                                    className="inline-flex size-9 items-center justify-center rounded-control border border-border text-text-muted transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    <Upload className="size-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={startDraw}
                                                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-control bg-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
                                                >
                                                    <Plus className="size-4" />
                                                    Tambah Polygon
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".json,.geojson,application/geo+json,application/json"
                                        className="hidden"
                                        onChange={handleImportFile}
                                    />
                                </div>

                                <div className="grid grid-cols-2 border-b border-border text-xs font-semibold">
                                    <button
                                        type="button"
                                        onClick={() => setPanelTab('polygons')}
                                        className={`h-10 border-b-2 transition-colors ${
                                            panelTab === 'polygons'
                                                ? 'border-primary text-primary'
                                                : 'border-transparent text-text-muted hover:text-text'
                                        }`}
                                    >
                                        Area Polygon
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPanelTab('reports')}
                                        className={`h-10 border-b-2 transition-colors ${
                                            panelTab === 'reports'
                                                ? 'border-primary text-primary'
                                                : 'border-transparent text-text-muted hover:text-text'
                                        }`}
                                    >
                                        Titik Genangan
                                    </button>
                                </div>

                                {notice && (
                                    <div className="mx-4 mt-3 rounded-control border border-ringan/30 bg-ringan-tint px-3 py-2.5 text-xs text-ringan-text">
                                        {notice}
                                    </div>
                                )}
                                {error && (
                                    <div className="mx-4 mt-3 rounded-control border border-berat/30 bg-berat-tint px-3 py-2.5 text-xs text-berat-text">
                                        {error}
                                    </div>
                                )}

                                <div className="px-4 py-3">
                                    <div className="flex h-10 items-center rounded-control bg-bg-page px-3.5">
                                        <Search className="mr-2 size-3.5 shrink-0 text-text-muted" />
                                        <input
                                            type="search"
                                            value={listSearch}
                                            onChange={(e) => setListSearch(e.target.value)}
                                            placeholder={panelTab === 'polygons' ? 'Cari nama area...' : 'Cari lokasi...'}
                                            className="w-full bg-transparent text-xs text-text placeholder:text-text-placeholder focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {panelTab === 'polygons' ? (
                                    <>
                                        {selectedPolygon && !formMode && (
                                            <div className="mx-4 mb-3 rounded-control border border-border p-3.5">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <h3 className="truncate text-sm font-semibold text-text">
                                                            {selectedPolygon.properties?.nama_area || 'Area tanpa nama'}
                                                        </h3>
                                                        <p className="mt-0.5 truncate text-xs text-text-muted">
                                                            {selectedPolygon.properties?.kecamatan || 'Kecamatan belum ditentukan'}
                                                            {selectedPolygon.properties?.tingkat
                                                                ? ` · ${selectedPolygon.properties.tingkat}`
                                                                : ''}
                                                        </p>
                                                    </div>
                                                    <span className="shrink-0 text-[11px] font-medium text-text-muted">
                                                        {selectedPolygon.properties?.status === 'demonstrasi'
                                                            ? 'Demonstrasi'
                                                            : selectedPolygon.properties?.status === 'nonaktif'
                                                              ? 'Nonaktif'
                                                              : 'Aktif'}
                                                    </span>
                                                </div>
                                                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3">
                                                    <div>
                                                        <p className="text-[11px] text-text-muted">Jumlah titik</p>
                                                        <p className="mt-0.5 text-xs font-semibold tabular-nums text-text">
                                                            {selectedGeometryInfo?.points ?? '-'}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[11px] text-text-muted">Luas area</p>
                                                        <p className="mt-0.5 text-xs font-semibold tabular-nums text-text">
                                                            {selectedGeometryInfo?.areaLabel ?? '-'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="mt-3 flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditForm(selectedPolygon)}
                                                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-control border border-border text-xs font-semibold text-text transition-colors hover:border-primary/40 hover:text-primary"
                                                    >
                                                        <Pencil className="size-3.5" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => requestDelete([selectedPolygon.properties?.id])}
                                                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-control border border-border text-xs font-semibold text-text transition-colors hover:border-berat/40 hover:text-berat"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                        Hapus
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        <div className="min-h-0 flex-1 divide-y divide-border overflow-y-auto px-4">
                                            {filteredPolygons.map((feature) => {
                                                const p = feature.properties ?? {};
                                                const isSelected =
                                                    String(p.id) === String(selectedPolygonId);
                                                return (
                                                    <button
                                                        key={p.id}
                                                        type="button"
                                                        onClick={() => handleSelectPolygon(p.id)}
                                                        className={`flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-surface-soft/70 ${
                                                            isSelected ? 'bg-primary-tint/40' : ''
                                                        }`}
                                                    >
                                                        <span className="min-w-0">
                                                            <span className="block truncate text-xs font-semibold text-text">
                                                                {p.nama_area || 'Area tanpa nama'}
                                                            </span>
                                                            <span className="mt-0.5 block truncate text-[11px] text-text-muted">
                                                                {p.kecamatan || 'Kecamatan belum ditentukan'}
                                                            </span>
                                                        </span>
                                                        <span className="shrink-0 text-[11px] capitalize text-text-muted">
                                                            {p.tingkat || '-'}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                            {filteredPolygons.length === 0 && (
                                                <p className="py-10 text-center text-xs leading-relaxed text-text-muted">
                                                    {polygonFeatures.length === 0
                                                        ? 'Belum ada area. Tambahkan polygon dengan menggambar batas pada peta.'
                                                        : 'Tidak ada area yang sesuai pencarian atau filter.'}
                                                </p>
                                            )}
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="min-h-0 flex-1 divide-y divide-border overflow-y-auto px-4">
                                            {visibleListItems.map((item) => {
                                                const markerBg =
                                                    item.tingkat === 'berat'
                                                        ? 'bg-pin-berat'
                                                        : item.tingkat === 'sedang'
                                                          ? 'bg-pin-sedang'
                                                          : item.tingkat === 'ringan'
                                                            ? 'bg-pin-ringan'
                                                            : 'bg-text-muted';
                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => setSelectedId(item.id)}
                                                        className={`flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-surface-soft/70 ${
                                                            selectedId === item.id ? 'bg-primary-tint/40' : ''
                                                        }`}
                                                    >
                                                        <span className="flex min-w-0 items-center gap-3">
                                                            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-white ${markerBg}`}>
                                                                <Waves className="size-4" />
                                                            </span>
                                                            <span className="min-w-0">
                                                                <span className="block truncate text-xs font-semibold text-text">
                                                                    {item.nama_lokasi}
                                                                </span>
                                                                <span className="block truncate text-[11px] text-text-muted">
                                                                    Kec. {item.kecamatan}
                                                                </span>
                                                                <span className="block text-[10px] text-text-placeholder">
                                                                    {item.jam_wita}
                                                                </span>
                                                            </span>
                                                        </span>
                                                        <span className="flex shrink-0 flex-col items-end gap-0.5">
                                                            {item.tingkat ? (
                                                                <SeverityBadge
                                                                    tingkat={item.tingkat}
                                                                    label={item.tingkat.charAt(0).toUpperCase() + item.tingkat.slice(1)}
                                                                    className="px-2 py-0.5 text-[10px]"
                                                                />
                                                            ) : (
                                                                <BadgeStatus
                                                                    status={item.status}
                                                                    className="px-2 py-0.5 text-[10px]"
                                                                />
                                                            )}
                                                            <span className="text-[11px] font-bold text-text">
                                                                {item.tinggi_cm != null ? `${item.tinggi_cm} cm` : '-'}
                                                            </span>
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                            {visibleListItems.length === 0 && (
                                                <p className="py-10 text-center text-xs text-text-muted">
                                                    Tidak ada titik genangan yang sesuai filter.
                                                </p>
                                            )}
                                        </div>
                                        {!showAllList && filteredItems.length > INITIAL_LIST_LIMIT && (
                                            <div className="border-t border-border p-3 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowAllList(true)}
                                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                                                >
                                                    Lihat semua titik
                                                    <ArrowRight className="size-3.5" />
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </>
                        )}
                    </aside>
                </div>
            </div>

            {confirmDeleteIds && (
                <div
                    className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/50 px-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="confirm-delete-title"
                >
                    <div className="w-full max-w-sm rounded-card-lg border border-border bg-surface p-5 shadow-popup">
                        <div className="flex items-center gap-2.5">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-berat-tint text-berat">
                                <Trash2 className="size-4" />
                            </span>
                            <h3 id="confirm-delete-title" className="text-base font-semibold text-text">
                                Konfirmasi Hapus Area Polygon
                            </h3>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-text-muted">
                            {confirmDeleteIds.length > 1
                                ? `Hapus ${confirmDeleteIds.length} area polygon terpilih?`
                                : 'Hapus area polygon ini?'}{' '}
                            Tindakan ini akan menghapus data dari database dan polygon tidak lagi tampil di peta publik.
                        </p>
                        <div className="mt-5 flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setConfirmDeleteIds(null)}
                                className="inline-flex h-10 cursor-pointer items-center rounded-control border border-border bg-surface px-4 text-sm font-semibold text-text transition-colors hover:bg-surface-soft"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                disabled={saving}
                                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-control bg-berat px-4 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                            >
                                <Trash2 className="size-4" />
                                {saving ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
