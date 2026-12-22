import { Layers, Waves } from 'lucide-react';

const LEGEND_ITEMS = [
    { label: 'Berat', range: '> 70 cm', bgClass: 'bg-pin-berat' },
    { label: 'Sedang', range: '30–70 cm', bgClass: 'bg-pin-sedang' },
    { label: 'Ringan', range: '< 30 cm', bgClass: 'bg-pin-ringan' },
];

export default function KartuKeterangan({ className = '' }) {
    return (
        <div
            className={`w-full rounded-card border border-border bg-surface/95 p-2.5 shadow-[0_4px_16px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-3 ${className}`}
        >
            <div className="flex items-center gap-1.5 text-text-public">
                <Layers className="size-3.5 text-text-muted" />
                <p className="text-[11px] font-semibold">Keterangan</p>
            </div>

            <p className="mt-2 font-mono text-[10px] font-semibold tracking-[0.06em] text-text-placeholder">
                TINGKAT GENANGAN
            </p>
            <ul className="mt-1.5 flex flex-col gap-1.5 text-[11px]">
                {LEGEND_ITEMS.map((item) => (
                    <li key={item.label} className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 font-medium text-text-public">
                            <span
                                className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border border-surface text-white shadow-[0_1px_2px_rgba(15,23,42,0.2)] ${item.bgClass}`}
                            >
                                <Waves className="size-2.5" />
                            </span>
                            {item.label}
                        </span>
                        <span className="font-mono text-[10px] text-text-muted tabular-nums">
                            {item.range}
                        </span>
                    </li>
                ))}
            </ul>

            <div className="mt-2 flex items-center gap-1.5 border-t border-border pt-2 text-[10px] text-text-muted">
                <span
                    className="inline-block size-2.5 shrink-0 rounded-[3px] border border-text-muted/30"
                    style={{ backgroundColor: 'rgba(225,29,72,0.18)' }}
                />
                <span>Warna area = tingkat. Polygon sekitar marker adalah ilustrasi.</span>
            </div>
        </div>
    );
}
