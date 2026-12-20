import './bootstrap';
import Alpine from 'alpinejs';
import L from 'leaflet';
import { createIcons, icons } from 'lucide';

window.Alpine = Alpine;
window.L = L;
window.lucide = { createIcons, icons };
window.refreshLucideIcons = () => createIcons({ icons });

document.addEventListener('DOMContentLoaded', () => {
    window.refreshLucideIcons();
});

Alpine.start();
