'use client';

import { useMemo } from 'react';
import type { OHLCVBar, VWAPPoint } from '@/types/market';
import { computeVWAP } from '@/lib/indicators/vwap';

/**
 * Computes VWAP from OHLCV bars. Automatically resets at session/day boundary.
 */
export function useVWAP(bars: OHLCVBar[]): VWAPPoint[] {
    return useMemo(() => computeVWAP(bars), [bars]);
}
