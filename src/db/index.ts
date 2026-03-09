import Dexie, { type Table } from 'dexie';
import type { OHLCVBar } from '@/types/market';

export interface TradeRecord {
  id?: string;
  instrument: string;
  direction: 'long' | 'short';
  entryPrice: number;
  exitPrice: number | null;
  stopLoss: number;
  takeProfit: number;
  positionSize: number;
  pnl: number | null;
  rMultiple: number | null;
  notes: string;
  tags: string[];
  setup: string;
  entryTime: Date;
  exitTime: Date | null;
  createdAt: Date;
}

export interface SessionNote {
  id?: string;
  content: string;
  date: string; // YYYY-MM-DD
  updatedAt: Date;
}

export interface CachedCandles {
  id: string; // "XAUUSD_5m"
  instrument: string;
  timeframe: string;
  bars: OHLCVBar[];
  lastUpdated: Date;
}

class TradingDB extends Dexie {
  trades!: Table<TradeRecord>;
  notes!: Table<SessionNote>;
  candles!: Table<CachedCandles>;

  constructor() {
    super('TradingDashboard');
    this.version(1).stores({
      trades: '++id, instrument, direction, entryTime, [instrument+entryTime]',
      notes: '++id, &date',
      candles: 'id, instrument, timeframe, lastUpdated',
    });
  }
}

export const db = new TradingDB();
