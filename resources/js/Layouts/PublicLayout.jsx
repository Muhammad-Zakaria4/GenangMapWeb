import Navbar from '@/Components/Public/Navbar';
import Footer from '@/Components/Public/Footer';

export default function PublicLayout({
    activeNav = null,
    hideFooter = false,
    overlayNav = false,
    children,
}) {
    return (
        <div className="flex min-h-dvh min-w-0 flex-col bg-bg-page font-sans text-text-public antialiased">
            <Navbar active={activeNav} overlay={overlayNav} />
            <main className="min-w-0 flex-1">{children}</main>
            {!hideFooter && <Footer />}
        </div>
    );
}
