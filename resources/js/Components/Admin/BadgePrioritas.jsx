import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';

const PRIORITAS_STYLES = {
    tinggi: {
        bg: 'bg-stat-rose-tint/75 border border-stat-rose/20',
        text: 'text-stat-rose',
        label: 'Tinggi',
        icon: ArrowUp,
    },
    sedang: {
        bg: 'bg-stat-amber-tint/75 border border-stat-amber/20',
        text: 'text-stat-amber',
        label: 'Sedang',
        icon: ArrowRight,
    },
    rendah: {
        bg: 'bg-stat-emerald-tint/75 border border-stat-emerald/20',
        text: 'text-stat-emerald',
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
            className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style.bg} ${style.text} ${className}`}
        >
            <Icon className="size-3 shrink-0" />
            <span>{style.label}</span>
        </span>
    );
}
