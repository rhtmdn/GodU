export interface OHLCVBar {
  time: number; // Unix timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type DataSource = 'binance' | 'twelvedata' | 'finnhub' | 'yahoo';
export type InstrumentType = 'crypto' | 'metal' | 'index' | 'commodity';
export type Timeframe = '1m' | '5m' | '15m' | '1h' | '4h' | '1d';

export interface Instrument {
  id: string;
  symbol: string;
  displayName: string;
  source: DataSource;
  type: InstrumentType;
  decimals: number;
  binanceSymbol?: string;
  twelveDataSymbol?: string;
  yahooSymbol?: string;
}

export interface TickerUpdate {
  instrumentId: string;
  price: number;
  open: number;
  high: number;
  low: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: number;
}

export interface VWAPPoint {
  time: number;
  value: number;
}

export interface VolumeBucket {
  priceLevel: number;
  volume: number;
  priceLow: number;
  priceHigh: number;
}

export interface StdDevBands {
  upper2: VWAPPoint[];
  upper1: VWAPPoint[];
  lower1: VWAPPoint[];
  lower2: VWAPPoint[];
}

export interface KeyLevel {
  label: string;
  price: number;
  type: 'pdh' | 'pdl' | 'weekly_high' | 'weekly_low' | 'monthly_high' | 'monthly_low' | 'round';
  color: string;
}

export interface SessionInfo {
  id: string;
  label: string;
  start: number; // UTC hour
  end: number;   // UTC hour
  color: string;
  active: boolean;
}

export interface EconomicEvent {
  id: string;
  time: string;
  country: string;
  event: string;
  impact: 'high' | 'medium' | 'low';
  actual?: string;
  estimate?: string;
  previous?: string;
}
