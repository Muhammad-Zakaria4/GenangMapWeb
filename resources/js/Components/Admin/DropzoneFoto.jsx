import { useRef, useState } from 'react';
import { Plus, Upload, X } from 'lucide-react';

export default function DropzoneFoto({
    label = 'Dokumentasi Foto',
    photos = [],
    onAdd = undefined,
    onRemove = undefined,
    maxPhotos = 5,
    error = null,
    className = '',
}) {
    const inputRef = useRef(null);
    const [dragging, setDragging] = useState(false);

    const handleFiles = (fileList) => {
        if (!fileList || fileList.length === 0) return;
        const remaining = maxPhotos - photos.length;
        if (remaining <= 0) return;
        const selected = Array.from(fileList).slice(0, remaining);
        onAdd?.(selected);
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    };

    return (
        <div className={`flex flex-col gap-2 ${className}`}>
            {label && <p className="text-sm font-semibold text-text">{label}</p>}

            <input
                ref={inputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
            />

            {photos.length === 0 ? (
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => inputRef.current?.click()}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            inputRef.current?.click();
                        }
                    }}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDragging(false);
                        handleFiles(e.dataTransfer.files);
                    }}
                    className={`flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-dashed px-4 py-6 text-center transition-colors ${
                        dragging
                            ? 'border-primary bg-primary-tint'
                            : 'border-primary bg-surface-soft hover:bg-primary-tint/50'
                    }`}
                >
                    <div className="flex size-10 items-center justify-center rounded-full bg-primary-tint text-primary">
                        <Upload className="size-5" />
                    </div>
                    <p className="text-sm font-medium text-text">
                        Klik untuk unggah atau seret foto ke sini
                    </p>
                    <p className="text-xs text-text-muted">
                        JPG atau PNG, maksimal 5 MB per foto, hingga {maxPhotos} foto
                    </p>
                </div>
            ) : (
                <div className="flex flex-wrap items-center gap-3">
                    {photos.map((photo, idx) => (
                        <div
                            key={photo.id ?? idx}
                            className="relative size-24 overflow-hidden rounded-control border border-border bg-surface-soft"
                        >
                            <img
                                src={photo.url}
                                alt={photo.name ?? `Foto ${idx + 1}`}
                                className="size-full object-cover"
                            />
                            {onRemove && (
                                <button
                                    type="button"
                                    onClick={() => onRemove(idx)}
                                    aria-label="Hapus foto"
                                    className="absolute right-1 top-1 flex size-6 cursor-pointer items-center justify-center rounded-full bg-text/75 text-white hover:bg-danger"
                                >
                                    <X className="size-3.5" />
                                </button>
                            )}
                        </div>
                    ))}

                    {photos.length < maxPhotos && (
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            className="flex h-24 w-32 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-control border-[1.5px] border-dashed border-primary bg-surface-soft text-xs font-semibold text-primary hover:bg-primary-tint/50"
                        >
                            <Plus className="size-5" />
                            <span>Tambah foto</span>
                        </button>
                    )}
                </div>
            )}

            {error && <p className="text-xs font-medium text-berat-text">{error}</p>}
        </div>
    );
}

