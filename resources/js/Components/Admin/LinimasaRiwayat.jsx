export default function LinimasaRiwayat({ items = [], className = '' }) {
    return (
        <ol className={`relative flex flex-col gap-5 border-l-2 border-border pl-5 ${className}`}>
            {items.map((item, idx) => (
                <li key={item.id ?? idx} className="relative">
                    <span
                        className={`absolute -left-[27px] top-1 size-3 rounded-full border-2 border-surface ${
                            item.active ? 'bg-primary' : 'bg-text-placeholder'
                        }`}
                    />
                    <p className="text-sm font-semibold text-text">{item.title}</p>
                    <p className="mt-0.5 text-xs text-text-muted">
                        {item.time}
                        {item.actor ? ` · ${item.actor}` : ''}
                    </p>
                    {item.note && (
                        <p className="mt-1 text-xs leading-relaxed text-text-muted">{item.note}</p>
                    )}
                </li>
            ))}
        </ol>
    );
}

