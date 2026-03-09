'use client';

import { useState, useEffect, useCallback } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { useSessionNotes } from '@/hooks/useSessionNotes';
import { Check } from 'lucide-react';

export function SessionNotepad() {
  const { note, saveNote } = useSessionNotes();
  const [content, setContent] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setContent(note);
  }, [note]);

  const handleSave = useCallback(async () => {
    await saveNote(content);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }, [content, saveNote]);

  // Auto-save on blur
  const handleBlur = () => {
    if (content !== note) {
      handleSave();
    }
  };

  // Ctrl+S to save
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div className="p-2 h-full flex flex-col">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] text-muted-foreground font-mono">
          {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </span>
        {saved && (
          <span className="text-[10px] text-green-500 flex items-center gap-0.5">
            <Check className="w-3 h-3" /> Saved
          </span>
        )}
      </div>
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder="Session notes... (Ctrl+S to save)"
        className="flex-1 resize-none text-xs font-mono bg-transparent border-border/50 min-h-[100px]"
      />
    </div>
  );
}
