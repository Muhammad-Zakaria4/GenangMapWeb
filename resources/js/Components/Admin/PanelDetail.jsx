import { Pencil, Trash2, X } from 'lucide-react';

export default function PanelDetail({
    title = 'Detail',
    subtitle = '',
    onEdit = undefined,
    onDelete = undefined,
    onClose = undefined,
    footer = null,
    children,
    className = '',
}) {
    return (
        <aside
            className={`gm-panel-enter flex flex-col overflow-hidden rounded-card-lg border border-border bg-surface shadow-card ${className}`}
        >
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div className="min-w-0">
                    {subtitle && (
                        <p className="truncate font-mono text-xs font-medium text-primary">
                            {subtitle}
                        </p>
                    )}
                    <h2 className="truncate text-base font-semibold text-text">{title}</h2>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                    {onEdit && (
                        <button
                            type="button"
                            onClick={onEdit}
                            title="Ubah"
                            aria-label="Ubah"
                            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-text-muted transition-[transform,background-color,border-color,color] duration-150 ease-out hover:border-primary/30 hover:bg-primary-tint hover:text-primary active:scale-[0.95]"
                        >
                            <Pencil className="size-4" />
                        </button>
                    )}
                    {onDelete && (
                        <button
                            type="button"
                            onClick={onDelete}
                            title="Hapus"
                            aria-label="Hapus"
                            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-text-muted transition-[transform,background-color,border-color,color] duration-150 ease-out hover:border-berat/30 hover:bg-berat-tint hover:text-berat-text active:scale-[0.95]"
                        >
                            <Trash2 className="size-4" />
                        </button>
                    )}
                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            title="Tutup"
                            aria-label="Tutup"
                            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-surface-soft text-text-muted transition-[transform,background-color,color] duration-150 ease-out hover:text-text active:scale-[0.95]"
                        >
                            <X className="size-4" />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">{children}</div>

            {footer && (
                <div className="border-t border-border px-5 py-4">{footer}</div>
            )}
        </aside>
    );
}

