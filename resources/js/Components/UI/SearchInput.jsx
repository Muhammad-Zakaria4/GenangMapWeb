import { Search } from 'lucide-react';

export default function SearchInput({
    name = 'q',
    value = '',
    onChange = undefined,
    placeholder = 'Cari jalan atau lokasi genangan…',
    className = '',
    ...props
}) {
    return (
        <div
            className={`relative flex h-11 w-full items-center rounded-control bg-surface-soft px-3.5 ${className}`}
        >
            <Search className="mr-2.5 size-[18px] shrink-0 text-text-muted" />
            <input
                type="search"
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="w-full bg-transparent text-sm text-text-public placeholder:text-text-placeholder focus:outline-none"
                {...props}
            />
        </div>
    );
}

