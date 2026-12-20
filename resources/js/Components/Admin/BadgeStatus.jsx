const STATUS_STYLES = {
    'dalam-tindak-lanjut': {
        bg: 'bg-primary-tint ring-1 ring-inset ring-primary/15',
        text: 'text-primary',
        dot: 'bg-primary',
        label: 'Dalam Tindak Lanjut',
    },
    monitoring: {
        bg: 'bg-sedang-tint ring-1 ring-inset ring-sedang/35',
        text: 'text-sedang-text',
        dot: 'bg-sedang',
        label: 'Monitoring',
    },
    'masuk-prioritas': {
        bg: 'bg-berat-tint ring-1 ring-inset ring-berat/20',
        text: 'text-berat-text',
        dot: 'bg-berat',
        label: 'Masuk Prioritas',
    },
    selesai: {
        bg: 'bg-ringan-tint ring-1 ring-inset ring-ringan/25',
        text: 'text-ringan-text',
        dot: 'bg-ringan',
        label: 'Selesai',
    },
    baru: {
        bg: 'bg-primary-tint ring-1 ring-inset ring-primary/15',
        text: 'text-primary',
        dot: 'bg-primary',
        label: 'Baru',
    },
    diverifikasi: {
        bg: 'bg-ringan-tint ring-1 ring-inset ring-ringan/25',
        text: 'text-ringan-text',
        dot: 'bg-ringan',
        label: 'Diverifikasi',
    },
    proses: {
        bg: 'bg-sedang-tint ring-1 ring-inset ring-sedang/35',
        text: 'text-sedang-text',
        dot: 'bg-sedang',
        label: 'Proses',
    },
};

export default function BadgeStatus({ status = 'baru', className = '' }) {
    const key = String(status || '').toLowerCase().replace(/\s+/g, '-');
    const style = STATUS_STYLES[key] ?? {
        bg: 'bg-surface-soft',
        text: 'text-text-muted',
        dot: 'bg-text-muted',
        label: status || 'Baru',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-semibold whitespace-nowrap ${style.bg} ${style.text} ${className}`}
        >
            <span className={`size-2 shrink-0 rounded-full ${style.dot}`} />
            <span>{style.label}</span>
        </span>
    );
}

