'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db, type SessionNote } from '@/db';

export function useSessionNotes(date?: string) {
  const today = date || new Date().toISOString().split('T')[0];

  const note = useLiveQuery(
    () => db.notes.where('date').equals(today).first(),
    [today],
  );

  const saveNote = async (content: string) => {
    const existing = await db.notes.where('date').equals(today).first();
    if (existing) {
      await db.notes.update(existing.id!, { content, updatedAt: new Date() });
    } else {
      await db.notes.add({ content, date: today, updatedAt: new Date() });
    }
  };

  return { note: note?.content || '', saveNote };
}
