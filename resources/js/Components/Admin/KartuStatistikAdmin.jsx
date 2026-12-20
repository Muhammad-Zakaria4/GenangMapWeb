const VARIANT_STYLES = {
    blue: {
        iconBg: 'bg-stat-blue-tint',
        iconText: 'text-stat-blue',
        pctText: 'text-stat-blue',
    },
    yellow: {
        iconBg: 'bg-stat-amber-tint',
        iconText: 'text-stat-amber',
        pctText: 'text-stat-amber',
    },
    green: {
        iconBg: 'bg-stat-emerald-tint',
        iconText: 'text-stat-emerald',
        pctText: 'text-stat-emerald',
    },
    red: {
        iconBg: 'bg-stat-rose-tint',
        iconText: 'text-stat-rose',
        pctText: 'text-stat-rose',
    },
};

export default function KartuStatistikAdmin({
    title = '',
    subtitle = '',
    value = 0,
    percentage = null,
    variant = 'blue',
    icon: Icon = null,
    className = '',
}) {
    const style = VARIANT_STYLES[variant] ?? VARIANT_STYLES.blue;

    return (
        <div
            className={`gm-card-hover flex flex-col justify-between rounded-card border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${className}`}
        >
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-[13px] font-medium text-text-muted">{title}</p>
                    <p className="mt-2.5 text-[34px] font-bold leading-none tracking-[-0.03em] text-text tabular-nums">
                        {value}
                    </p>
                </div>

                {Icon && (
                    <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-control ${style.iconBg} ${style.iconText}`}
                    >
                        <Icon className="size-[22px]" />
                    </div>
                )}
            </div>

            {(subtitle || (percentage !== null && percentage !== undefined)) && (
                <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                    <p className="truncate text-xs text-text-muted">{subtitle}</p>
                    {percentage !== null && percentage !== undefined && (
                        <span className={`shrink-0 text-xs font-semibold tabular-nums ${style.pctText}`}>
                            {percentage}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
