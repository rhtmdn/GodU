'use client';

import { useMemo } from 'react';
import type { OHLCVBar, KeyLevel } from '@/types/market';
import { computeKeyLevels } from '@/lib/indicators/levels';

/**
 * Computes key levels (PDH/PDL, weekly/monthly H/L, round numbers) from daily bars.
 */
export function useKeyLevels(dailyBars: OHLCVBar[], currentPrice: number | undefined) {
    const levels = useMemo(() => {
        if (dailyBars.length < 2 || !currentPrice) return [];
        return computeKeyLevels(dailyBars, currentPrice);
    }, [dailyBars, currentPrice]);

    return levels;
}
