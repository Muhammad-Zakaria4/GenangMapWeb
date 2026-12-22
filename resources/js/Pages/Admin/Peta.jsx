import { useEffect, useMemo, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import { ArrowRight, Pencil, Plus, Save, Search, Trash2, Upload, Waves, X } from 'lucide-react';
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

const DEMO_PREFIX = '[DATA DEMONSTRASI — bukan kejadian nyata]';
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

async function apiJson(url, options = {}) {
    const res = await fetch(url, {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken(),
            'X-Requested-With': 'XMLHttpRequest',
            ...(options.headers || {}),
        },
        credentials: 'same-origin',
        ...options,
    });

    const data = await res.json().catch(() => ({}));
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

    // Polygon management
    const [polygonFeatures, setPolygonFeatures] = useState([]);
    const [activeTool, setActiveTool] = useState(null); // draw | edit | delete | null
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

    const toolStatus = useMemo(() => {
        if (activeTool === 'draw') {
            return {
                label: 'Mode gambar aktif',
                hint: 'Klik titik-titik di peta, lalu klik titik awal untuk menutup polygon.',
                tone: 'primary',
            };
        }
        if (activeTool === 'edit') {
            return {
                label: 'Mode edit bentuk aktif',
                hint: 'Geser titik polygon di peta, lalu klik Simpan pada toolbar peta.',
                tone: 'primary',
            };
        }
        if (activeTool === 'delete') {
            return {
                label: 'Mode hapus aktif',
                hint: 'Klik polygon di peta untuk membuka dialog konfirmasi penghapusan.',
                tone: 'berat',
            };
        }
        if (formMode === 'edit' && selectedPolygonId) {
            return {
                label: 'Mengubah area terpilih',
                hint: 'Formulir terisi dari polygon di peta. Ubah data lalu klik Simpan.',
                tone: 'primary',
            };
        }
        if (formMode === 'create') {
            return {
                label: 'Polygon baru siap disimpan',
                hint: 'Lengkapi formulir lalu klik Simpan, atau gambar ulang lewat Tambah Area Polygon.',
                tone: 'ringan',
            };
        }
        return {
            label: 'Siap mengelola area polygon',
            hint: 'Klik Tambah Area Polygon untuk menggambar, atau pilih polygon di peta untuk mengisi formulir.',
            tone: 'neutral',
        };
    }, [activeTool, formMode, selectedPolygonId]);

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
        setSelectedPolygonId(null);
        resetPolygonForm();
        setActiveTool('draw');
        scrollToMap();
    };

    const toggleTool = (tool) => {
        const next = activeTool === tool ? null : tool;
        setActiveTool(next);
        if (next) scrollToMap();
    };

    const handleDrawCreated = (geometry) => {
        setDraftGeometry(geometry);
        setFormData(DEFAULT_FORM);
        setFormMode('create');
        setActiveTool(null);
    };

    const handleToolDone = (tool) => {
        if (tool === 'draw' && !draftGeometry && formMode !== 'create') {
            // draw cancelled by double click? keep state clean
        }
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
        const feature = polygonFeatures.find((f) => String(f.properties?.id) === String(id));
        if (feature) {
            openEditForm(feature);
        }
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
        setNotice('Bentuk polygon diubah. Klik Simpan perubahan atau Batal pada peta.');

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

    const savePendingEdits = async () => {
        if (pendingEdits.length === 0) return;
        setError(null);
        setNotice(null);
        setSaving(true);
        try {
            for (const edit of pendingEdits) {
                const feature = polygonFeatures.find(
                    (f) => String(f.properties?.id) === String(edit.id)
                );
                if (!feature) continue;
                const p = feature.properties ?? {};
                await apiJson(`/admin/api/area-genangan/${edit.id}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        nama_area: p.nama_area,
                        kecamatan_id: p.kecamatan_id ?? null,
                        tingkat: p.tingkat ?? 'ringan',
                        tinggi_cm: p.tinggi_cm ?? null,
                        status: p.status ?? 'aktif',
                        keterangan: p.keterangan ?? null,
                        geometry: edit.geometry,
                    }),
                });
            }
            setPendingEdits([]);
            setNotice('Perubahan bentuk polygon tersimpan ke database.');
            await loadPolygons();
            resetPolygonForm();
            setSelectedPolygonId(null);
        } catch (err) {
            setError(err.message || 'Gagal menyimpan perubahan polygon.');
        } finally {
            setSaving(false);
        }
    };

    const cancelPendingEdits = async () => {
        setPendingEdits([]);
        setActiveTool(null);
        setError(null);
        setNotice(null);
        await loadPolygons();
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
                            heightClass="h-[640px]"
                            showLegend
                            showLayerControl
                            polygonCount={polygonFeatures.length}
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
                                    selectedId={selectedPolygonId}
                                    activeTool={activeTool}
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

                            {activeTool && (
                                <div
                                    className={`pointer-events-none absolute bottom-4 left-4 z-[1000] max-w-[290px] rounded-[14px] border bg-surface/95 px-3.5 py-2.5 shadow-card ${
                                        toolStatus.tone === 'berat' ? 'border-berat/40' : 'border-primary/40'
                                    }`}
                                >
                                    <p
                                        className={`flex items-center gap-1.5 text-[11px] font-semibold ${
                                            toolStatus.tone === 'berat' ? 'text-berat-text' : 'text-primary'
                                        }`}
                                    >
                                        <span
                                            className={`size-2 shrink-0 rounded-full ${
                                                toolStatus.tone === 'berat' ? 'bg-berat' : 'bg-primary'
                                            }`}
                                        />
                                        {toolStatus.label}
                                    </p>
                                    <p className="mt-1 text-[10px] leading-relaxed text-text-muted">{toolStatus.hint}</p>
                                </div>
                            )}
                        </GenangMap>
                    </div>

                    <aside className="flex h-[642px] flex-col rounded-card border border-border bg-surface shadow-card xl:col-span-4">
                        <div className="flex items-center justify-between px-5 pt-5">
                            <h2 className="text-[15px] font-semibold text-text">Daftar Titik Genangan</h2>
                            <span className="text-[11px] font-medium text-primary">{filteredItems.length} titik</span>
                        </div>

                        <div className="px-4 py-3">
                            <div className="flex h-10 items-center rounded-pill bg-bg-page px-3.5">
                                <Search className="mr-2 size-3.5 shrink-0 text-text-muted" />
                                <input
                                    type="search"
                                    value={listSearch}
                                    onChange={(e) => setListSearch(e.target.value)}
                                    placeholder="Cari lokasi..."
                                    className="w-full bg-transparent text-xs text-text placeholder:text-text-placeholder focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex-1 divide-y divide-border overflow-y-auto px-4">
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
                                        className={`flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left transition-colors duration-150 ease-out hover:bg-surface-soft/70 ${
                                            selectedId === item.id ? 'bg-primary-tint/40' : ''
                                        }`}
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-white ${markerBg}`}>
                                                <Waves className="size-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-semibold text-text">{item.nama_lokasi}</p>
                                                <p className="truncate text-[11px] text-text-muted">Kec. {item.kecamatan}</p>
                                                <p className="text-[10px] text-text-placeholder">{item.jam_wita}</p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-col items-end gap-0.5">
                                            {item.tingkat ? (
                                                <SeverityBadge
                                                    tingkat={item.tingkat}
                                                    label={item.tingkat.charAt(0).toUpperCase() + item.tingkat.slice(1)}
                                                    className="px-2 py-0.5 text-[10px]"
                                                />
                                            ) : (
                                                <BadgeStatus status={item.status} className="px-2 py-0.5 text-[10px]" />
                                            )}
                                            <span className="mt-0.5 text-[9px] text-text-placeholder">Tinggi Air</span>
                                            <span className="text-[11px] font-bold text-text">
                                                {item.tinggi_cm !== null && item.tinggi_cm !== undefined ? `${item.tinggi_cm} cm` : '—'}
                                            </span>
                                        </div>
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
                            <div className="border-t border-border p-4 text-center">
                                <button
                                    type="button"
                                    onClick={() => setShowAllList(true)}
                                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                                >
                                    <span>Lihat Semua Titik</span>
                                    <ArrowRight className="size-3.5" />
                                </button>
                            </div>
                        )}
                    </aside>
                </div>

                {/* Manajemen Area Polygon */}
                <section className="rounded-card border border-border bg-surface shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                        <div>
                            <h2 className="text-[15px] font-semibold text-text">Manajemen Area Polygon</h2>
                            <p className="mt-0.5 text-xs text-text-muted">
                                Gambar, ubah, hapus, dan impor batas area genangan — terhubung langsung dengan peta di atas.
                            </p>
                        </div>
                        <span className="rounded-pill bg-primary-tint px-3 py-1 text-[11px] font-semibold text-primary">
                            {filteredPolygons.length === polygonFeatures.length
                                ? `${polygonFeatures.length} area`
                                : `${filteredPolygons.length} / ${polygonFeatures.length} area`}
                        </span>
                    </div>

                    {/* Area Kontrol */}
                    <div className="flex flex-col gap-3 border-b border-border bg-bg-page/50 px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={startDraw}
                                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-control px-4 text-xs font-semibold transition-colors ${
                                    activeTool === 'draw'
                                        ? 'bg-primary text-white shadow-[0_2px_8px_rgba(0,70,255,0.28)]'
                                        : 'bg-primary text-white hover:bg-primary-hover'
                                }`}
                            >
                                <Plus className="size-4" />
                                Tambah Area Polygon
                            </button>
                            <button
                                type="button"
                                onClick={() => toggleTool('edit')}
                                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-control border px-3.5 text-xs font-semibold transition-colors ${
                                    activeTool === 'edit'
                                        ? 'border-primary bg-primary-tint text-primary'
                                        : 'border-border bg-surface text-text hover:border-primary/40 hover:text-primary'
                                }`}
                            >
                                <Pencil className="size-3.5" />
                                Edit
                            </button>
                            <button
                                type="button"
                                onClick={() => toggleTool('delete')}
                                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-control border px-3.5 text-xs font-semibold transition-colors ${
                                    activeTool === 'delete'
                                        ? 'border-berat bg-berat-tint text-berat-text'
                                        : 'border-border bg-surface text-text hover:border-berat/40 hover:text-berat'
                                }`}
                            >
                                <Trash2 className="size-3.5" />
                                Hapus
                            </button>
                            <button
                                type="button"
                                onClick={handleImportClick}
                                disabled={importing}
                                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-control border border-border bg-surface px-3.5 text-xs font-semibold text-text transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Upload className="size-3.5" />
                                {importing ? 'Mengimpor...' : 'Impor GeoJSON'}
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".json,.geojson,application/geo+json,application/json"
                                className="hidden"
                                onChange={handleImportFile}
                            />
                        </div>

                        {/* Status penggambaran & informasi geometri */}
                        <div className="flex flex-col gap-2.5 rounded-control border border-border bg-surface px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-start gap-2.5">
                                <span
                                    className={`mt-0.5 size-2.5 shrink-0 rounded-full ${
                                        toolStatus.tone === 'berat'
                                            ? 'bg-berat'
                                            : toolStatus.tone === 'ringan'
                                              ? 'bg-ringan'
                                              : toolStatus.tone === 'primary'
                                                ? 'bg-primary'
                                                : 'bg-text-placeholder'
                                    }`}
                                />
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-text">{toolStatus.label}</p>
                                    <p className="mt-0.5 text-[11px] leading-relaxed text-text-muted">{toolStatus.hint}</p>
                                </div>
                            </div>
                            <div className="flex shrink-0 flex-col gap-0.5 border-t border-border pt-2 text-[11px] sm:items-end sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                                <span className="font-semibold uppercase tracking-wide text-text-placeholder">Geometri</span>
                                {geometryInfo ? (
                                    <span className="font-medium text-ringan-text">
                                        {geometryInfo.type} · {geometryInfo.points} titik · ±{geometryInfo.areaLabel}
                                    </span>
                                ) : (
                                    <span className="text-text-muted">Belum ada polygon</span>
                                )}
                            </div>
                        </div>

                        {(activeTool === 'edit' || pendingEdits.length > 0) && (
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-primary/30 bg-primary-tint/50 px-3.5 py-2.5">
                                <p className="text-[11px] font-medium text-text">
                                    {pendingEdits.length > 0
                                        ? `${pendingEdits.length} perubahan bentuk polygon belum disimpan ke database.`
                                        : 'Mode edit aktif: geser titik polygon pada peta lalu klik Simpan perubahan.'}
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={savePendingEdits}
                                        disabled={saving || pendingEdits.length === 0}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-control bg-primary px-3 py-1.5 text-[11px] font-semibold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Save className="size-3.5" /> Simpan perubahan
                                    </button>
                                    <button
                                        type="button"
                                        onClick={cancelPendingEdits}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-control border border-border bg-surface px-3 py-1.5 text-[11px] font-semibold text-text hover:bg-surface-soft"
                                    >
                                        <X className="size-3.5" /> Batal
                                    </button>
                                </div>
                            </div>
                        )}

                        {notice && (
                            <div className="rounded-control border border-ringan/30 bg-ringan-tint px-3.5 py-2.5 text-xs text-ringan-text">
                                {notice}
                            </div>
                        )}
                        {error && (
                            <div className="rounded-control border border-berat/30 bg-berat-tint px-3.5 py-2.5 text-xs text-berat-text">
                                {error}
                            </div>
                        )}
                    </div>

                    {/* Form Area Polygon */}
                    <div className="border-b border-border px-5 py-5">
                        <div className="mb-4">
                            <h3 className="text-sm font-semibold text-text">
                                {formMode === 'edit'
                                    ? 'Form Area Polygon — Ubah Area Terpilih'
                                    : formMode === 'create'
                                      ? 'Form Area Polygon — Area Baru'
                                      : 'Form Area Polygon'}
                            </h3>
                            <p className="mt-0.5 text-xs text-text-muted">
                                {formMode
                                    ? 'Lengkapi data area lalu simpan perubahan.'
                                    : 'Klik Tambah Area Polygon untuk menggambar, atau pilih polygon di peta / tabel untuk mengisi formulir ini.'}
                            </p>
                        </div>

                        <form onSubmit={handleSave} className="flex flex-col gap-4">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                                <div className="flex flex-col gap-1.5 md:col-span-8">
                                    <label className="text-xs font-medium text-text">Nama area genangan <span className="text-berat">*</span></label>
                                    <input
                                        type="text"
                                        value={formData.nama_area}
                                        onChange={(e) => setFormData((s) => ({ ...s, nama_area: e.target.value }))}
                                        className="h-10 rounded-control border border-border bg-surface px-3 text-sm text-text placeholder:text-text-placeholder focus:border-primary focus:outline-none"
                                        placeholder="Contoh: Kawasan Jl. A. Yani Km 4"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5 md:col-span-4">
                                    <label className="text-xs font-medium text-text">Kecamatan</label>
                                    <select
                                        value={formData.kecamatan_id}
                                        onChange={(e) => setFormData((s) => ({ ...s, kecamatan_id: e.target.value }))}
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

                                <div className="flex flex-col gap-1.5 md:col-span-4">
                                    <label className="text-xs font-medium text-text">Tingkat genangan <span className="text-berat">*</span></label>
                                    <select
                                        value={formData.tingkat}
                                        onChange={(e) => setFormData((s) => ({ ...s, tingkat: e.target.value }))}
                                        className="h-10 rounded-control border border-border bg-surface px-3 text-sm text-text focus:border-primary focus:outline-none"
                                    >
                                        <option value="ringan">Ringan</option>
                                        <option value="sedang">Sedang</option>
                                        <option value="berat">Berat</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-1.5 md:col-span-4">
                                    <label className="text-xs font-medium text-text">Ketinggian air (cm)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="500"
                                        value={formData.tinggi_cm}
                                        onChange={(e) => setFormData((s) => ({ ...s, tinggi_cm: e.target.value }))}
                                        className="h-10 rounded-control border border-border bg-surface px-3 text-sm text-text placeholder:text-text-placeholder focus:border-primary focus:outline-none"
                                        placeholder="Contoh: 45"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5 md:col-span-4">
                                    <label className="text-xs font-medium text-text">Status genangan <span className="text-berat">*</span></label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData((s) => ({ ...s, status: e.target.value }))}
                                        className="h-10 rounded-control border border-border bg-surface px-3 text-sm text-text focus:border-primary focus:outline-none"
                                    >
                                        <option value="aktif">Aktif (tampil di peta publik)</option>
                                        <option value="demonstrasi">Demonstrasi (contoh, bukan kejadian nyata)</option>
                                        <option value="nonaktif">Nonaktif (disembunyikan)</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-1.5 md:col-span-12">
                                    <label className="text-xs font-medium text-text">Keterangan</label>
                                    <textarea
                                        rows={2}
                                        value={formData.keterangan}
                                        onChange={(e) => setFormData((s) => ({ ...s, keterangan: e.target.value }))}
                                        className="rounded-control border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-placeholder focus:border-primary focus:outline-none"
                                        placeholder="Catatan tambahan area genangan (opsional)"
                                    />
                                    {formData.status === 'demonstrasi' && (
                                        <p className="text-[11px] text-sedang-text">
                                            Area akan otomatis diberi label &quot;DATA DEMONSTRASI — bukan kejadian nyata&quot;.
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5 md:col-span-12">
                                    <label className="text-xs font-medium text-text">Geometri</label>
                                    <div
                                        className={`rounded-control border px-3.5 py-2.5 text-xs ${
                                            geometryInfo
                                                ? 'border-primary/30 bg-primary-tint/50'
                                                : 'border-dashed border-border bg-bg-page'
                                        }`}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className={`font-semibold ${geometryInfo ? 'text-text' : 'text-text-muted'}`}>
                                                {geometryInfo ? `${geometryInfo.type} siap disimpan` : 'Belum ada geometri polygon'}
                                            </span>
                                            {geometryInfo ? (
                                                <span className="font-mono text-[11px] font-medium text-primary tabular-nums">
                                                    {geometryInfo.points} titik · ±{geometryInfo.areaLabel}
                                                </span>
                                            ) : (
                                                <span className="text-[11px] text-text-muted">
                                                    Gunakan tombol &quot;Tambah Area Polygon&quot; lalu gambar di peta.
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        resetPolygonForm();
                                        setSelectedPolygonId(null);
                                        setActiveTool(null);
                                        setError(null);
                                        setNotice(null);
                                    }}
                                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-semibold text-text transition-colors hover:bg-surface-soft"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving || !formMode}
                                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Save className="size-4" />
                                    {saving ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Daftar Area Polygon */}
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
                            <div>
                                <h3 className="text-sm font-semibold text-text">Daftar Area Polygon</h3>
                                <p className="mt-0.5 text-[11px] text-text-muted">
                                    Klik baris atau polygon di peta untuk memuat data ke formulir di atas.
                                </p>
                            </div>
                            <span className="text-[11px] font-medium text-primary">
                                {filteredPolygons.length === polygonFeatures.length
                                    ? `${polygonFeatures.length} area`
                                    : `${filteredPolygons.length} / ${polygonFeatures.length} area`}
                            </span>
                        </div>

                        <div className="max-h-[320px] overflow-auto">
                            {filteredPolygons.length === 0 ? (
                                <p className="px-5 py-8 text-sm text-text-muted">
                                    {polygonFeatures.length === 0
                                        ? 'Belum ada area polygon. Klik "Tambah Area Polygon" lalu gambar area di peta.'
                                        : 'Tidak ada area polygon yang sesuai filter.'}
                                </p>
                            ) : (
                                <table className="min-w-full text-left text-xs">
                                    <thead className="sticky top-0 bg-surface-soft text-[11px] uppercase tracking-wide text-text-muted">
                                        <tr>
                                            <th className="px-4 py-3 font-semibold">Nama Area</th>
                                            <th className="px-4 py-3 font-semibold">Kecamatan</th>
                                            <th className="px-4 py-3 font-semibold">Tingkat</th>
                                            <th className="px-4 py-3 font-semibold">Tinggi</th>
                                            <th className="px-4 py-3 font-semibold">Status</th>
                                            <th className="px-4 py-3 font-semibold">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredPolygons.map((feature) => {
                                            const p = feature.properties ?? {};
                                            const isSelected = String(p.id) === String(selectedPolygonId);
                                            return (
                                                <tr
                                                    key={p.id}
                                                    className={`cursor-pointer hover:bg-surface-soft/70 ${isSelected ? 'bg-primary-tint/40' : ''}`}
                                                    onClick={() => handleSelectPolygon(p.id)}
                                                >
                                                    <td className="px-4 py-3">
                                                        <p className="font-semibold text-text">{p.nama_area || '-'}</p>
                                                        {p.adalah_demonstrasi && (
                                                            <span className="mt-1 inline-flex rounded-full border border-sedang/40 bg-sedang-tint px-1.5 py-0.5 text-[9px] font-semibold text-sedang-text">
                                                                DATA DEMONSTRASI
                                                            </span>
                                                        )}
                                                        {p.keterangan && (
                                                            <p className="mt-0.5 line-clamp-1 text-[11px] text-text-muted">{p.keterangan}</p>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-text-muted">{p.kecamatan || '-'}</td>
                                                    <td className="px-4 py-3">
                                                        {p.tingkat ? (
                                                            <SeverityBadge tingkat={p.tingkat} label={p.tingkat.charAt(0).toUpperCase() + p.tingkat.slice(1)} className="px-2 py-0.5 text-[10px]" />
                                                        ) : (
                                                            <span className="text-text-muted">-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-text">{p.tinggi_cm != null ? `${p.tinggi_cm} cm` : '-'}</td>
                                                    <td className="px-4 py-3">
                                                        <span className="inline-flex rounded-full bg-surface-soft px-2 py-0.5 text-[10px] font-semibold text-text-muted">
                                                            {p.status === 'demonstrasi' ? 'Demonstrasi' : p.status === 'aktif' ? 'Aktif' : p.status === 'nonaktif' ? 'Nonaktif' : p.status || '-'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={(ev) => {
                                                                    ev.stopPropagation();
                                                                    openEditForm(feature);
                                                                }}
                                                                className="inline-flex cursor-pointer items-center gap-1 rounded-control border border-border px-2 py-1 text-[10px] font-semibold text-text hover:border-primary/40 hover:text-primary"
                                                            >
                                                                <Pencil className="size-3" /> Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={(ev) => {
                                                                    ev.stopPropagation();
                                                                    requestDelete([p.id]);
                                                                }}
                                                                className="inline-flex cursor-pointer items-center gap-1 rounded-control border border-border px-2 py-1 text-[10px] font-semibold text-text hover:border-berat/40 hover:text-berat"
                                                            >
                                                                <Trash2 className="size-3" /> Hapus
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </section>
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
