'use client';

import { useEffect, useMemo, useCallback, useRef } from 'react';
import type { Instrument, OHLCVBar } from '@/types/market';
import { useMarketStore } from '@/stores/marketStore';
import { fetchBinanceKlines } from '@/services/binance';
import { fetchYahooHistory } from '@/services/yahoo';

/**
 * Fetches daily historical bars for an instrument.
 * Works on both dev server and static hosting.
 */
export function useHistoricalData(instrument: Instrument) {
    const setBars = useMarketStore((s) => s.setBars);
    const barsFromStore = useMarketStore((s) => s.bars[`${instrument.id}_1d`]);
    const bars = useMemo(() => barsFromStore || [], [barsFromStore]);
    const fetchedRef = useRef<string>('');

    const loadDailyBars = useCallback(async () => {
        // Skip if already fetched for this instrument
        if (fetchedRef.current === instrument.id) return;
        fetchedRef.current = instrument.id;

        try {
            let dailyBars: OHLCVBar[] = [];

            if (instrument.source === 'binance' && instrument.binanceSymbol) {
                // Fetch from Binance REST directly
                dailyBars = await fetchBinanceKlines(
                    instrument.binanceSymbol.toUpperCase(),
                    '1d',
                    90,
                );
            } else if (instrument.yahooSymbol) {
                // Fetch from Yahoo via service (has built-in mock fallback)
                dailyBars = await fetchYahooHistory(instrument.yahooSymbol, '1d', '3mo');
            }

            if (dailyBars.length > 0) {
                setBars(`${instrument.id}_1d`, dailyBars);
            }
        } catch (err) {
            console.error(`Failed to load daily bars for ${instrument.id}:`, err);
        }
    }, [instrument, setBars]);

    useEffect(() => {
        loadDailyBars();
    }, [loadDailyBars]);

    return { dailyBars: bars };
}
