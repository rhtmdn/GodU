import type { Timeframe } from '@/types/market';

export const TIMEFRAME_MAP: Record<Timeframe, { binance: string; twelvedata: string; label: string; minutes: number }> = {
  '1m':  { binance: '1m',  twelvedata: '1min',  label: '1m',  minutes: 1 },
  '5m':  { binance: '5m',  twelvedata: '5min',  label: '5m',  minutes: 5 },
  '15m': { binance: '15m', twelvedata: '15min', label: '15m', minutes: 15 },
  '1h':  { binance: '1h',  twelvedata: '1h',    label: '1H',  minutes: 60 },
  '4h':  { binance: '4h',  twelvedata: '4h',    label: '4H',  minutes: 240 },
  '1d':  { binance: '1d',  twelvedata: '1day',  label: '1D',  minutes: 1440 },
};

export const CHART_COLORS = {
  upCandle: '#22c55e',
  downCandle: '#ef4444',
  volume: '#3b82f640',
  vwap: '#f59e0b',
  stdDev1: '#8b5cf640',
  stdDev2: '#8b5cf620',
  pdh: '#22c55e80',
  pdl: '#ef444480',
  weeklyHigh: '#3b82f680',
  weeklyLow: '#f9731680',
  monthlyHigh: '#a855f780',
  monthlyLow: '#ec489980',
  grid: '#1f2937',
  background: '#0a0a0a',
  text: '#d1d5db',
  crosshair: '#6b7280',
} as const;

export const SESSIONS = {
  asia:   { start: 0,  end: 9,  label: 'Asia',   color: '#3b82f615', textColor: '#3b82f6' },
  london: { start: 7,  end: 16, label: 'London', color: '#8b5cf615', textColor: '#8b5cf6' },
  ny:     { start: 13, end: 22, label: 'New York', color: '#f59e0b15', textColor: '#f59e0b' },
} as const;
