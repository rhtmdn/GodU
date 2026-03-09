export interface TradeEntry {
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

export interface JournalStats {
  totalTrades: number;
  winRate: number;
  avgPnl: number;
  avgRMultiple: number;
  totalPnl: number;
  bestTrade: number;
  worstTrade: number;
  profitFactor: number;
}

export interface JournalFilter {
  instrument?: string;
  direction?: 'long' | 'short';
  dateFrom?: Date;
  dateTo?: Date;
  tags?: string[];
}
