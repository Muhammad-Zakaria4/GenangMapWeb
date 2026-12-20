import { Layers, Waves } from 'lucide-react';

const LEGEND_ITEMS = [
    { label: 'Berat', range: '> 70 cm', bgClass: 'bg-pin-berat' },
    { label: 'Sedang', range: '30–70 cm', bgClass: 'bg-pin-sedang' },
    { label: 'Ringan', range: '< 30 cm', bgClass: 'bg-pin-ringan' },
];

export default function KartuKeterangan({ className = '' }) {
    return (
        <div
            className={`w-[216px] rounded-card border border-border bg-surface/95 p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.08)] backdrop-blur-md ${className}`}
        >
            <div className="flex items-center gap-1.5 text-text-public">
                <Layers className="size-3.5 text-text-muted" />
                <p className="text-xs font-semibold">Keterangan</p>
            </div>
            <ul className="mt-2.5 flex flex-col gap-2 text-xs">
                {LEGEND_ITEMS.map((item) => (
                    <li key={item.label} className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 font-medium text-text-public">
                            <span
                                className={`flex size-4 shrink-0 items-center justify-center rounded-full border border-surface text-white shadow-[0_1px_2px_rgba(15,23,42,0.2)] ${item.bgClass}`}
                            >
                                <Waves className="size-2.5" />
                            </span>
                            {item.label}
                        </span>
                        <span className="font-mono text-[11px] text-text-muted tabular-nums">
                            {item.range}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
