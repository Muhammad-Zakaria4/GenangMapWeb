import { Link } from '@inertiajs/react';

export default function BrandLogo({ size = 'sm', className = '' }) {
    const isMedium = size === 'md';

    return (
        <Link href="/" className={`flex items-center gap-2.5 ${className}`}>
            <div
                className={`flex shrink-0 items-center justify-center rounded-control bg-primary ${
                    isMedium ? 'size-11' : 'size-[42px]'
                }`}
            >
                <img
                    src="/images/logo-genangmap.png"
                    alt="Logo GenangMap"
                    className={`object-contain ${isMedium ? 'h-8 w-[29px]' : 'h-[30px] w-[27px]'}`}
                />
            </div>
            <div className="flex flex-col leading-tight">
                <span
                    className={`font-bold tracking-tight text-text-public ${
                        isMedium ? 'text-xl' : 'text-[19px]'
                    }`}
                >
                    GenangMap
                </span>
                <span
                    className={`font-medium text-text-muted ${
                        isMedium ? 'text-[11.5px]' : 'text-[11px]'
                    }`}
                >
                    Banua Monitoring
                </span>
            </div>
        </Link>
    );
}

