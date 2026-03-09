'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ResponsiveLayouts, Layout } from 'react-grid-layout';

const STORAGE_KEY = 'dashboard-layouts';

/**
 * Hook for persisting react-grid-layout layouts to localStorage.
 */
export function useLayoutPersistence(defaultLayouts: ResponsiveLayouts) {
    const [layouts, setLayouts] = useState<ResponsiveLayouts>(defaultLayouts);
    const [loaded, setLoaded] = useState(false);

    // Load saved layouts on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                setLayouts(parsed);
            }
        } catch {
            // Use defaults
        }
        setLoaded(true);
    }, []);

    const onLayoutChange = useCallback((_layout: Layout, allLayouts: ResponsiveLayouts) => {
        setLayouts(allLayouts);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(allLayouts));
        } catch {
            // Ignore storage errors
        }
    }, []);

    const resetLayouts = useCallback(() => {
        setLayouts(defaultLayouts);
        localStorage.removeItem(STORAGE_KEY);
    }, [defaultLayouts]);

    return { layouts, onLayoutChange, resetLayouts, loaded };
}
