'use client';

import { useState } from 'react';
import { useTradeJournal } from '@/hooks/useTradeJournal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { INSTRUMENTS } from '@/lib/utils/instruments';
import { formatPrice, formatPnl, formatDateTime } from '@/lib/utils/formatters';
import { Plus, TrendingUp, TrendingDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TradeRecord } from '@/db';

export function TradeJournal() {
  const { trades, addTrade, closeTrade, deleteTrade, stats } = useTradeJournal();
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="h-full flex flex-col">
      {/* Stats bar */}
      <div className="flex items-center gap-3 px-3 py-1.5 border-b border-border text-[10px] font-mono text-muted-foreground">
        <span>Trades: {stats.totalTrades}</span>
        <span>WR: {stats.winRate.toFixed(0)}%</span>
        <span className={stats.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}>
          P&L: {formatPnl(stats.totalPnl)}
        </span>
        <span>PF: {stats.profitFactor === Infinity ? '∞' : stats.profitFactor.toFixed(2)}</span>
        <span>Avg R: {stats.avgRMultiple.toFixed(2)}</span>
        <div className="ml-auto">
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogTrigger className="inline-flex items-center justify-center h-5 w-5 p-0 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
              <Plus className="h-3 w-3" />
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-sm">New Trade</DialogTitle>
              </DialogHeader>
              <TradeForm
                onSubmit={async (trade) => {
                  await addTrade(trade);
                  setShowForm(false);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Trade list */}
      <div className="flex-1 overflow-auto">
        {trades.length === 0 ? (
          <div className="text-center text-xs text-muted-foreground py-8">
            No trades logged yet
          </div>
        ) : (
          <div className="divide-y divide-border/30">
            {trades.map((trade) => (
              <TradeRow
                key={trade.id}
                trade={trade}
                onClose={(exitPrice) => closeTrade(trade.id!, exitPrice, new Date())}
                onDelete={() => deleteTrade(trade.id!)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TradeRow({
  trade,
  onClose,
  onDelete,
}: {
  trade: TradeRecord;
  onClose: (exitPrice: number) => void;
  onDelete: () => void;
}) {
  const [showClose, setShowClose] = useState(false);
  const [exitPrice, setExitPrice] = useState('');
  const isOpen = trade.exitPrice === null;
  const isWin = (trade.pnl || 0) > 0;

  return (
    <div className="px-3 py-1.5 text-xs font-mono group">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {trade.direction === 'long' ? (
            <TrendingUp className="w-3 h-3 text-green-500" />
          ) : (
            <TrendingDown className="w-3 h-3 text-red-500" />
          )}
          <span className="font-semibold">{trade.instrument}</span>
          <Badge variant="secondary" className="text-[9px] px-1 py-0">
            {trade.direction.toUpperCase()}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          {isOpen ? (
            <>
              <Badge variant="outline" className="text-[9px] px-1 py-0 text-yellow-500 border-yellow-500/30">
                OPEN
              </Badge>
              {showClose ? (
                <div className="flex items-center gap-1">
                  <Input
                    value={exitPrice}
                    onChange={(e) => setExitPrice(e.target.value)}
                    className="h-5 w-20 text-[10px]"
                    placeholder="Exit price"
                    type="number"
                  />
                  <Button size="sm" className="h-5 text-[9px] px-1" onClick={() => {
                    if (exitPrice) onClose(parseFloat(exitPrice));
                    setShowClose(false);
                  }}>
                    Close
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-5 text-[9px] px-1 opacity-0 group-hover:opacity-100"
                  onClick={() => setShowClose(true)}
                >
                  Close
                </Button>
              )}
            </>
          ) : (
            <span className={cn('tabular-nums', isWin ? 'text-green-500' : 'text-red-500')}>
              {formatPnl(trade.pnl || 0)}
              {trade.rMultiple !== null && (
                <span className="text-muted-foreground ml-1">({trade.rMultiple.toFixed(1)}R)</span>
              )}
            </span>
          )}
          <button
            onClick={onDelete}
            className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>
      <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-0.5">
        <span>Entry: {formatPrice(trade.entryPrice)}</span>
        <span>SL: {formatPrice(trade.stopLoss)}</span>
        <span>TP: {formatPrice(trade.takeProfit)}</span>
        {trade.exitPrice && <span>Exit: {formatPrice(trade.exitPrice)}</span>}
        <span>{formatDateTime(trade.entryTime)}</span>
      </div>
      {trade.notes && (
        <div className="text-[10px] text-muted-foreground/70 mt-0.5 truncate">{trade.notes}</div>
      )}
    </div>
  );
}

function TradeForm({ onSubmit }: { onSubmit: (trade: Omit<TradeRecord, 'id' | 'createdAt'>) => void }) {
  const [instrument, setInstrument] = useState('XAUUSD');
  const [direction, setDirection] = useState<'long' | 'short'>('long');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [positionSize, setPositionSize] = useState('1');
  const [notes, setNotes] = useState('');
  const [setup, setSetup] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryPrice || !stopLoss || !takeProfit) return;

    onSubmit({
      instrument,
      direction,
      entryPrice: parseFloat(entryPrice),
      exitPrice: null,
      stopLoss: parseFloat(stopLoss),
      takeProfit: parseFloat(takeProfit),
      positionSize: parseFloat(positionSize),
      pnl: null,
      rMultiple: null,
      notes,
      tags: [],
      setup,
      entryTime: new Date(),
      exitTime: null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-muted-foreground block mb-1">Instrument</label>
          <Select value={instrument} onValueChange={(v) => v && setInstrument(v)}>
            <SelectTrigger className="h-7 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {INSTRUMENTS.map((i) => (
                <SelectItem key={i.id} value={i.id} className="text-xs">{i.id}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-muted-foreground block mb-1">Direction</label>
          <Select value={direction} onValueChange={(v) => v && setDirection(v as 'long' | 'short')}>
            <SelectTrigger className="h-7 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="long" className="text-xs">Long</SelectItem>
              <SelectItem value="short" className="text-xs">Short</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-muted-foreground block mb-1">Entry</label>
          <Input value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} className="h-7 text-xs" type="number" required />
        </div>
        <div>
          <label className="text-muted-foreground block mb-1">Stop Loss</label>
          <Input value={stopLoss} onChange={(e) => setStopLoss(e.target.value)} className="h-7 text-xs" type="number" required />
        </div>
        <div>
          <label className="text-muted-foreground block mb-1">Take Profit</label>
          <Input value={takeProfit} onChange={(e) => setTakeProfit(e.target.value)} className="h-7 text-xs" type="number" required />
        </div>
      </div>

      <div>
        <label className="text-muted-foreground block mb-1">Position Size</label>
        <Input value={positionSize} onChange={(e) => setPositionSize(e.target.value)} className="h-7 text-xs" type="number" />
      </div>

      <div>
        <label className="text-muted-foreground block mb-1">Setup</label>
        <Input value={setup} onChange={(e) => setSetup(e.target.value)} className="h-7 text-xs" placeholder="e.g., VWAP bounce, liquidity sweep" />
      </div>

      <div>
        <label className="text-muted-foreground block mb-1">Notes</label>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="text-xs min-h-[60px]" placeholder="Trade rationale..." />
      </div>

      <Button type="submit" size="sm" className="w-full h-7 text-xs">
        Log Trade
      </Button>
    </form>
  );
}
