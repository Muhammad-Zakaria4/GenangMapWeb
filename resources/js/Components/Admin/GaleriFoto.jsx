import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

export default function GaleriFoto({ photos = [], showCounter = false, className = '' }) {
    const [activeIndex, setActiveIndex] = useState(0);
    const activePhoto = photos[activeIndex] ?? null;

    if (photos.length === 0) {
        return (
            <div
                className={`flex h-52 w-full flex-col items-center justify-center gap-2 rounded-card bg-surface-soft text-text-placeholder ${className}`}
            >
                <ImageIcon className="size-8" />
                <span className="text-xs">Belum ada foto dokumentasi</span>
            </div>
        );
    }

    return (
        <div className={`flex flex-col gap-3 ${className}`}>
            <div className="relative overflow-hidden rounded-card border border-border bg-surface-soft">
                <img
                    src={activePhoto.url}
                    alt={activePhoto.caption ?? 'Foto dokumentasi'}
                    className="h-56 w-full object-cover"
                />
                {showCounter && (
                    <span className="absolute bottom-3 right-3 rounded-pill bg-text/75 px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
                        {activeIndex + 1} / {photos.length}
                    </span>
                )}
            </div>

            {photos.length > 1 && (
                <div className="flex flex-wrap gap-2">
                    {photos.map((photo, idx) => (
                        <button
                            key={photo.id ?? idx}
                            type="button"
                            onClick={() => setActiveIndex(idx)}
                            className={`size-16 cursor-pointer overflow-hidden rounded-control border-2 transition-[border-color,opacity,transform] duration-150 ease-out active:scale-[0.97] ${
                                idx === activeIndex
                                    ? 'border-primary'
                                    : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                        >
                            <img
                                src={photo.url}
                                alt={photo.caption ?? `Thumbnail ${idx + 1}`}
                                className="size-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

