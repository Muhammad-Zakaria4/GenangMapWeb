import Navbar from '@/Components/Public/Navbar';
import Footer from '@/Components/Public/Footer';

export default function PublicLayout({
    activeNav = null,
    hideFooter = false,
    overlayNav = false,
    children,
}) {
    return (
        <div className="flex min-h-screen flex-col bg-bg-page font-sans text-text-public antialiased">
            <Navbar active={activeNav} overlay={overlayNav} />
            <main className="flex-1">{children}</main>
            {!hideFooter && <Footer />}
        </div>
    );
}

