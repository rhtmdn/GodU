'use client';

import { useEffect, useCallback, useRef } from 'react';
import { INSTRUMENTS } from '@/lib/utils/instruments';
import { useMarketStore } from '@/stores/marketStore';
import { fetchTwelveDataQuote } from '@/services/twelvedata';
import type { TickerUpdate } from '@/types/market';

/**
 * Polls Twelve Data quotes for non-crypto instruments to keep watchlist prices live.
 * Works on both server-rendered and static-exported deployments.
 */
export function useTwelveDataTickers() {
    const updateTicker = useMarketStore((s) => s.updateTicker);
    const intervalRef = useRef<NodeJS.Timeout>(undefined);

    const twelveDataInstruments = INSTRUMENTS.filter(
        i => i.source === 'twelvedata' && i.twelveDataSymbol,
    );

    const poll = useCallback(async () => {
        for (const inst of twelveDataInstruments) {
            if (!inst.twelveDataSymbol) continue;
            try {
                const data = await fetchTwelveDataQuote(inst.twelveDataSymbol);
                if (data && data.price) {
                    const tick: TickerUpdate = {
                        instrumentId: inst.id,
                        price: data.price,
                        open: data.open,
                        high: data.high,
                        low: data.low,
                        change: data.change || 0,
                        changePercent: data.percent_change || 0,
                        volume: data.volume || 0,
                        timestamp: Date.now(),
                    };
                    updateTicker(inst.id, tick);
                }
            } catch {
                // Ignore individual instrument errors
            }
        }
    }, [updateTicker]);

    useEffect(() => {
        // Initial fetch
        poll();

        // Poll every 30s
        intervalRef.current = setInterval(poll, 30000);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [poll]);
}
