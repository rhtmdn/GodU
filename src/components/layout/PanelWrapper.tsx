'use client';

import { useState, type ReactNode } from 'react';
import { Minus, Maximize2, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PanelWrapperProps {
  title: string;
  children: ReactNode;
  className?: string;
  headerRight?: ReactNode;
}

export function PanelWrapper({ title, children, className, headerRight }: PanelWrapperProps) {
  const [minimized, setMinimized] = useState(false);

  return (
    <div className={cn(
      'bg-card border border-border rounded-lg flex flex-col h-full overflow-hidden',
      className,
    )}>
      {/* Header */}
      <div className="flex items-center justify-between px-2 py-1 border-b border-border bg-card shrink-0 cursor-move drag-handle">
        <div className="flex items-center gap-1.5">
          <GripVertical className="w-3 h-3 text-muted-foreground/50" />
          <span className="text-xs font-semibold text-foreground">{title}</span>
        </div>
        <div className="flex items-center gap-1">
          {headerRight}
          <button
            onClick={() => setMinimized(!minimized)}
            className="text-muted-foreground hover:text-foreground p-0.5"
          >
            {minimized ? <Maximize2 className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Content */}
      {!minimized && (
        <div className="flex-1 overflow-auto min-h-0">
          {children}
        </div>
      )}
    </div>
  );
}
