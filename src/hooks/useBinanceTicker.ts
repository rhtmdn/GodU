'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { TickerUpdate } from '@/types/market';
import { INSTRUMENTS } from '@/lib/utils/instruments';
import { useMarketStore } from '@/stores/marketStore';

export function useBinanceTickers() {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>(undefined);
  const reconnectAttemptsRef = useRef(0);
  const updateTicker = useMarketStore((s) => s.updateTicker);

  const connect = useCallback(() => {
    const cryptoInstruments = INSTRUMENTS.filter(i => i.source === 'binance' && i.binanceSymbol);
    if (cryptoInstruments.length === 0) return;

    const streams = cryptoInstruments.map(i => `${i.binanceSymbol}@ticker`).join('/');
    const url = `wss://stream.binance.com:9443/stream?streams=${streams}`;
    const ws = new WebSocket(url);

    ws.onopen = () => {
      setIsConnected(true);
      reconnectAttemptsRef.current = 0;
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        const data = msg.data;
        if (!data || !data.s) return;

        const instrument = cryptoInstruments.find(
          i => i.binanceSymbol?.toUpperCase() === data.s,
        );
        if (!instrument) return;

        const tick: TickerUpdate = {
          instrumentId: instrument.id,
          price: parseFloat(data.c),
          open: parseFloat(data.o),
          high: parseFloat(data.h),
          low: parseFloat(data.l),
          change: parseFloat(data.c) - parseFloat(data.o),
          changePercent: parseFloat(data.P),
          volume: parseFloat(data.v),
          timestamp: Date.now(),
        };
        updateTicker(instrument.id, tick);
      } catch {
        // Ignore
      }
    };

    ws.onerror = () => setIsConnected(false);
    ws.onclose = () => {
      setIsConnected(false);
      const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
      reconnectAttemptsRef.current++;
      reconnectTimeoutRef.current = setTimeout(connect, delay);
    };

    wsRef.current = ws;
  }, [updateTicker]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, [connect]);

  return { isConnected };
}
