import { useEffect } from 'react';

export const useReveal = () => {
    useEffect(() => {
        let observer;
        let mo;

        const init = () => {
            observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('revealed');
                            observer.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
            );

            const scanAndObserve = () => {
                const els = document.querySelectorAll(
                    '[data-reveal]:not(.revealed), [data-reveal-stagger]:not(.revealed)'
                );
                els.forEach((el) => observer.observe(el));
            };

            // Initial scan
            scanAndObserve();

            // Watch for new elements (page changes, product loads, etc.)
            mo = new MutationObserver(() => {
                scanAndObserve();
            });
            mo.observe(document.body, { childList: true, subtree: true });

            // Only enable the hidden state AFTER the observer is set up.
            // This guarantees content is visible if JS fails.
            document.documentElement.classList.add('reveal-ready');
        };

        // Wait one frame so React finishes its first paint.
        const rafId = requestAnimationFrame(init);

        return () => {
            cancelAnimationFrame(rafId);
            observer?.disconnect();
            mo?.disconnect();
            document.documentElement.classList.remove('reveal-ready');
        };
    }, []);
};