import { AlertTriangle } from 'lucide-react';
import Button from '@/Components/UI/Button';

export default function DialogKonfirmasi({
    open = false,
    title = 'Hapus Data?',
    message = 'Tindakan ini tidak dapat dibatalkan.',
    summary = null,
    onCancel = undefined,
    onConfirm = undefined,
    loading = false,
}) {
    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="gm-modal-backdrop fixed inset-0 bg-text/40" onClick={onCancel} />

            <div
                role="dialog"
                aria-modal="true"
                className="gm-modal-panel relative z-10 w-full max-w-[440px] rounded-[20px] border border-border bg-surface p-6 text-center shadow-popup"
            >
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-berat-tint text-berat-text">
                    <AlertTriangle className="size-7" />
                </div>

                <h2 className="mt-4 text-xl font-bold text-text">{title}</h2>
                <p className="mt-2 text-sm text-text-muted">{message}</p>

                {summary && (
                    <div className="mt-4 rounded-control border border-border bg-surface-soft px-4 py-3 text-left">
                        <p className="text-sm font-semibold text-text">{summary.title}</p>
                        {summary.subtitle && (
                            <p className="mt-0.5 text-xs text-text-muted">{summary.subtitle}</p>
                        )}
                    </div>
                )}

                <div className="mt-6 flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onCancel}
                        className="flex-1"
                    >
                        Batal
                    </Button>
                    <Button
                        variant="danger"
                        size="sm"
                        disabled={loading}
                        onClick={onConfirm}
                        className="flex-1"
                    >
                        {loading ? 'Menghapus...' : 'Ya, Hapus'}
                    </Button>
                </div>
            </div>
        </div>
    );
}

