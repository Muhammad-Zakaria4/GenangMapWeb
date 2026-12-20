import { ChevronDown, RotateCcw } from 'lucide-react';

export default function BilahFilter({
    filters = [],
    onReset = undefined,
    extra = null,
    className = '',
}) {
    return (
        <div className={`flex flex-wrap items-center gap-3 ${className}`}>
            {filters.map((filter) => (
                <div
                    key={filter.key}
                    className="relative flex min-w-[185px] flex-1 flex-col justify-center rounded-[14px] border border-border bg-surface px-4 py-2 transition-[border-color,box-shadow] duration-150 ease-out hover:border-primary/35 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10"
                >
                    <label
                        htmlFor={`filter-${filter.key}`}
                        className="text-[11px] font-normal text-text-muted"
                    >
                        {filter.label}
                    </label>
                    <select
                        id={`filter-${filter.key}`}
                        value={filter.value ?? ''}
                        onChange={(e) => filter.onChange?.(e.target.value)}
                        className="w-full appearance-none bg-transparent pr-5 text-[13.5px] font-medium text-text focus:outline-none"
                    >
                        {(filter.options ?? []).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-text-muted" />
                </div>
            ))}

            {extra}

            {onReset && (
                <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex h-[54px] cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-primary px-5 text-sm font-semibold text-white transition-[transform,opacity] duration-150 ease-out hover:opacity-95 active:scale-[0.97]"
                >
                    <RotateCcw className="size-4 shrink-0" />
                    <span>Reset Filter</span>
                </button>
            )}
        </div>
    );
}

