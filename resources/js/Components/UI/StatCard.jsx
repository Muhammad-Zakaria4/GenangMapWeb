const DOT_CLASSES = {
    berat: 'bg-stat-rose',
    sedang: 'bg-stat-amber',
    ringan: 'bg-stat-emerald',
};

const ICON_BG_CLASSES = {
    berat: 'bg-stat-rose-tint text-stat-rose',
    sedang: 'bg-stat-amber-tint text-stat-amber',
    ringan: 'bg-stat-emerald-tint text-stat-emerald',
    default: 'bg-stat-blue-tint text-stat-blue',
};

export default function StatCard({
    value = 0,
    label = '',
    dot = null,
    icon: Icon = null,
    className = '',
}) {
    const dotClass = dot ? DOT_CLASSES[dot] : null;
    const iconClass = ICON_BG_CLASSES[dot] ?? ICON_BG_CLASSES.default;

    return (
        <div
            className={`gm-card-hover flex flex-col justify-between gap-3 rounded-card border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${className}`}
        >
            <div className="flex items-start justify-between gap-3">
                <p className="text-[32px] font-bold leading-none tracking-[-0.03em] text-text-public tabular-nums">
                    {value}
                </p>
                {Icon && (
                    <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-control ${iconClass}`}
                    >
                        <Icon className="size-[22px]" />
                    </span>
                )}
            </div>

            <div className="flex items-center gap-2">
                {dotClass && <span className={`size-1.5 shrink-0 rounded-full ${dotClass}`} />}
                <span className="text-[13px] font-medium text-text-muted">{label}</span>
            </div>
        </div>
    );
}
