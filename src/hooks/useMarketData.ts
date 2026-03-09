'use client';

import { useEffect, useCallback, useRef, useMemo } from 'react';
import type { Instrument, Timeframe, OHLCVBar } from '@/types/market';
import { useMarketStore, useBarsKey } from '@/stores/marketStore';
import { useBinanceWebSocket } from './useBinanceWebSocket';
import { fetchHistoricalBars } from '@/services/dataAdapter';
import { TIMEFRAME_MAP } from '@/lib/constants';

export function useMarketData(instrument: Instrument, timeframe: Timeframe) {
  const key = useBarsKey(instrument.id, timeframe);
  const setBars = useMarketStore((s) => s.setBars);
  const appendBar = useMarketStore((s) => s.appendBar);
  const updateLastBar = useMarketStore((s) => s.updateLastBar);
  const updateTicker = useMarketStore((s) => s.updateTicker);
  const barsFromStore = useMarketStore((s) => s.bars[key]);
  const bars = useMemo(() => barsFromStore || [], [barsFromStore]);
  const initialLoadDone = useRef(false);
  const tf = TIMEFRAME_MAP[timeframe];
  const pollIntervalRef = useRef<NodeJS.Timeout>(undefined);

  // Binance WebSocket for crypto
  const isBinance = instrument.source === 'binance';

  const onBar = useCallback(
    (bar: OHLCVBar, isClosed: boolean) => {
      if (!initialLoadDone.current) return;
      const currentBars = useMarketStore.getState().bars[key] || [];
      if (currentBars.length === 0) return;

      const lastBar = currentBars[currentBars.length - 1];
      if (bar.time === lastBar.time) {
        updateLastBar(key, bar);
      } else if (bar.time > lastBar.time) {
        appendBar(key, bar);
      }

      // Update ticker
      updateTicker(instrument.id, {
        instrumentId: instrument.id,
        price: bar.close,
        open: bar.open,
        high: bar.high,
        low: bar.low,
        change: bar.close - bar.open,
        changePercent: ((bar.close - bar.open) / bar.open) * 100,
        volume: bar.volume,
        timestamp: Date.now(),
      });
    },
    [key, instrument.id, appendBar, updateLastBar, updateTicker],
  );

  useBinanceWebSocket({
    symbol: instrument.binanceSymbol || '',
    interval: tf.binance,
    onBar,
    enabled: isBinance,
  });

  // Load initial data (works for both Binance and non-Binance)
  const loadData = useCallback(async () => {
    try {
      const data = await fetchHistoricalBars(instrument, timeframe, 500);
      setBars(key, data);
      initialLoadDone.current = true;

      // Update ticker from latest bar
      const latest = data[data.length - 1];
      if (latest) {
        updateTicker(instrument.id, {
          instrumentId: instrument.id,
          price: latest.close,
          open: latest.open,
          high: latest.high,
          low: latest.low,
          change: latest.close - latest.open,
          changePercent: ((latest.close - latest.open) / latest.open) * 100,
          volume: latest.volume,
          timestamp: Date.now(),
        });
      }
    } catch (err) {
      console.error(`Failed to load data for ${instrument.id}:`, err);
    }
  }, [instrument, timeframe, key, setBars, updateTicker]);

  useEffect(() => {
    initialLoadDone.current = false;
    loadData();

    // For non-Binance instruments, poll every 60s
    if (!isBinance) {
      pollIntervalRef.current = setInterval(loadData, 60000);
    }

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [loadData, isBinance]);

  return { bars };
}
