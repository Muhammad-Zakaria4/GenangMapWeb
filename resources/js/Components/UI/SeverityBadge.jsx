const SEVERITY_STYLES = {
    ringan: {
        bg: 'bg-ringan-tint ring-1 ring-inset ring-ringan/25',
        text: 'text-ringan-text',
        dot: 'bg-ringan',
        label: 'Genangan Ringan',
    },
    sedang: {
        bg: 'bg-sedang-tint ring-1 ring-inset ring-sedang/35',
        text: 'text-sedang-text',
        dot: 'bg-sedang',
        label: 'Genangan Sedang',
    },
    berat: {
        bg: 'bg-berat-tint ring-1 ring-inset ring-berat/20',
        text: 'text-berat-text',
        dot: 'bg-berat',
        label: 'Genangan Berat',
    },
};

export default function SeverityBadge({ tingkat = 'ringan', label = null, className = '' }) {
    const key = String(tingkat || '').toLowerCase();
    const style = SEVERITY_STYLES[key] ?? {
        bg: 'bg-surface-soft',
        text: 'text-text-muted',
        dot: 'bg-text-muted',
        label: key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Belum Dinilai',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-semibold whitespace-nowrap ${style.bg} ${style.text} ${className}`}
        >
            <span className={`size-2 shrink-0 rounded-full ${style.dot}`} />
            <span>{label ?? style.label}</span>
        </span>
    );
}

