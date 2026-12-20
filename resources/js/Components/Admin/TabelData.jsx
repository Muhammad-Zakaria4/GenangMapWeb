import { ChevronLeft, ChevronRight, Image as ImageIcon, Pencil, Trash2 } from 'lucide-react';

export default function TabelData({
    columns = [],
    rows = [],
    onEdit = undefined,
    onDelete = undefined,
    onRowClick = undefined,
    pagination = null,
    perPage = 5,
    onPerPageChange = undefined,
    emptyText = 'Belum ada data.',
    className = '',
}) {
    const total = pagination?.total ?? rows.length;
    const from = pagination?.from ?? (rows.length > 0 ? 1 : 0);
    const to = pagination?.to ?? rows.length;
    const currentPage = pagination?.current_page ?? 1;
    const lastPage = pagination?.last_page ?? 1;

    return (
        <div
            className={`overflow-hidden rounded-card-lg border border-border bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${className}`}
        >
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <thead>
                        <tr className="border-b border-border bg-surface-soft text-xs font-semibold text-text-muted">
                            {columns.map((col) => (
                                <th key={col.key} className={`px-4 py-3.5 first:pl-5 ${col.headerClass ?? ''}`}>
                                    {col.label}
                                </th>
                            ))}
                            {(onEdit || onDelete) && (
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            )}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border">
                        {rows.map((row, idx) => (
                            <tr
                                key={row.id ?? idx}
                                onClick={onRowClick ? () => onRowClick(row) : undefined}
                                className={`transition-colors duration-150 ease-out hover:bg-primary-tint/35 ${
                                    onRowClick ? 'cursor-pointer' : ''
                                }`}
                            >
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        className={`px-4 py-3.5 first:pl-5 ${col.cellClass ?? ''}`}
                                    >
                                        {col.type === 'thumbnail-title' ? (
                                            <div className="flex items-center gap-3.5">
                                                {row.thumbnail ? (
                                                    <img
                                                        src={row.thumbnail}
                                                        alt={row[col.key]}
                                                        className="size-12 shrink-0 rounded-control object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-surface-soft text-text-placeholder">
                                                        <ImageIcon className="size-5" />
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-text">
                                                        {row[col.key]}
                                                    </p>
                                                    {col.subKey && row[col.subKey] && (
                                                        <p className="truncate text-xs text-text-muted">
                                                            {row[col.subKey]}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ) : col.render ? (
                                            col.render(row)
                                        ) : (
                                            <span className="text-text">{row[col.key]}</span>
                                        )}
                                    </td>
                                ))}

                                {(onEdit || onDelete) && (
                                    <td
                                        className="px-5 py-3.5"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <div className="flex items-center justify-end gap-1.5">
                                            {onEdit && (
                                                <button
                                                    type="button"
                                                    onClick={() => onEdit(row)}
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
                                                    onClick={() => onDelete(row)}
                                                    title="Hapus"
                                                    aria-label="Hapus"
                                                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-text-muted transition-[transform,background-color,border-color,color] duration-150 ease-out hover:border-berat/30 hover:bg-berat-tint hover:text-berat-text active:scale-[0.95]"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}

                        {rows.length === 0 && (
                            <tr>
                                <td
                                    colSpan={columns.length + (onEdit || onDelete ? 1 : 0)}
                                    className="px-5 py-12 text-center text-sm text-text-muted"
                                >
                                    {emptyText}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* FooterTabel */}
            <div className="flex flex-col items-center justify-between gap-4 border-t border-border px-5 py-4 sm:flex-row">
                <p className="text-sm text-text-muted">
                    Menampilkan <span className="font-semibold text-text">{from}</span> –{' '}
                    <span className="font-semibold text-text">{to}</span> dari{' '}
                    <span className="font-semibold text-text">{total}</span> data
                </p>

                <div className="flex flex-wrap items-center gap-3">
                    {lastPage > 1 && (
                        <nav className="flex items-center gap-1" aria-label="Paginasi tabel">
                            <button
                                type="button"
                                disabled={currentPage <= 1}
                                onClick={() => pagination?.onPageChange?.(currentPage - 1)}
                                aria-label="Halaman sebelumnya"
                                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-text-muted hover:bg-surface-soft disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft className="size-4" />
                            </button>

                            {Array.from({ length: lastPage }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    type="button"
                                    onClick={() => pagination?.onPageChange?.(page)}
                                    className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-control text-sm font-semibold transition-colors ${
                                        page === currentPage
                                            ? 'bg-primary text-white'
                                            : 'border border-border bg-surface text-text hover:bg-surface-soft'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                type="button"
                                disabled={currentPage >= lastPage}
                                onClick={() => pagination?.onPageChange?.(currentPage + 1)}
                                aria-label="Halaman berikutnya"
                                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-text-muted hover:bg-surface-soft disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight className="size-4" />
                            </button>
                        </nav>
                    )}

                    <select
                        value={perPage}
                        onChange={(e) => onPerPageChange?.(Number(e.target.value))}
                        aria-label="Jumlah data per halaman"
                        className="h-9 rounded-control border border-border bg-surface px-2.5 text-xs font-semibold text-text focus:border-primary focus:outline-none"
                    >
                        <option value={5}>5 / halaman</option>
                        <option value={10}>10 / halaman</option>
                        <option value={25}>25 / halaman</option>
                    </select>
                </div>
            </div>
        </div>
    );
}

