import type { OHLCVBar } from '@/types/market';

const BINANCE_WS_BASE = 'wss://stream.binance.com:9443/ws';
const BINANCE_REST_BASE = 'https://api.binance.com/api/v3';

export interface BinanceKline {
  t: number;  // open time
  o: string;  // open
  h: string;  // high
  l: string;  // low
  c: string;  // close
  v: string;  // volume
  x: boolean; // is closed
}

export function parseBinanceKline(k: BinanceKline): OHLCVBar {
  return {
    time: Math.floor(k.t / 1000),
    open: parseFloat(k.o),
    high: parseFloat(k.h),
    low: parseFloat(k.l),
    close: parseFloat(k.c),
    volume: parseFloat(k.v),
  };
}

export function createBinanceWsUrl(symbol: string, interval: string): string {
  return `${BINANCE_WS_BASE}/${symbol.toLowerCase()}@kline_${interval}`;
}

export async function fetchBinanceKlines(
  symbol: string,
  interval: string,
  limit: number = 500,
): Promise<OHLCVBar[]> {
  const url = `${BINANCE_REST_BASE}/klines?symbol=${symbol.toUpperCase()}&interval=${interval}&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Binance API error: ${res.status}`);
  const data = await res.json();

  return data.map((k: (string | number)[]) => ({
    time: Math.floor(Number(k[0]) / 1000),
    open: parseFloat(k[1] as string),
    high: parseFloat(k[2] as string),
    low: parseFloat(k[3] as string),
    close: parseFloat(k[4] as string),
    volume: parseFloat(k[5] as string),
  }));
}

export function createMultiStreamUrl(streams: string[]): string {
  return `wss://stream.binance.com:9443/stream?streams=${streams.join('/')}`;
}
