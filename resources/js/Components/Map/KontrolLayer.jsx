import { Layers, MapPinned, Pentagon } from 'lucide-react';

export default function KontrolLayer({
    showMarkerLayer = true,
    showPolygonLayer = true,
    onToggleMarker = null,
    onTogglePolygon = null,
    markerCount = 0,
    polygonCount = 0,
}) {
    return (
        <div className="rounded-card border border-border bg-surface/95 p-2.5 shadow-[0_4px_16px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-3">
            <div className="flex items-center gap-1.5 text-text-public">
                <Layers className="size-3.5 text-text-muted" />
                <p className="text-[11px] font-semibold">Kontrol Layer</p>
            </div>

            <div className="mt-2 flex flex-col gap-1.5">
                <button
                    type="button"
                    role="switch"
                    aria-checked={showMarkerLayer}
                    onClick={() => onToggleMarker?.(!showMarkerLayer)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-control border px-2 py-1.5 text-left text-[11px] font-medium transition-colors ${
                        showMarkerLayer
                            ? 'border-primary/30 bg-primary-tint text-primary'
                            : 'border-border bg-surface-soft/60 text-text-muted'
                    }`}
                >
                    <span className="flex min-w-0 items-center gap-1.5">
                        <MapPinned className="size-3.5 shrink-0" />
                        <span className="truncate">Marker</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                        <span className="font-mono text-[10px] tabular-nums opacity-80">{markerCount}</span>
                        <span
                            className={`relative inline-flex h-3.5 w-6 shrink-0 items-center rounded-full transition-colors ${
                                showMarkerLayer ? 'bg-primary' : 'bg-text-placeholder/40'
                            }`}
                        >
                            <span
                                className={`inline-block size-2.5 rounded-full bg-white transition-transform ${
                                    showMarkerLayer ? 'translate-x-3' : 'translate-x-0.5'
                                }`}
                            />
                        </span>
                    </span>
                </button>

                <button
                    type="button"
                    role="switch"
                    aria-checked={showPolygonLayer}
                    onClick={() => onTogglePolygon?.(!showPolygonLayer)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-control border px-2 py-1.5 text-left text-[11px] font-medium transition-colors ${
                        showPolygonLayer
                            ? 'border-primary/30 bg-primary-tint text-primary'
                            : 'border-border bg-surface-soft/60 text-text-muted'
                    }`}
                >
                    <span className="flex min-w-0 items-center gap-1.5">
                        <Pentagon className="size-3.5 shrink-0" />
                        <span className="truncate">Polygon</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                        <span className="font-mono text-[10px] tabular-nums opacity-80">{polygonCount}</span>
                        <span
                            className={`relative inline-flex h-3.5 w-6 shrink-0 items-center rounded-full transition-colors ${
                                showPolygonLayer ? 'bg-primary' : 'bg-text-placeholder/40'
                            }`}
                        >
                            <span
                                className={`inline-block size-2.5 rounded-full bg-white transition-transform ${
                                    showPolygonLayer ? 'translate-x-3' : 'translate-x-0.5'
                                }`}
                            />
                        </span>
                    </span>
                </button>
            </div>
        </div>
    );
}
