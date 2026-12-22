import { useEffect } from 'react';

export default function useBodyScrollLock(locked) {
    useEffect(() => {
        if (!locked || typeof window === 'undefined') return undefined;

        const { body } = document;
        const scrollY = window.scrollY;
        const previousStyles = {
            position: body.style.position,
            top: body.style.top,
            left: body.style.left,
            right: body.style.right,
            width: body.style.width,
            overflow: body.style.overflow,
        };

        body.style.position = 'fixed';
        body.style.top = `-${scrollY}px`;
        body.style.left = '0';
        body.style.right = '0';
        body.style.width = '100%';
        body.style.overflow = 'hidden';

        return () => {
            Object.assign(body.style, previousStyles);
            window.scrollTo(0, scrollY);
        };
    }, [locked]);
}
