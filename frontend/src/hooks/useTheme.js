import { useEffect, useState } from 'react';

const STORAGE_KEY = 'nexcart_theme';

const getSystemTheme = () => {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const getStoredTheme = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEY);
};

const applyTheme = (theme) => {
    const root = document.documentElement;
    if (theme === 'dark') {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }
};

export const useTheme = () => {
    // 'light' | 'dark' | 'system'
    const [mode, setMode] = useState(() => getStoredTheme() || 'system');
    const [resolvedTheme, setResolvedTheme] = useState(() =>
        mode === 'system' ? getSystemTheme() : mode
    );

    // Apply on mount and whenever mode changes
    useEffect(() => {
        const systemTheme = getSystemTheme();
        const newResolved = mode === 'system' ? systemTheme : mode;
        setResolvedTheme(newResolved);
        applyTheme(newResolved);

        if (mode === 'system') {
            localStorage.removeItem(STORAGE_KEY);
        } else {
            localStorage.setItem(STORAGE_KEY, mode);
        }
    }, [mode]);

    // Listen for OS theme changes (only relevant when mode === 'system')
    useEffect(() => {
        if (mode !== 'system') return;

        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = (e) => {
            const newResolved = e.matches ? 'dark' : 'light';
            setResolvedTheme(newResolved);
            applyTheme(newResolved);
        };
        mq.addEventListener('change', handler);
        return () => mq.removeEventListener('change', handler);
    }, [mode]);

    const setTheme = (newMode) => setMode(newMode); // 'light' | 'dark' | 'system'
    const toggleTheme = () => {
        setMode((prev) => {
            const resolved = prev === 'system' ? getSystemTheme() : prev;
            return resolved === 'dark' ? 'light' : 'dark';
        });
    };

    return { mode, resolvedTheme, setTheme, toggleTheme };
};