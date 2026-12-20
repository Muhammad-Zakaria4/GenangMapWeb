const VARIANT_STYLES = {
    blue: {
        iconText: 'text-primary',
        pctText: 'text-primary',
    },
    yellow: {
        iconText: 'text-text-muted',
        pctText: 'text-stat-amber',
    },
    green: {
        iconText: 'text-text-muted',
        pctText: 'text-stat-emerald',
    },
    red: {
        iconText: 'text-text-muted',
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
                    <Icon className={`mt-0.5 size-5 shrink-0 ${style.iconText}`} />
                )}
            </div>

            {(subtitle || (percentage !== null && percentage !== undefined)) && (
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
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
