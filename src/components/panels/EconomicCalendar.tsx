'use client';

import { useState, useEffect } from 'react';
import type { EconomicEvent } from '@/types/market';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { fetchEconomicCalendar } from '@/services/finnhub';

export function EconomicCalendar() {
  const [events, setEvents] = useState<EconomicEvent[]>([]);

  useEffect(() => {
    fetchEconomicCalendar().then(setEvents).catch(() => { });
    const interval = setInterval(() => {
      fetchEconomicCalendar().then(setEvents).catch(() => { });
    }, 300000); // 5 min
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-2 overflow-auto h-full">
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="text-muted-foreground border-b border-border sticky top-0 bg-card">
            <th className="text-left py-1 px-1">Time</th>
            <th className="text-left py-1 px-1">Event</th>
            <th className="text-center py-1 px-1">Impact</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => {
            const time = new Date(event.time);
            const isUpcoming = time > new Date();
            const isPast = !isUpcoming;

            return (
              <tr
                key={event.id}
                className={cn(
                  'border-b border-border/30',
                  isPast && 'opacity-50',
                )}
              >
                <td className="py-1 px-1 whitespace-nowrap text-muted-foreground">
                  <div>{time.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                  <div>{time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}</div>
                </td>
                <td className="py-1 px-1">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-muted-foreground">{event.country}</span>
                    <span className="text-foreground">{event.event}</span>
                  </div>
                  {(event.estimate || event.previous) && (
                    <div className="text-[10px] text-muted-foreground">
                      {event.estimate && <span>Est: {event.estimate}</span>}
                      {event.previous && <span className="ml-2">Prev: {event.previous}</span>}
                      {event.actual && <span className="ml-2 text-foreground">Act: {event.actual}</span>}
                    </div>
                  )}
                </td>
                <td className="py-1 px-1 text-center">
                  <Badge
                    variant={event.impact === 'high' ? 'destructive' : 'secondary'}
                    className="text-[9px] px-1 py-0"
                  >
                    {event.impact === 'high' ? 'HIGH' : 'MED'}
                  </Badge>
                </td>
              </tr>
            );
          })}
          {events.length === 0 && (
            <tr>
              <td colSpan={3} className="text-center text-muted-foreground py-4">
                Loading events...
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
