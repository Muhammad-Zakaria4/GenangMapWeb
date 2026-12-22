import './bootstrap';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import L from 'leaflet';

window.L = L;

createInertiaApp({
    title: (title) => (title ? `${title} - GenangMap` : 'GenangMap - Banua Monitoring'),
    // Muat tiap halaman sesuai kebutuhan agar error pada satu halaman
    // (mis. Peta Genangan) tidak menjatuhkan halaman lain termasuk /login.
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx');
        return pages[`./Pages/${name}.jsx`]?.();
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});

