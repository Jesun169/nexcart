import { useEffect, useRef, useState } from 'react';

export const CountUp = ({ end = 0, duration = 1400, prefix = '', suffix = '', decimals = 0 }) => {
    const ref = useRef(null);
    const [value, setValue] = useState(0);
    const started = useRef(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !started.current) {
                    started.current = true;
                    const start = performance.now();

                    const tick = (now) => {
                        const t = Math.min((now - start) / duration, 1);
                        // easeOutCubic
                        const eased = 1 - Math.pow(1 - t, 3);
                        setValue(end * eased);
                        if (t < 1) requestAnimationFrame(tick);
                        else setValue(end);
                    };
                    requestAnimationFrame(tick);
                }
            },
            { threshold: 0.4 }
        );

        io.observe(el);
        return () => io.disconnect();
    }, [end, duration]);

    const display = decimals > 0
        ? value.toFixed(decimals)
        : Math.round(value).toLocaleString();

    return <span ref={ref}>{prefix}{display}{suffix}</span>;
};