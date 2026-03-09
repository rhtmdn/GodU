'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun, Wifi, WifiOff, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getCurrentSessionLabel, getActiveSessions } from '@/lib/utils/sessions';
import { SESSIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface HeaderProps {
  wsConnected: boolean;
}

export function Header({ wsConnected }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const [time, setTime] = useState('');
  const [sessionLabel, setSessionLabel] = useState('');
  const [activeSessions, setActiveSessions] = useState<ReturnType<typeof getActiveSessions>>([]);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'UTC' }) + ' UTC');
      setSessionLabel(getCurrentSessionLabel());
      setActiveSessions(getActiveSessions());
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="flex items-center justify-between px-4 py-1.5 bg-card border-b border-border shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          <span className="font-semibold text-sm">Trading Dashboard</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Session badges */}
        <div className="flex items-center gap-1.5">
          {activeSessions.map((s) => (
            <span
              key={s.id}
              className={cn(
                'text-[10px] font-mono px-1.5 py-0.5 rounded',
                s.active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground',
              )}
              style={s.active ? { borderLeft: `2px solid ${SESSIONS[s.id as keyof typeof SESSIONS]?.textColor}` } : {}}
            >
              {s.label}
            </span>
          ))}
        </div>

        {/* Clock */}
        <span className="font-mono text-xs text-muted-foreground tabular-nums">{time}</span>

        {/* WebSocket status */}
        <div className="flex items-center gap-1">
          {wsConnected ? (
            <Wifi className="w-3 h-3 text-green-500" />
          ) : (
            <WifiOff className="w-3 h-3 text-red-500" />
          )}
          <span className="text-[10px] text-muted-foreground">
            {wsConnected ? 'Live' : 'Offline'}
          </span>
        </div>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <Sun className="h-3 w-3 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-3 w-3 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>
      </div>
    </header>
  );
}
