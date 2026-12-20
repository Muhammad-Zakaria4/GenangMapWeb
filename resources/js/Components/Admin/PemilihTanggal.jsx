import { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';

const BULAN_ID = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];

function formatTanggalId(isoDate) {
    if (!isoDate) return '';
    const [year, month, day] = isoDate.split('-');
    const bulan = BULAN_ID[Number(month) - 1] ?? month;
    return `${day} ${bulan} ${year}`;
}

export default function PemilihTanggal({
    mode = 'single',
    label = 'Tanggal',
    value = '',
    startDate = '',
    endDate = '',
    onChange = undefined,
    onRangeChange = undefined,
    className = '',
}) {
    const [open, setOpen] = useState(false);

    const displayLabel =
        mode === 'range'
            ? startDate && endDate
                ? `${formatTanggalId(startDate)} – ${formatTanggalId(endDate)}`
                : 'Pilih rentang tanggal'
            : value
              ? formatTanggalId(value)
              : 'Pilih tanggal';

    return (
        <div className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="flex h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border border-border bg-surface px-4 text-left transition-[transform,border-color,background-color] duration-150 ease-out hover:border-primary/40 active:scale-[0.99]"
            >
                <div className="flex min-w-0 items-center gap-2.5">
                    <Calendar className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0 leading-tight">
                        <p className="text-[11px] text-text-muted">{label}</p>
                        <p className="truncate text-[13.5px] font-medium text-text">
                            {displayLabel}
                        </p>
                    </div>
                </div>
                <ChevronDown className="size-4 shrink-0 text-text-muted" />
            </button>

            {open && (
                <div className="gm-popover absolute right-0 top-[60px] z-30 w-72 rounded-card border border-border bg-surface p-4 shadow-popup">
                    {mode === 'range' ? (
                        <div className="flex flex-col gap-3">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-text">
                                    Dari tanggal
                                </label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) =>
                                        onRangeChange?.({ startDate: e.target.value, endDate })
                                    }
                                    className="h-10 rounded-control border border-border px-3 text-sm text-text focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-text">
                                    Sampai tanggal
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) =>
                                        onRangeChange?.({ startDate, endDate: e.target.value })
                                    }
                                    className="h-10 rounded-control border border-border px-3 text-sm text-text focus:border-primary focus:outline-none"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="mt-1 h-9 cursor-pointer rounded-control bg-primary text-xs font-semibold text-white"
                            >
                                Terapkan
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            <input
                                type="date"
                                value={value}
                                onChange={(e) => {
                                    onChange?.(e.target.value);
                                    setOpen(false);
                                }}
                                className="h-10 rounded-control border border-border px-3 text-sm text-text focus:border-primary focus:outline-none"
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

