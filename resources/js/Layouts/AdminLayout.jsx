import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { createPortal } from 'react-dom';
import {
    BarChart3,
    Bell,
    ChevronDown,
    FileCheck2,
    LayoutDashboard,
    LogOut,
    MapPinned,
    Menu,
    Search,
    Settings,
    User,
    Wrench,
    X,
} from 'lucide-react';
import BrandLogo from '@/Components/Public/BrandLogo';
import useBodyScrollLock from '@/hooks/useBodyScrollLock';

const ADMIN_MENUS = [
    { key: 'dashboard', label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { key: 'peta', label: 'Peta Genangan', href: '/admin/peta', icon: MapPinned },
    { key: 'verifikasi', label: 'Verifikasi Laporan', href: '/admin/verifikasi', icon: FileCheck2 },
    { key: 'tindak-lanjut', label: 'Tindak Lanjut', href: '/admin/tindak-lanjut', icon: Wrench },
    { key: 'statistik', label: 'Statistik', href: '/admin/statistik', icon: BarChart3 },
    { key: 'pengaturan', label: 'Pengaturan', href: '/admin/pengaturan', icon: Settings },
];

export default function AdminLayout({
    activeMenu = 'dashboard',
    showSearch = true,
    searchPlaceholder = 'Cari laporan, lokasi, atau ID...',
    children,
}) {
    const { admin } = usePage().props;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    useBodyScrollLock(sidebarOpen);

    useEffect(() => {
        if (!sidebarOpen) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') setSidebarOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [sidebarOpen]);

    useEffect(() => {
        const desktopQuery = window.matchMedia('(min-width: 1024px)');
        const closeOnDesktop = (event) => {
            if (event.matches) setSidebarOpen(false);
        };
        desktopQuery.addEventListener('change', closeOnDesktop);
        return () => desktopQuery.removeEventListener('change', closeOnDesktop);
    }, []);

    const handleLogout = () => {
        router.post('/logout');
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        router.get('/admin/verifikasi', trimmed ? { q: trimmed } : {});
    };

    const pendingCount = admin?.pendingCount ?? 0;

    const sidebarContent = (
        <div className="flex min-h-full flex-col justify-between bg-surface">
            <div className="flex flex-col gap-6 px-4 py-6">
                <div className="px-2">
                    <BrandLogo size="sm" />
                </div>

                <nav className="flex flex-col gap-1.5" aria-label="Navigasi admin">
                    {ADMIN_MENUS.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeMenu === item.key;

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={`group flex items-center gap-3 rounded-control px-3.5 py-2.5 text-sm font-semibold transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.98] ${
                                    isActive
                                        ? 'bg-primary text-white shadow-[0_4px_14px_rgba(0,70,255,0.22)] hover:bg-primary-hover'
                                        : 'text-text-muted hover:bg-primary-tint/60 hover:text-primary'
                                }`}
                            >
                                <Icon
                                    className={`size-5 shrink-0 transition-colors duration-150 ${
                                        isActive
                                            ? 'text-white'
                                            : 'text-text-muted group-hover:text-primary'
                                    }`}
                                />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="flex flex-col gap-2 border-t border-border p-4">
                <div className="flex items-center justify-between rounded-control bg-surface-soft px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-soft">
                            <img
                                src="/images/Lambang Banjarmasin Kayuh Baimbai.png"
                                alt="Lambang Kota Banjarmasin"
                                className="size-full object-contain p-0.5"
                            />
                        </div>
                        <div className="min-w-0 leading-tight">
                            <p className="truncate text-xs font-bold text-text">Dinas PUPR</p>
                            <p className="truncate text-[11px] text-text-muted">Kota Banjarmasin</p>
                        </div>
                    </div>
                    <ChevronDown className="size-3.5 shrink-0 text-text-muted" />
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-control px-3 py-2.5 text-sm font-semibold text-berat-text transition-[transform,background-color] duration-150 ease-out hover:bg-berat-tint active:scale-[0.98]"
                >
                    <LogOut className="size-5 shrink-0" />
                    <span>Keluar</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-dvh w-full min-w-0 bg-bg-page font-sans text-text antialiased">
            {/* Sidebar Desktop */}
            <aside className="hidden w-[260px] shrink-0 border-r border-border bg-surface lg:block">
                <div className="sticky top-0 h-dvh overflow-y-auto overscroll-contain">{sidebarContent}</div>
            </aside>

            {/* Drawer Sidebar Mobile */}
            {sidebarOpen && typeof document !== 'undefined' && createPortal(
                <div className="fixed inset-0 z-[3000] flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu admin">
                    <button
                        type="button"
                        aria-label="Tutup menu"
                        className="absolute inset-0 cursor-default bg-text/45"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <aside id="admin-mobile-navigation" className="relative z-10 flex h-dvh max-h-[100dvh] w-[min(260px,86vw)] flex-col overflow-y-auto overscroll-contain border-r border-border bg-surface shadow-popup">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(false)}
                            aria-label="Tutup menu"
                            className="absolute right-3 top-5 z-20 rounded-control bg-surface p-1.5 text-text-muted hover:bg-surface-soft"
                        >
                            <X className="size-5" />
                        </button>
                        {sidebarContent}
                    </aside>
                </div>,
                document.body
            )}

            {/* Kolom kanan: Topbar + Konten */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between gap-2 border-b border-border bg-surface px-3 sm:gap-4 sm:px-6 lg:px-8">
                    <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Buka menu"
                            aria-expanded={sidebarOpen}
                            aria-controls="admin-mobile-navigation"
                            className="inline-flex size-10 shrink-0 items-center justify-center rounded-control border border-border text-text lg:hidden"
                        >
                            <Menu className="size-5" />
                        </button>

                        {showSearch && (
                            <form onSubmit={handleSearchSubmit} className="min-w-0 w-full max-w-md">
                                <div className="flex h-10 items-center rounded-pill bg-surface-soft px-3.5">
                                    <Search className="mr-2.5 size-4 shrink-0 text-text-muted" />
                                    <input
                                        type="search"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder={searchPlaceholder}
                                        className="w-full bg-transparent text-sm text-text placeholder:text-text-placeholder focus:outline-none"
                                    />
                                </div>
                            </form>
                        )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3.5">
                        <div className="relative flex size-9 items-center justify-center rounded-control border border-border bg-surface text-text-muted transition-colors duration-150 hover:border-primary/30 hover:text-primary">
                            <Bell className="size-[18px]" />
                            {pendingCount > 0 && (
                                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white ring-2 ring-surface">
                                    {pendingCount}
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-control border border-border bg-surface-soft text-text">
                                <User className="size-[18px]" />
                            </div>
                            <div className="hidden leading-tight sm:block">
                                <p className="text-sm font-bold text-text">Admin Dinas PUPR</p>
                                <p className="text-xs font-medium text-text-muted">Admin</p>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="min-w-0 flex-1 p-3 sm:p-6 lg:p-8">{children}</main>
            </div>
        </div>
    );
}
