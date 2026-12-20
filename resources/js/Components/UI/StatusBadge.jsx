const STATUS_STYLES = {
    menunggu: {
        bg: 'bg-sedang-tint',
        text: 'text-sedang-text',
        dot: 'bg-sedang',
        label: 'Menunggu',
    },
    terverifikasi: {
        bg: 'bg-primary-tint',
        text: 'text-primary',
        dot: 'bg-primary',
        label: 'Terverifikasi',
    },
    selesai: {
        bg: 'bg-ringan-tint',
        text: 'text-ringan-text',
        dot: 'bg-ringan',
        label: 'Selesai',
    },
};

export default function StatusBadge({ status = 'menunggu', className = '' }) {
    const key = String(status || '').toLowerCase();
    const style = STATUS_STYLES[key] ?? STATUS_STYLES.menunggu;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-semibold whitespace-nowrap ${style.bg} ${style.text} ${className}`}
        >
            <span className={`size-2 shrink-0 rounded-full ${style.dot}`} />
            <span>{style.label}</span>
        </span>
    );
}

