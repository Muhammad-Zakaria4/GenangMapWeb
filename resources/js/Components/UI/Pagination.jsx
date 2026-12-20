import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function formatPageLabel(label) {
    if (label.includes('Previous')) {
        return { type: 'prev', text: 'Sebelumnya' };
    }
    if (label.includes('Next')) {
        return { type: 'next', text: 'Berikutnya' };
    }
    return { type: 'page', text: label };
}

export default function Pagination({ meta, className = '' }) {
    if (!meta || meta.last_page <= 1) {
        return null;
    }

    return (
        <div
            className={`flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row ${className}`}
        >
            <p className="text-sm text-text-muted">
                Menampilkan <span className="font-semibold text-text-public">{meta.from ?? 0}</span>{' '}
                - <span className="font-semibold text-text-public">{meta.to ?? 0}</span> dari{' '}
                <span className="font-semibold text-text-public">{meta.total}</span> data
            </p>

            <nav className="flex flex-wrap items-center gap-1.5" aria-label="Paginasi">
                {meta.links.map((link, idx) => {
                    const parsed = formatPageLabel(String(link.label));
                    const isDisabled = !link.url;
                    const baseClass =
                        'inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-control px-3 text-sm font-semibold transition-colors';

                    if (isDisabled) {
                        return (
                            <span
                                key={`${parsed.text}-${idx}`}
                                className={`${baseClass} cursor-not-allowed border border-border bg-surface-soft text-text-placeholder`}
                            >
                                {parsed.type === 'prev' && <ChevronLeft className="size-4" />}
                                {parsed.type === 'page' && parsed.text}
                                {parsed.type === 'next' && <ChevronRight className="size-4" />}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={`${parsed.text}-${idx}`}
                            href={link.url}
                            preserveState
                            preserveScroll
                            aria-label={parsed.text}
                            className={`${baseClass} ${
                                link.active
                                    ? 'bg-primary text-white'
                                    : 'border border-border bg-surface text-text-public hover:bg-surface-soft'
                            }`}
                        >
                            {parsed.type === 'prev' && <ChevronLeft className="size-4" />}
                            {parsed.type === 'page' && parsed.text}
                            {parsed.type === 'next' && <ChevronRight className="size-4" />}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}

