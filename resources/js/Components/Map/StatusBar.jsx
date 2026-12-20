const SCALE_BY_ZOOM = {
    10: '5 KM',
    11: '2 KM',
    12: '1 KM',
    13: '500 M',
    14: '250 M',
    15: '100 M',
    16: '50 M',
    17: '25 M',
    18: '10 M',
};

export default function StatusBar({
    lat = -3.3195,
    lng = 114.5903,
    zoom = 12,
    totalTitik = 0,
    className = '',
}) {
    const scaleLabel = SCALE_BY_ZOOM[Math.round(zoom)] ?? '1 KM';
    const latLabel = `${Math.abs(lat).toFixed(4)}° ${lat <= 0 ? 'S' : 'N'}`;
    const lngLabel = `${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? 'E' : 'W'}`;

    return (
        <div
            className={`flex flex-wrap items-center justify-between gap-3 border-t border-border bg-bg-page/60 px-4 py-2 font-mono text-[11px] tabular-nums ${className}`}
        >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-text-placeholder">LAT</span>
                    <span className="font-medium text-text-muted">{latLabel}</span>
                </div>
                <span className="hidden h-3 w-px bg-border sm:inline-block" />
                <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-text-placeholder">LON</span>
                    <span className="font-medium text-text-muted">{lngLabel}</span>
                </div>
                <span className="hidden h-3 w-px bg-border sm:inline-block" />
                <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-text-placeholder">ZOOM</span>
                    <span className="font-medium text-text-muted">{zoom}</span>
                </div>
                <span className="hidden h-3 w-px bg-border sm:inline-block" />
                <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-text-placeholder">CRS</span>
                    <span className="font-medium text-text-muted">EPSG:4326</span>
                </div>
                <span className="hidden h-3 w-px bg-border sm:inline-block" />
                <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-text-placeholder">TITIK</span>
                    <span className="font-semibold text-primary">{totalTitik}</span>
                </div>
            </div>

            <div className="flex items-center gap-2 text-text-muted">
                <span className="inline-block h-1.5 w-10 border-x border-b border-text-muted" />
                <span className="font-medium">{scaleLabel}</span>
            </div>
        </div>
    );
}
