import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { createPortal } from 'react-dom';
import { Lock, Menu, X } from 'lucide-react';
import BrandLogo from '@/Components/Public/BrandLogo';
import useBodyScrollLock from '@/hooks/useBodyScrollLock';

const NAV_ITEMS = [
    { key: 'beranda', label: 'Beranda', href: '/' },
    { key: 'peta', label: 'Peta Genangan', href: '/peta' },
    { key: 'daftar', label: 'Daftar Genangan', href: '/daftar-genangan' },
    { key: 'laporkan', label: 'Laporkan Banjir', href: '/laporkan' },
    { key: 'edukasi', label: 'Edukasi', href: '/edukasi' },
    { key: 'aplikasi', label: 'Aplikasi', href: '/aplikasi' },
];

export default function Navbar({ active = null, overlay = false }) {
    const [open, setOpen] = useState(false);
    useBodyScrollLock(open);

    useEffect(() => {
        if (!open) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open]);

    useEffect(() => {
        const desktopQuery = window.matchMedia('(min-width: 1280px)');
        const closeOnDesktop = (event) => {
            if (event.matches) setOpen(false);
        };
        desktopQuery.addEventListener('change', closeOnDesktop);
        return () => desktopQuery.removeEventListener('change', closeOnDesktop);
    }, []);

    const headerPosition = overlay
        ? 'fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 lg:px-8 pointer-events-none'
        : 'sticky top-0 z-50 px-3 pt-3 pb-1 sm:px-6 lg:px-8 pointer-events-none';

    return (
        <header className={headerPosition}>
            <div className="pointer-events-auto mx-auto flex h-[68px] max-w-[1440px] items-center justify-between rounded-[20px] border border-border/80 bg-surface/95 px-4 shadow-popup backdrop-blur-md sm:px-6 lg:px-7">
                <BrandLogo size="sm" />

                <nav className="hidden items-center gap-1 xl:flex" aria-label="Navigasi utama">
                    {NAV_ITEMS.map((item) => {
                        const isActive = active === item.key;
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={`rounded-pill px-4 py-2 text-[14.5px] transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${
                                    isActive
                                        ? 'bg-primary font-semibold text-white hover:bg-primary-hover'
                                        : 'font-medium text-text-muted hover:bg-surface-soft hover:text-primary'
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-2">
                    <Link
                        href="/login"
                        className="hidden h-10 items-center gap-2 rounded-control border-[1.5px] border-primary bg-surface px-4 text-sm font-semibold text-primary transition-[transform,background-color,border-color,color] duration-150 ease-out hover:border-primary-hover hover:bg-primary-tint hover:text-primary-hover active:scale-[0.97] sm:inline-flex"
                    >
                        <Lock className="size-4" />
                        <span>Login</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setOpen((prev) => !prev)}
                        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-text-public transition-[transform,background-color] duration-150 ease-out hover:bg-surface-soft active:scale-[0.97] xl:hidden"
                        aria-label={open ? 'Tutup menu' : 'Buka menu'}
                        aria-expanded={open}
                        aria-controls="public-mobile-navigation"
                    >
                        {open ? <X className="size-5" /> : <Menu className="size-5" />}
                    </button>
                </div>
            </div>

            {open && typeof document !== 'undefined' && createPortal(
                <div className="fixed inset-0 z-[3000] xl:hidden" role="dialog" aria-modal="true" aria-label="Navigasi utama">
                    <button
                        type="button"
                        aria-label="Tutup menu"
                        className="absolute inset-0 cursor-default bg-text/40"
                        onClick={() => setOpen(false)}
                    />
                    <section
                        id="public-mobile-navigation"
                        className="gm-popover absolute inset-x-3 top-3 max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain rounded-[20px] border border-border/80 bg-surface px-4 py-4 shadow-popup sm:inset-x-6"
                    >
                        <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                            <BrandLogo size="sm" />
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Tutup menu"
                                className="inline-flex size-10 items-center justify-center rounded-control border border-border text-text-muted hover:bg-surface-soft"
                            >
                                <X className="size-5" />
                            </button>
                        </div>
                        <nav className="flex flex-col gap-1" aria-label="Navigasi mobile">
                            {NAV_ITEMS.map((item) => {
                                const isActive = active === item.key;
                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        onClick={() => setOpen(false)}
                                        className={`rounded-control px-4 py-3 text-sm transition-colors duration-150 ${
                                            isActive
                                                ? 'bg-primary font-semibold text-white'
                                                : 'font-medium text-text-muted hover:bg-surface-soft hover:text-text-public'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                            <Link
                                href="/login"
                                onClick={() => setOpen(false)}
                                className="mt-2 inline-flex h-10 items-center justify-center gap-2 rounded-control border-[1.5px] border-primary bg-surface px-4 text-sm font-semibold text-primary transition-colors duration-150 hover:border-primary-hover hover:bg-primary-tint hover:text-primary-hover"
                            >
                                <Lock className="size-4" />
                                <span>Login</span>
                            </Link>
                        </nav>
                    </section>
                </div>,
                document.body
            )}
        </header>
    );
}
