'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db, type TradeRecord } from '@/db';
import { v4 as uuidv4 } from 'uuid';
import type { JournalStats, JournalFilter } from '@/types/journal';

export function useTradeJournal(filter?: JournalFilter) {
  const trades = useLiveQuery(async () => {
    let query = db.trades.orderBy('entryTime').reverse();

    const results = await query.toArray();

    // Apply filters
    let filtered = results;
    if (filter?.instrument) {
      filtered = filtered.filter(t => t.instrument === filter.instrument);
    }
    if (filter?.direction) {
      filtered = filtered.filter(t => t.direction === filter.direction);
    }
    if (filter?.dateFrom) {
      filtered = filtered.filter(t => t.entryTime >= filter.dateFrom!);
    }
    if (filter?.dateTo) {
      filtered = filtered.filter(t => t.entryTime <= filter.dateTo!);
    }

    return filtered;
  }, [filter?.instrument, filter?.direction, filter?.dateFrom, filter?.dateTo]);

  const addTrade = async (trade: Omit<TradeRecord, 'id' | 'createdAt'>) => {
    const record: TradeRecord = {
      ...trade,
      id: uuidv4(),
      createdAt: new Date(),
    };
    await db.trades.add(record);
    return record;
  };

  const updateTrade = async (id: string, updates: Partial<TradeRecord>) => {
    await db.trades.update(id, updates);
  };

  const deleteTrade = async (id: string) => {
    await db.trades.delete(id);
  };

  const closeTrade = async (id: string, exitPrice: number, exitTime: Date) => {
    const trade = await db.trades.get(id);
    if (!trade) return;

    const pnl = trade.direction === 'long'
      ? (exitPrice - trade.entryPrice) * trade.positionSize
      : (trade.entryPrice - exitPrice) * trade.positionSize;

    const riskPerUnit = Math.abs(trade.entryPrice - trade.stopLoss);
    const rMultiple = riskPerUnit > 0 ? pnl / (riskPerUnit * trade.positionSize) : 0;

    await db.trades.update(id, { exitPrice, exitTime, pnl, rMultiple });
  };

  const stats: JournalStats = computeStats(trades || []);

  return { trades: trades || [], addTrade, updateTrade, deleteTrade, closeTrade, stats };
}

function computeStats(trades: TradeRecord[]): JournalStats {
  const closedTrades = trades.filter(t => t.pnl !== null);
  const wins = closedTrades.filter(t => (t.pnl || 0) > 0);
  const losses = closedTrades.filter(t => (t.pnl || 0) < 0);

  const totalPnl = closedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);
  const totalWins = wins.reduce((sum, t) => sum + (t.pnl || 0), 0);
  const totalLosses = Math.abs(losses.reduce((sum, t) => sum + (t.pnl || 0), 0));

  return {
    totalTrades: closedTrades.length,
    winRate: closedTrades.length > 0 ? (wins.length / closedTrades.length) * 100 : 0,
    avgPnl: closedTrades.length > 0 ? totalPnl / closedTrades.length : 0,
    avgRMultiple: closedTrades.length > 0
      ? closedTrades.reduce((sum, t) => sum + (t.rMultiple || 0), 0) / closedTrades.length
      : 0,
    totalPnl,
    bestTrade: closedTrades.length > 0 ? Math.max(...closedTrades.map(t => t.pnl || 0)) : 0,
    worstTrade: closedTrades.length > 0 ? Math.min(...closedTrades.map(t => t.pnl || 0)) : 0,
    profitFactor: totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? Infinity : 0,
  };
}
