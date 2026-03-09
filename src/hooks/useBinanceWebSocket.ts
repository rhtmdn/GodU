'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import type { OHLCVBar } from '@/types/market';
import { createBinanceWsUrl, parseBinanceKline, type BinanceKline } from '@/services/binance';

interface UseBinanceWebSocketOptions {
  symbol: string;
  interval: string;
  onBar: (bar: OHLCVBar, isClosed: boolean) => void;
  enabled?: boolean;
}

export function useBinanceWebSocket({ symbol, interval, onBar, enabled = true }: UseBinanceWebSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>(undefined);
  const reconnectAttemptsRef = useRef(0);
  const [isConnected, setIsConnected] = useState(false);

  const connect = useCallback(() => {
    if (!enabled || !symbol) return;

    const url = createBinanceWsUrl(symbol, interval);
    const ws = new WebSocket(url);

    ws.onopen = () => {
      setIsConnected(true);
      reconnectAttemptsRef.current = 0;
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const k: BinanceKline = data.k;
        if (!k) return;
        const bar = parseBinanceKline(k);
        onBar(bar, k.x);
      } catch {
        // Ignore parse errors
      }
    };

    ws.onerror = () => {
      setIsConnected(false);
    };

    ws.onclose = () => {
      setIsConnected(false);
      // Reconnect with exponential backoff
      const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
      reconnectAttemptsRef.current++;
      reconnectTimeoutRef.current = setTimeout(connect, delay);
    };

    wsRef.current = ws;
  }, [symbol, interval, onBar, enabled]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null; // Prevent reconnect on intentional close
        wsRef.current.close();
      }
    };
  }, [connect]);

  return { isConnected };
}
