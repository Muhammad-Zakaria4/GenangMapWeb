const STATUS_STYLES = {
    'dalam-tindak-lanjut': {
        bg: 'bg-stat-blue-tint/70 border border-stat-blue/20',
        text: 'text-stat-blue',
        dot: 'bg-stat-blue',
        label: 'Dalam Tindak Lanjut',
    },
    monitoring: {
        bg: 'bg-stat-amber-tint/75 border border-stat-amber/20',
        text: 'text-stat-amber',
        dot: 'bg-stat-amber',
        label: 'Monitoring',
    },
    'masuk-prioritas': {
        bg: 'bg-stat-rose-tint/75 border border-stat-rose/20',
        text: 'text-stat-rose',
        dot: 'bg-stat-rose',
        label: 'Masuk Prioritas',
    },
    selesai: {
        bg: 'bg-stat-emerald-tint/75 border border-stat-emerald/20',
        text: 'text-stat-emerald',
        dot: 'bg-stat-emerald',
        label: 'Selesai',
    },
    baru: {
        bg: 'bg-stat-blue-tint/70 border border-stat-blue/20',
        text: 'text-stat-blue',
        dot: 'bg-stat-blue',
        label: 'Baru',
    },
    diverifikasi: {
        bg: 'bg-stat-emerald-tint/75 border border-stat-emerald/20',
        text: 'text-stat-emerald',
        dot: 'bg-stat-emerald',
        label: 'Diverifikasi',
    },
    proses: {
        bg: 'bg-stat-amber-tint/75 border border-stat-amber/20',
        text: 'text-stat-amber',
        dot: 'bg-stat-amber',
        label: 'Proses',
    },
};

export default function BadgeStatus({ status = 'baru', className = '' }) {
    const key = String(status || '').toLowerCase().replace(/\s+/g, '-');
    const style = STATUS_STYLES[key] ?? {
        bg: 'bg-surface-soft border border-border',
        text: 'text-text-muted',
        dot: 'bg-text-muted',
        label: status || 'Baru',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style.bg} ${style.text} ${className}`}
        >
            <span className={`size-1.5 shrink-0 rounded-full ${style.dot}`} />
            <span>{style.label}</span>
        </span>
    );
}
