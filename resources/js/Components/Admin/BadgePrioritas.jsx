import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';

const PRIORITAS_STYLES = {
    tinggi: {
        bg: 'bg-berat-tint ring-1 ring-inset ring-berat/20',
        text: 'text-berat-text',
        label: 'Tinggi',
        icon: ArrowUp,
    },
    sedang: {
        bg: 'bg-sedang-tint ring-1 ring-inset ring-sedang/35',
        text: 'text-sedang-text',
        label: 'Sedang',
        icon: ArrowRight,
    },
    rendah: {
        bg: 'bg-ringan-tint ring-1 ring-inset ring-ringan/25',
        text: 'text-ringan-text',
        label: 'Rendah',
        icon: ArrowDown,
    },
};

export default function BadgePrioritas({ prioritas = 'sedang', className = '' }) {
    const key = String(prioritas || '').toLowerCase();
    const style = PRIORITAS_STYLES[key] ?? PRIORITAS_STYLES.sedang;
    const Icon = style.icon;

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${style.bg} ${style.text} ${className}`}
        >
            <Icon className="size-3.5 shrink-0" />
            <span>{style.label}</span>
        </span>
    );
}

