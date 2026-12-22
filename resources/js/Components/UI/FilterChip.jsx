const DOT_CLASSES = {
    berat: 'bg-berat',
    sedang: 'bg-sedang',
    ringan: 'bg-ringan',
};

export default function FilterChip({
    active = false,
    dot = null,
    onClick = undefined,
    className = '',
    children,
    ...props
}) {
    const dotClass = dot ? DOT_CLASSES[dot] : null;
    const baseClasses = active
        ? 'border-primary bg-primary text-white hover:border-primary-hover hover:bg-primary-hover'
        : 'border-border bg-surface text-text-public hover:border-primary/30 hover:bg-surface-soft hover:text-primary';

    return (
        <button
            type="button"
            onClick={onClick}
            className={`inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-control border px-3.5 text-sm font-semibold whitespace-nowrap transition-[transform,background-color,border-color,color] duration-150 ease-out active:scale-[0.97] ${baseClasses} ${className}`}
            {...props}
        >
            {dotClass && (
                <span
                    className={`size-2 shrink-0 rounded-full ${active ? 'bg-white' : dotClass}`}
                />
            )}
            <span>{children}</span>
        </button>
    );
}

